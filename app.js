const BASE_PLAYERS_PER_TEAM = 5;
const UNKNOWN_VALUE = 3;
const MAX_EXACT_SEARCH_PLAYERS = 12;
const CANDIDATE_POOL_SIZE = 40;
const RECENT_HISTORY_LIMIT = 3;
const RECENT_PAIR_PENALTY = 18;
const ADMIN_PASSWORD = "ginadmin123";
const PLAYERS_STORAGE_KEY = "futsal-team-maker-players";
const HISTORY_STORAGE_KEY = "futsal-team-maker-history";
const ATTENDANCE_STORAGE_KEY = "futsal-team-maker-attendance";
const ADMIN_MODE_STORAGE_KEY = "futsal-team-maker-admin-mode";

const initialPlayers = [
  { name: "강윤환", tendency: "중립적", skill: 4, stamina: 3 },
  { name: "김남윤", tendency: "공격적", skill: 4, stamina: 4 },
  { name: "김동우", tendency: "수비적", skill: 2, stamina: 2 },
  { name: "김종석", tendency: "공격적", skill: 5, stamina: 4 },
  { name: "오주현", tendency: "중립적", skill: 3, stamina: 3 },
  { name: "은승민", tendency: "중립적", skill: 5, stamina: 3 },
  { name: "이현승", tendency: "수비적", skill: 2, stamina: 2 },
  { name: "조용모", tendency: "수비적", skill: 3, stamina: 4 },
  { name: "문경모", tendency: "수비적", skill: 4, stamina: 3 },
  { name: "강영재", tendency: "공격적", skill: 3, stamina: 2 },
  { name: "김대우", tendency: "수비적", skill: 3, stamina: 4 },
  { name: "김지만", tendency: "수비적", skill: 3, stamina: 1 },
  { name: "김종욱", tendency: "수비적", skill: 3, stamina: 3 },
  { name: "김태경", tendency: "수비적", skill: 2, stamina: 4 },
  { name: "류병국", tendency: "중립적", skill: 3, stamina: 3 },
  { name: "류영준", tendency: "중립적", skill: 5, stamina: 2 },
  { name: "배기범", tendency: "수비적", skill: 4, stamina: 2 },
  { name: "서대한", tendency: "공격적", skill: 4, stamina: 3 },
  { name: "신진호", tendency: "중립적", skill: 3, stamina: 4 },
  { name: "윤민우", tendency: "중립적", skill: 5, stamina: 4 },
  { name: "이준호", tendency: "중립적", skill: 5, stamina: 4 },
  { name: "김선규", tendency: "수비적", skill: 3, stamina: 2 },
  { name: "윤재헌", tendency: "중립적", skill: 4, stamina: 3 },
  { name: "조성준", tendency: "공격적", skill: 2, stamina: 4 },
];

let players = loadPlayers();
let mercenaries = [];

const playerList = document.querySelector("#playerList");
const playerSearch = document.querySelector("#playerSearch");
const pinSelectedToggle = document.querySelector("#pinSelectedToggle");
const pollText = document.querySelector("#pollText");
const applyPollBtn = document.querySelector("#applyPollBtn");
const clearPollBtn = document.querySelector("#clearPollBtn");
const pollImportResult = document.querySelector("#pollImportResult");
const playerForm = document.querySelector("#playerForm");
const playerName = document.querySelector("#playerName");
const playerTendency = document.querySelector("#playerTendency");
const playerSkill = document.querySelector("#playerSkill");
const playerStamina = document.querySelector("#playerStamina");
const mercenaryForm = document.querySelector("#mercenaryForm");
const mercenaryName = document.querySelector("#mercenaryName");
const mercenaryTendency = document.querySelector("#mercenaryTendency");
const mercenarySkill = document.querySelector("#mercenarySkill");
const mercenaryStamina = document.querySelector("#mercenaryStamina");
const mercenaryList = document.querySelector("#mercenaryList");
const unvotedList = document.querySelector("#unvotedList");
const selectedCount = document.querySelector("#selectedCount");
const teamRule = document.querySelector("#teamRule");
const totalCount = document.querySelector("#totalCount");
const modeBadge = document.querySelector("#modeBadge");
const adminLoginForm = document.querySelector("#adminLoginForm");
const adminPassword = document.querySelector("#adminPassword");
const adminLogoutBtn = document.querySelector("#adminLogoutBtn");
const adminLoginMessage = document.querySelector("#adminLoginMessage");
const makeTeamsBtn = document.querySelector("#makeTeamsBtn");
const selectAllBtn = document.querySelector("#selectAllBtn");
const clearBtn = document.querySelector("#clearBtn");
const sampleBtn = document.querySelector("#sampleBtn");
const resultHint = document.querySelector("#resultHint");
const balanceScore = document.querySelector("#balanceScore");
const copyTeamsBtn = document.querySelector("#copyTeamsBtn");
const saveHistoryBtn = document.querySelector("#saveHistoryBtn");
const rerollTeamsBtn = document.querySelector("#rerollTeamsBtn");
const historyMemoBox = document.querySelector("#historyMemoBox");
const historyMemo = document.querySelector("#historyMemo");
const teamsEl = document.querySelector("#teams");
const balanceDetails = document.querySelector("#balanceDetails");
const historyList = document.querySelector("#historyList");
const playerStats = document.querySelector("#playerStats");
const statsStartDate = document.querySelector("#statsStartDate");
const statsEndDate = document.querySelector("#statsEndDate");
const clearStatsFilterBtn = document.querySelector("#clearStatsFilterBtn");
let latestTeamResult = null;
let teamHistory = loadHistory();
let selectedSwapPlayer = null;
let savedAttendance = loadAttendance();
let isAdminMode = localStorage.getItem(ADMIN_MODE_STORAGE_KEY) === "true";

const tendencyClass = {
  공격적: "attack",
  수비적: "defense",
  중립적: "neutral",
};

function loadPlayers() {
  try {
    const saved = localStorage.getItem(PLAYERS_STORAGE_KEY);
    if (!saved) return [...initialPlayers];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [...initialPlayers];
    return parsed.map(normalizePlayer);
  } catch {
    return [...initialPlayers];
  }
}

function savePlayers() {
  localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
}

function sortPlayersByName() {
  players.sort((a, b) => a.name.localeCompare(b.name, "ko-KR"));
}

function loadHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(teamHistory));
}

function loadAttendance() {
  try {
    const saved = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!saved) return { regularNames: [], mercenaryNames: [] };
    const parsed = JSON.parse(saved);
    return {
      regularNames: Array.isArray(parsed.regularNames) ? parsed.regularNames : [],
      mercenaryNames: Array.isArray(parsed.mercenaryNames) ? parsed.mercenaryNames : [],
    };
  } catch {
    return { regularNames: [], mercenaryNames: [] };
  }
}

function saveAttendance() {
  const selectedMercenaryNames = [
    ...mercenaryList.querySelectorAll("input[data-mercenary-index]:checked"),
  ].map((input) => mercenaries[Number(input.dataset.mercenaryIndex)]?.name);

  savedAttendance = {
    regularNames: savedAttendance.regularNames.filter((name) =>
      players.some((player) => player.name === name),
    ),
    mercenaryNames: selectedMercenaryNames.filter(Boolean),
  };
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(savedAttendance));
}

function clearSavedAttendance() {
  savedAttendance = { regularNames: [], mercenaryNames: [] };
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(savedAttendance));
}

function persistAttendanceState() {
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(savedAttendance));
}

function updateSavedRegularAttendance(oldName, newName, wasSelected) {
  savedAttendance.regularNames = savedAttendance.regularNames.filter((name) => name !== oldName);
  if (wasSelected && !savedAttendance.regularNames.includes(newName)) {
    savedAttendance.regularNames.push(newName);
  }
  persistAttendanceState();
}

function setAdminMode(nextValue) {
  isAdminMode = nextValue;
  localStorage.setItem(ADMIN_MODE_STORAGE_KEY, String(isAdminMode));
  updateAdminModeUI();
}

function updateAdminModeUI() {
  document.body.classList.toggle("admin-mode", isAdminMode);
  modeBadge.textContent = isAdminMode ? "관리자 모드" : "일반 모드";
  adminLoginForm.classList.toggle("hidden", isAdminMode);
  adminLogoutBtn.classList.toggle("hidden", !isAdminMode);
  adminPassword.value = "";

  renderPlayers();
  renderMercenaries();
  renderHistory();
  renderPlayerStats();
  if (latestTeamResult) {
    renderLatestTeams();
  }
}

function normalizeTextForMatch(value) {
  return String(value).replace(/\s+/g, "").toLowerCase();
}

function applyPollText() {
  const rawText = pollText.value.trim();
  if (!rawText) {
    pollImportResult.textContent = "붙여넣은 투표 결과가 없습니다.";
    return;
  }

  const normalizedText = normalizeTextForMatch(rawText);
  const matchedNames = players
    .map((player) => player.name)
    .filter((name) => normalizedText.includes(normalizeTextForMatch(name)));

  if (matchedNames.length === 0) {
    pollImportResult.textContent = "명단과 일치하는 참석자를 찾지 못했습니다.";
    return;
  }

  savedAttendance.regularNames = [...new Set([...savedAttendance.regularNames, ...matchedNames])];
  persistAttendanceState();
  renderPlayers();
  updateSelectedCount(false);
  clearResult(`${matchedNames.length}명을 투표 결과에서 찾아 참석 체크했습니다.`);
  pollImportResult.textContent = `자동 체크: ${matchedNames.join(", ")}`;
}

function setRegularAttendance(name, checked) {
  savedAttendance.regularNames = savedAttendance.regularNames.filter((item) => item !== name);
  if (checked) {
    savedAttendance.regularNames.push(name);
  }
  persistAttendanceState();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clampScore(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return UNKNOWN_VALUE;
  return Math.min(5, Math.max(1, number));
}

function normalizePlayer(player) {
  return {
    name: player.name || "이름 없음",
    tendency: player.tendency || "중립적",
    skill: clampScore(player.skill ?? UNKNOWN_VALUE),
    stamina: clampScore(player.stamina ?? UNKNOWN_VALUE),
    isMercenary: player.isMercenary || false,
  };
}

function renderPlayers() {
  sortPlayersByName();
  const query = playerSearch.value.trim().toLowerCase();
  const rows = players
    .map((player, index) => ({ player, index }))
    .filter(({ player }) => player.name.toLowerCase().includes(query));

  if (pinSelectedToggle.checked) {
    rows.sort((a, b) => {
      const aSelected = savedAttendance.regularNames.includes(a.player.name);
      const bSelected = savedAttendance.regularNames.includes(b.player.name);
      if (aSelected !== bSelected) return aSelected ? -1 : 1;
      return a.player.name.localeCompare(b.player.name, "ko-KR");
    });
  }

  if (rows.length === 0) {
    playerList.innerHTML = `<p class="empty">검색 결과가 없습니다.</p>`;
    updateSelectedCount(false);
    return;
  }

  playerList.innerHTML = rows
    .map(
      ({ player, index }) => `
        <div class="player-row" data-player-row="${index}">
          <input type="checkbox" data-index="${index}" ${savedAttendance.regularNames.includes(player.name) ? "checked" : ""} />
          <span class="player-main">
            <span class="player-name">${escapeHtml(player.name)}</span>
            <span class="player-meta">${isAdminMode ? `실력 ${player.skill} · 체력 ${player.stamina}` : "참석 체크 가능"}</span>
          </span>
          ${isAdminMode ? `<span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>` : ""}
          ${
            isAdminMode
              ? `<span class="row-actions">
                  <button class="mini-btn" type="button" data-edit-player="${index}">수정</button>
                  <button class="mini-btn danger" type="button" data-delete-player="${index}">삭제</button>
                </span>`
              : ""
          }
        </div>
      `,
    )
    .join("");
  totalCount.textContent = `전체 ${players.length}명`;
  teamRule.textContent = "10~12명 A/B · 13명 이상 A/B/C";
  updateSelectedCount(false);
  renderUnvotedList();
}

function renderUnvotedList() {
  const unvoted = players.filter((player) => !savedAttendance.regularNames.includes(player.name));

  if (unvoted.length === 0) {
    unvotedList.innerHTML = `<p class="empty">모든 선수가 참석 체크되어 있습니다.</p>`;
    return;
  }

  unvotedList.innerHTML = `
    <p class="unvoted-summary">${unvoted.length}명</p>
    <div class="unvoted-names">
      ${unvoted.map((player) => `<span>${escapeHtml(player.name)}</span>`).join("")}
    </div>
  `;
}

function renderPlayerEditor(index) {
  const player = players[index];
  const row = playerList.querySelector(`[data-player-row="${index}"]`);
  if (!row) return;

  row.classList.add("editing");
  row.innerHTML = `
    <div class="edit-form">
      <label class="edit-field edit-name">
        <span>이름</span>
        <input data-edit-name="${index}" type="text" value="${escapeHtml(player.name)}" aria-label="선수 이름" />
      </label>
      <label class="edit-field">
        <span>성향</span>
        <select data-edit-tendency="${index}" aria-label="선수 성향">
          <option value="중립적" ${player.tendency === "중립적" ? "selected" : ""}>중립적</option>
          <option value="공격적" ${player.tendency === "공격적" ? "selected" : ""}>공격적</option>
          <option value="수비적" ${player.tendency === "수비적" ? "selected" : ""}>수비적</option>
        </select>
      </label>
      <label class="edit-field">
        <span>실력</span>
        <input data-edit-skill="${index}" type="number" min="1" max="5" value="${player.skill}" aria-label="선수 실력" />
      </label>
      <label class="edit-field">
        <span>체력</span>
        <input data-edit-stamina="${index}" type="number" min="1" max="5" value="${player.stamina}" aria-label="선수 체력" />
      </label>
      <div class="edit-actions">
        <button class="mini-btn save" type="button" data-save-player="${index}">저장</button>
        <button class="mini-btn" type="button" data-cancel-edit="${index}">취소</button>
      </div>
    </div>
  `;
}

function savePlayerEdit(index) {
  const oldName = players[index].name;
  const wasSelected =
    playerList.querySelector(`input[data-index="${index}"]`)?.checked ||
    savedAttendance.regularNames.includes(oldName);
  const nameInput = playerList.querySelector(`[data-edit-name="${index}"]`);
  const tendencyInput = playerList.querySelector(`[data-edit-tendency="${index}"]`);
  const skillInput = playerList.querySelector(`[data-edit-skill="${index}"]`);
  const staminaInput = playerList.querySelector(`[data-edit-stamina="${index}"]`);

  players[index] = normalizePlayer({
    name: nameInput.value.trim() || players[index].name,
    tendency: tendencyInput.value,
    skill: skillInput.value,
    stamina: staminaInput.value,
  });
  updateSavedRegularAttendance(oldName, players[index].name, wasSelected);
  savePlayers();
  renderPlayers();
  clearResult("선수 정보가 수정됐습니다. 참석자를 확인한 뒤 다시 팀을 짜보세요.");
}

function deletePlayer(index) {
  savedAttendance.regularNames = savedAttendance.regularNames.filter(
    (name) => name !== players[index].name,
  );
  persistAttendanceState();
  players = players.filter((_, playerIndex) => playerIndex !== index);
  savePlayers();
  renderPlayers();
  clearResult("선수가 삭제됐습니다. 참석자를 확인한 뒤 다시 팀을 짜보세요.");
}

function renderMercenaries() {
  if (mercenaries.length === 0) {
    mercenaryList.innerHTML = `<p class="empty">추가된 용병이 없습니다.</p>`;
    updateSelectedCount(false);
    return;
  }

  mercenaryList.innerHTML = mercenaries
    .map(
      (player, index) => `
        <label class="player-row mercenary-row">
          <input type="checkbox" data-mercenary-index="${index}" ${savedAttendance.mercenaryNames.includes(player.name) || !savedAttendance.mercenaryNames.length ? "checked" : ""} />
          <span class="player-main">
            <span class="player-name">${escapeHtml(player.name)}</span>
            <span class="player-meta">${isAdminMode ? `용병 · 실력 ${player.skill} · 체력 ${player.stamina}` : "용병"}</span>
          </span>
          ${isAdminMode ? `<span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>` : ""}
          <button class="remove-btn" type="button" data-remove-mercenary="${index}">삭제</button>
        </label>
      `,
    )
    .join("");
  updateSelectedCount(false);
}

function getSelectedPlayers() {
  const selectedRegulars = players.filter((player) =>
    savedAttendance.regularNames.includes(player.name),
  );
  const selectedMercenaries = [
    ...mercenaryList.querySelectorAll("input[data-mercenary-index]:checked"),
  ].map((input) => mercenaries[Number(input.dataset.mercenaryIndex)]);

  return [...selectedRegulars, ...selectedMercenaries].map(normalizePlayer);
}

function updateSelectedCount(shouldSave = true) {
  selectedCount.textContent = `${getSelectedPlayers().length}명 참석`;
  if (shouldSave) {
    saveAttendance();
  }
  renderUnvotedList();
}

function getTargetTeamSizes(playerCount) {
  if (playerCount < 10) return [];

  if (playerCount <= 12) {
    const sizes = [5, 5];
    for (let i = 0; i < playerCount - 10; i++) {
      sizes[i % 2] += 1;
    }
    return sizes;
  }

  if (playerCount <= 15) {
    return [5, 5, playerCount - 10];
  }

  const sizes = [5, 5, 5];
  for (let i = 0; i < playerCount - 15; i++) {
    sizes[i % 3] += 1;
  }
  return sizes;
}

function summarize(team) {
  const counts = { 공격적: 0, 수비적: 0, 중립적: 0 };
  const totalSkill = team.reduce((sum, player) => sum + player.skill, 0);
  const totalStamina = team.reduce((sum, player) => sum + player.stamina, 0);
  team.forEach((player) => counts[player.tendency]++);
  return {
    count: team.length,
    totalSkill,
    totalStamina,
    counts,
  };
}

function pairKey(a, b) {
  return [a, b].sort((nameA, nameB) => nameA.localeCompare(nameB, "ko-KR")).join("::");
}

function buildRecentPairMap() {
  const pairs = new Map();

  teamHistory.slice(0, RECENT_HISTORY_LIMIT).forEach((record, recordIndex) => {
    const weight = RECENT_HISTORY_LIMIT - recordIndex;

    record.teams.forEach((team) => {
      for (let i = 0; i < team.length; i++) {
        for (let j = i + 1; j < team.length; j++) {
          const key = pairKey(team[i].name, team[j].name);
          pairs.set(key, (pairs.get(key) || 0) + weight);
        }
      }
    });
  });

  return pairs;
}

function scoreRecentPairs(teams, recentPairs) {
  if (!recentPairs || recentPairs.size === 0) return 0;

  let penalty = 0;
  teams.forEach((team) => {
    for (let i = 0; i < team.length; i++) {
      for (let j = i + 1; j < team.length; j++) {
        penalty += (recentPairs.get(pairKey(team[i].name, team[j].name)) || 0) * RECENT_PAIR_PENALTY;
      }
    }
  });

  return penalty;
}

function scoreTeamSet(teams, targetSizes, recentPairs = null) {
  const summaries = teams.map(summarize);
  let score = 0;

  for (let i = 0; i < summaries.length; i++) {
    const teamSizePenalty = Math.abs(summaries[i].count - targetSizes[i]) * 1000;
    score += teamSizePenalty;

    for (let j = i + 1; j < summaries.length; j++) {
      const a = summaries[i];
      const b = summaries[j];
      score += Math.abs(a.totalSkill - b.totalSkill) * 10;
      score += Math.abs(a.totalStamina - b.totalStamina) * 4;
      score += Math.abs(a.counts["공격적"] - b.counts["공격적"]) * 6;
      score += Math.abs(a.counts["수비적"] - b.counts["수비적"]) * 6;
      score += Math.abs(a.counts["중립적"] - b.counts["중립적"]) * 3;
    }
  }

  return score + scoreRecentPairs(teams, recentPairs);
}

function combinations(indexes, size) {
  const result = [];

  function pick(start, chosen) {
    if (chosen.length === size) {
      result.push([...chosen]);
      return;
    }

    for (let i = start; i < indexes.length; i++) {
      chosen.push(indexes[i]);
      pick(i + 1, chosen);
      chosen.pop();
    }
  }

  pick(0, []);
  return result;
}

function rememberCandidate(candidates, candidate) {
  candidates.push(candidate);
  candidates.sort((a, b) => a.score - b.score);
  if (candidates.length > CANDIDATE_POOL_SIZE) {
    candidates.pop();
  }
}

function pickCandidate(candidates) {
  if (candidates.length === 0) return null;
  const bestScore = candidates[0].score;
  const flexibleLimit = bestScore + Math.max(12, Math.round(bestScore * 0.18));
  const goodCandidates = candidates.filter((candidate) => candidate.score <= flexibleLimit);
  return goodCandidates[Math.floor(Math.random() * goodCandidates.length)];
}

function findOptimizedTeams(selected, targetSizes, recentPairs) {
  const candidates = [];
  const allIndexes = selected.map((_, index) => index);

  function buildTeams(remainingIndexes, teams) {
    if (teams.length === targetSizes.length) {
      const score = scoreTeamSet(teams, targetSizes, recentPairs);
      rememberCandidate(candidates, { teams: teams.map((team) => [...team]), score });
      return;
    }

    const nextSize = targetSizes[teams.length];
    const groupOptions = combinations(remainingIndexes, nextSize);

    for (const group of groupOptions) {
      const chosen = new Set(group);
      const team = group.map((index) => selected[index]);
      const nextRemaining = remainingIndexes.filter((index) => !chosen.has(index));
      buildTeams(nextRemaining, [...teams, team]);
    }
  }

  buildTeams(allIndexes, []);
  return pickCandidate(candidates);
}

function findHeuristicTeams(selected, targetSizes, recentPairs) {
  const candidates = [];
  const trials = 1200;

  for (let trial = 0; trial < trials; trial++) {
    const shuffled = shuffle([...selected]);
    const teams = [];
    let start = 0;

    for (const size of targetSizes) {
      teams.push(shuffled.slice(start, start + size));
      start += size;
    }

    const score = scoreTeamSet(teams, targetSizes, recentPairs);
    rememberCandidate(candidates, { teams, score });
  }

  return pickCandidate(candidates);
}

function makeBestTeams(selected) {
  const targetSizes = getTargetTeamSizes(selected.length);
  const recentPairs = buildRecentPairMap();

  if (selected.length <= MAX_EXACT_SEARCH_PLAYERS) {
    return { ...findOptimizedTeams(selected, targetSizes, recentPairs), targetSizes };
  }

  return { ...findHeuristicTeams(selected, targetSizes, recentPairs), targetSizes };
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function statsText(team, targetSize) {
  const stats = summarize(team);
  const substituteCount = Math.max(0, team.length - BASE_PLAYERS_PER_TEAM);
  const substituteLabel = substituteCount > 0 ? ` · 교체 ${substituteCount}명 포함` : "";

  const visibleStats = [
    `${stats.count}명 / 기준 ${targetSize}명${substituteLabel}`,
    `공격 ${stats.counts["공격적"]}`,
    `수비 ${stats.counts["수비적"]}`,
    `중립 ${stats.counts["중립적"]}`,
  ];

  if (isAdminMode) {
    visibleStats.splice(1, 0, `실력 합 ${stats.totalSkill}`, `체력 합 ${stats.totalStamina}`);
  }

  return visibleStats.join(" · ");
}

function playerMeta(player) {
  if (!isAdminMode) {
    return player.isMercenary ? "용병" : "";
  }
  if (player.isMercenary) {
    return `용병 · 실력 ${player.skill} · 체력 ${player.stamina}`;
  }
  return `실력 ${player.skill} · 체력 ${player.stamina}`;
}

function formatSavedAt(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

function formatDefaultMemo(date = new Date()) {
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day} ${weekdays[date.getDay()]}요풋살`;
}

function teamCard(title, team, targetSize, teamIndex) {
  const starters = team.slice(0, BASE_PLAYERS_PER_TEAM);
  const substitutes = team.slice(BASE_PLAYERS_PER_TEAM);
  const positions = getFormationPositions(starters.length);
  const starterItems =
    starters.length > 0
      ? starters
          .map((player, playerIndex) =>
            playerChip(player, teamIndex, playerIndex, positions[playerIndex], false),
          )
          .join("")
      : `<p class="empty formation-empty">대상자가 없습니다.</p>`;
  const substituteItems =
    substitutes.length > 0
      ? `
        <div class="substitutes">
          <strong>교체</strong>
          <div>
            ${substitutes
              .map((player, index) =>
                playerChip(player, teamIndex, index + BASE_PLAYERS_PER_TEAM, null, true),
              )
              .join("")}
          </div>
        </div>
      `
      : "";

  return `
    <article class="team team-${teamIndex + 1}">
      <h3><span>${title}</span><small>${targetSize}명 구성</small></h3>
      <div class="team-stats">${statsText(team, targetSize)}</div>
      <div class="pitch-board">
        <div class="pitch-lines"></div>
        ${starterItems}
      </div>
      ${substituteItems}
    </article>
  `;
}

function getFormationPositions(count) {
  const formations = {
    1: [{ x: 50, y: 50 }],
    2: [
      { x: 50, y: 30 },
      { x: 50, y: 70 },
    ],
    3: [
      { x: 50, y: 20 },
      { x: 30, y: 64 },
      { x: 70, y: 64 },
    ],
    4: [
      { x: 50, y: 16 },
      { x: 27, y: 50 },
      { x: 73, y: 50 },
      { x: 50, y: 82 },
    ],
    5: [
      { x: 50, y: 12 },
      { x: 28, y: 40 },
      { x: 72, y: 40 },
      { x: 50, y: 66 },
      { x: 50, y: 88 },
    ],
  };

  return formations[count] || formations[5];
}

function playerChip(player, teamIndex, playerIndex, position, isSubstitute) {
  const style = position ? `style="left:${position.x}%; top:${position.y}%"` : "";
  const meta = playerMeta(player);

  return `
    <div
      class="player-chip ${isSubstitute ? "sub-chip" : ""}"
      draggable="true"
      data-team-index="${teamIndex}"
      data-player-index="${playerIndex}"
      ${style}
    >
      <strong>${playerIndex + 1}. ${isSubstitute ? "교체 " : ""}${escapeHtml(player.name)}</strong>
      ${meta ? `<span>${meta}</span>` : ""}
      ${isAdminMode ? `<em>${player.tendency}</em>` : ""}
    </div>
  `;
}

function legacyTeamCard(title, team, targetSize, teamIndex) {
  const items =
    team.length > 0
      ? team
          .map(
            (player, playerIndex) => `
              <li draggable="true" data-team-index="${teamIndex}" data-player-index="${playerIndex}">
                <span>
                  <strong>${playerIndex + 1}. ${playerIndex >= BASE_PLAYERS_PER_TEAM ? "교체 " : ""}${escapeHtml(player.name)}</strong>
                  ${playerMeta(player) ? `<span class="player-meta">${playerMeta(player)}</span>` : ""}
                </span>
                ${isAdminMode ? `<span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>` : ""}
              </li>
            `,
          )
          .join("")
      : `<li class="empty">대상자가 없습니다.</li>`;

  return `
    <article class="team team-${teamIndex + 1}">
      <h3><span>${title}</span><small>${targetSize}명 구성</small></h3>
      <div class="team-stats">${statsText(team, targetSize)}</div>
      <ul>${items}</ul>
    </article>
  `;
}

function renderBalanceDetails(result) {
  if (!isAdminMode) {
    balanceDetails.classList.add("hidden");
    balanceDetails.innerHTML = "";
    return;
  }

  const summaries = result.teams.map(summarize);
  const skillValues = summaries.map((summary) => summary.totalSkill);
  const staminaValues = summaries.map((summary) => summary.totalStamina);
  const skillDiff = Math.max(...skillValues) - Math.min(...skillValues);
  const staminaDiff = Math.max(...staminaValues) - Math.min(...staminaValues);

  balanceDetails.classList.remove("hidden");
  balanceDetails.innerHTML = `
    <h3>밸런스 상세</h3>
    <div class="balance-table">
      <div class="balance-row balance-head">
        <span>팀</span>
        <span>인원</span>
        <span>실력</span>
        <span>체력</span>
        <span>공/수/중</span>
      </div>
      ${summaries
        .map(
          (summary, index) => `
            <div class="balance-row">
              <span>${result.labels[index] ?? `${index + 1}팀`}</span>
              <span>${summary.count}명</span>
              <span>${summary.totalSkill}</span>
              <span>${summary.totalStamina}</span>
              <span>${summary.counts["공격적"]}/${summary.counts["수비적"]}/${summary.counts["중립적"]}</span>
            </div>
          `,
        )
        .join("")}
    </div>
    <p>실력 차이 ${skillDiff} · 체력 차이 ${staminaDiff}</p>
  `;
}

function clearResult(message) {
  latestTeamResult = null;
  selectedSwapPlayer = null;
  resultHint.textContent = message;
  balanceScore.classList.add("hidden");
  copyTeamsBtn.classList.add("hidden");
  saveHistoryBtn.classList.add("hidden");
  rerollTeamsBtn.classList.add("hidden");
  historyMemoBox.classList.add("hidden");
  historyMemo.value = "";
  balanceDetails.classList.add("hidden");
  balanceDetails.innerHTML = "";
  copyTeamsBtn.textContent = "결과 복사";
  saveHistoryBtn.textContent = "최종 팀 저장";
  teamsEl.innerHTML = `<article class="team"><p class="empty">아직 결과가 없습니다.</p></article>`;
}

function describeRule(count, sizes) {
  if (count <= 12) {
    return `${count}명이라 A/B팀으로 나누고, 5명을 초과한 인원은 각 팀 교체로 포함했습니다.`;
  }
  return `${count}명이라 A/B/C팀으로 나누고, C팀은 ${sizes[2]}명으로 구성했습니다.`;
}

function makeTeams() {
  const selected = getSelectedPlayers();

  if (selected.length < 10) {
    clearResult("최소 10명 이상 선택하면 팀을 짤 수 있어요.");
    return;
  }

  const result = makeBestTeams(selected);
  const labels = ["A팀", "B팀", "C팀"];
  latestTeamResult = { labels, ...result };

  teamsEl.innerHTML = result.teams
    .map((team, index) =>
      teamCard(labels[index] ?? `${index + 1}팀`, team, result.targetSizes[index], index),
    )
    .join("");

  balanceScore.textContent = isAdminMode
    ? `밸런스 점수 ${result.score}점 · 팀 구성 ${result.targetSizes.join("/")}`
    : `팀 구성 ${result.targetSizes.join("/")}`;
  renderBalanceDetails(latestTeamResult);
  balanceScore.classList.remove("hidden");
  copyTeamsBtn.classList.remove("hidden");
  saveHistoryBtn.classList.remove("hidden");
  rerollTeamsBtn.classList.remove("hidden");
  historyMemoBox.classList.remove("hidden");
  copyTeamsBtn.textContent = "결과 복사";
  saveHistoryBtn.textContent = "최종 팀 저장";
  resultHint.textContent = describeRule(selected.length, result.targetSizes);
}

function rerollTeams() {
  if (!latestTeamResult) {
    makeTeams();
    return;
  }

  makeTeams();
  if (latestTeamResult) {
    resultHint.textContent = "같은 참석자로 다른 균형 조합을 다시 만들었습니다.";
  }
}

function renderLatestTeams() {
  if (!latestTeamResult) return;

  teamsEl.innerHTML = latestTeamResult.teams
    .map((team, index) =>
      teamCard(
        latestTeamResult.labels[index] ?? `${index + 1}팀`,
        team,
        latestTeamResult.targetSizes[index],
        index,
      ),
    )
    .join("");

  balanceScore.textContent = isAdminMode
    ? `밸런스 점수 ${scoreTeamSet(latestTeamResult.teams, latestTeamResult.targetSizes, buildRecentPairMap())}점 · 팀 구성 ${latestTeamResult.targetSizes.join("/")}`
    : `팀 구성 ${latestTeamResult.targetSizes.join("/")}`;
  renderBalanceDetails(latestTeamResult);
}

function clearSwapSelection() {
  selectedSwapPlayer = null;
  teamsEl.querySelectorAll(".swap-selected").forEach((item) => {
    item.classList.remove("swap-selected");
  });
}

function markSwapSelection(teamIndex, playerIndex) {
  teamsEl.querySelectorAll(".swap-selected").forEach((item) => {
    item.classList.remove("swap-selected");
  });

  const item = teamsEl.querySelector(
    `[data-team-index="${teamIndex}"][data-player-index="${playerIndex}"]`,
  );
  item?.classList.add("swap-selected");
}

function handleTapSwap(teamIndex, playerIndex) {
  if (!latestTeamResult) return;

  if (!selectedSwapPlayer) {
    selectedSwapPlayer = { teamIndex, playerIndex };
    markSwapSelection(teamIndex, playerIndex);
    resultHint.textContent = "교체할 다른 선수를 선택하세요. 같은 선수를 다시 누르면 취소됩니다.";
    return;
  }

  if (
    selectedSwapPlayer.teamIndex === teamIndex &&
    selectedSwapPlayer.playerIndex === playerIndex
  ) {
    clearSwapSelection();
    resultHint.textContent = "선택을 취소했습니다.";
    return;
  }

  swapTeamPlayers(selectedSwapPlayer.teamIndex, selectedSwapPlayer.playerIndex, teamIndex, playerIndex);
  clearSwapSelection();
}

function swapTeamPlayers(fromTeamIndex, fromPlayerIndex, toTeamIndex, toPlayerIndex) {
  if (!latestTeamResult) return;
  if (fromTeamIndex === toTeamIndex && fromPlayerIndex === toPlayerIndex) return;

  const fromTeam = latestTeamResult.teams[fromTeamIndex];
  const toTeam = latestTeamResult.teams[toTeamIndex];
  if (!fromTeam || !toTeam || !fromTeam[fromPlayerIndex] || !toTeam[toPlayerIndex]) return;

  [fromTeam[fromPlayerIndex], toTeam[toPlayerIndex]] = [toTeam[toPlayerIndex], fromTeam[fromPlayerIndex]];
  latestTeamResult.score = scoreTeamSet(latestTeamResult.teams, latestTeamResult.targetSizes);
  selectedSwapPlayer = null;
  renderLatestTeams();
  resultHint.textContent = "선수 위치를 바꿨습니다. 이 상태로 복사하거나 최종 팀 저장할 수 있어요.";
  saveHistoryBtn.textContent = "최종 팀 저장";
}

function buildTeamCopyText(result) {
  const lines = ["[이번 주 풋살 팀]", ""];

  if (result.memo) {
    lines.push(result.memo, "");
  }

  result.teams.forEach((team, teamIndex) => {
    lines.push(result.labels[teamIndex] ?? `${teamIndex + 1}팀`);
    team.forEach((player, playerIndex) => {
      const prefix = playerIndex >= BASE_PLAYERS_PER_TEAM ? "교체 " : "";
      lines.push(`${playerIndex + 1}. ${prefix}${player.name}`);
    });
    lines.push("");
  });

  return lines.join("\n").trim();
}

function buildHistoryCopyText(record) {
  return buildTeamCopyText({
    labels: record.labels,
    teams: record.teams,
    memo: record.memo || record.savedAt,
  });
}

async function copyTeamResult() {
  if (!latestTeamResult) return;

  const text = buildTeamCopyText(latestTeamResult);

  try {
    await navigator.clipboard.writeText(text);
    copyTeamsBtn.textContent = "복사 완료";
  } catch {
    copyTeamsBtn.textContent = "복사 실패";
  }

  window.setTimeout(() => {
    copyTeamsBtn.textContent = "결과 복사";
  }, 1800);
}

function saveCurrentTeamToHistory() {
  if (!latestTeamResult) return;

  const savedDate = new Date();
  const savedAt = formatSavedAt(savedDate);
  const memo = historyMemo.value.trim() || formatDefaultMemo(savedDate);
  const record = {
    id: `${Date.now()}`,
    savedAt,
    memo,
    score: latestTeamResult.score,
    targetSizes: latestTeamResult.targetSizes,
    labels: latestTeamResult.labels,
    teams: latestTeamResult.teams.map((team) =>
      team.map((player) => ({
        name: player.name,
        tendency: player.tendency,
        skill: player.skill,
        stamina: player.stamina,
        isMercenary: player.isMercenary,
      })),
    ),
  };

  teamHistory = [record, ...teamHistory].slice(0, 30);
  saveHistory();
  renderHistory();
  renderPlayerStats();
  setAllChecked(false);
  clearSavedAttendance();
  clearResult("최종 팀을 저장했습니다. 참석 체크를 초기화했어요.");
}

async function copyHistoryRecord(id, button) {
  const record = teamHistory.find((item) => item.id === id);
  if (!record) return;

  try {
    await navigator.clipboard.writeText(buildHistoryCopyText(record));
    button.textContent = "복사 완료";
  } catch {
    button.textContent = "복사 실패";
  }

  window.setTimeout(() => {
    button.textContent = "복사";
  }, 1800);
}

function deleteHistoryRecord(id) {
  teamHistory = teamHistory.filter((record) => record.id !== id);
  saveHistory();
  renderHistory();
  renderPlayerStats();
}

function reuseHistoryAttendance(id) {
  const record = teamHistory.find((item) => item.id === id);
  if (!record) return;

  const names = record.teams.flatMap((team) => team.map((player) => player.name));
  savedAttendance.regularNames = names.filter((name) =>
    players.some((player) => player.name === name),
  );
  persistAttendanceState();
  renderPlayers();
  clearResult("지난 기록의 명단을 참석 체크로 불러왔습니다. 필요하면 용병을 다시 추가하세요.");
}

function historyTeamHtml(team) {
  return team
    .map(
      (player, index) => `
        <li>
          <span>${index + 1}. ${index >= BASE_PLAYERS_PER_TEAM ? "교체 " : ""}${escapeHtml(player.name)}</span>
          <small>${isAdminMode ? `${player.isMercenary ? "용병 · " : ""}실력 ${player.skill} · 체력 ${player.stamina}` : player.isMercenary ? "용병" : player.tendency}</small>
        </li>
      `,
    )
    .join("");
}

function renderHistory() {
  if (teamHistory.length === 0) {
    historyList.innerHTML = `<p class="empty">아직 저장된 팀 기록이 없습니다.</p>`;
    return;
  }

  historyList.innerHTML = teamHistory
    .map(
      (record, index) => `
        <article class="history-item">
          <div class="history-actions">
            <button class="history-copy" type="button" data-copy-history="${record.id}">복사</button>
            <button class="history-delete" type="button" data-delete-history="${record.id}">삭제</button>
          </div>
          <details ${index === 0 ? "open" : ""}>
            <summary>
              <strong>${escapeHtml(record.memo || record.savedAt)}</strong>
              <span>팀 구성 ${record.targetSizes.join("/")}${isAdminMode ? ` · 밸런스 ${record.score}점` : ""}</span>
              ${record.memo ? `<small>${escapeHtml(record.savedAt)}</small>` : ""}
            </summary>
            <div class="history-teams">
              ${record.teams
                .map(
                  (team, teamIndex) => `
                    <section>
                      <h3>${record.labels[teamIndex] ?? `${teamIndex + 1}팀`}</h3>
                      <ol>${historyTeamHtml(team)}</ol>
                    </section>
                  `,
                )
                .join("")}
            </div>
            <div class="history-footer">
              <button type="button" data-reuse-history="${record.id}">이 명단으로 참석 체크</button>
            </div>
          </details>
        </article>
      `,
    )
    .join("");
}

function renderPlayerStats() {
  const filteredHistory = getFilteredHistoryForStats();

  if (teamHistory.length === 0) {
    playerStats.innerHTML = `<p class="empty">아직 참석 통계가 없습니다.</p>`;
    return;
  }

  if (filteredHistory.length === 0) {
    playerStats.innerHTML = `<p class="empty">선택한 기간에 저장된 팀 기록이 없습니다.</p>`;
    return;
  }

  const stats = new Map();

  filteredHistory.forEach((record) => {
    const appeared = new Set();
    record.teams.forEach((team) => {
      team.forEach((player) => {
        appeared.add(player.name);
      });
    });

    appeared.forEach((name) => {
      stats.set(name, (stats.get(name) || 0) + 1);
    });
  });

  const rows = [...stats.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], "ko-KR");
  });

  playerStats.innerHTML = `
    <div class="stats-range">${statsRangeText(filteredHistory.length)}</div>
    <div class="stats-row stats-head">
      <span>선수</span>
      <span>참석</span>
    </div>
    ${rows
      .map(
        ([name, count]) => `
          <div class="stats-row">
            <span>${escapeHtml(name)}</span>
            <strong>${count}회</strong>
          </div>
        `,
      )
      .join("")}
  `;
}

function recordDateValue(record) {
  return record.savedAt?.slice(0, 10) || "";
}

function getFilteredHistoryForStats() {
  const start = statsStartDate.value;
  const end = statsEndDate.value;

  return teamHistory.filter((record) => {
    const savedDate = recordDateValue(record);
    if (!savedDate) return false;
    if (start && savedDate < start) return false;
    if (end && savedDate > end) return false;
    return true;
  });
}

function statsRangeText(count) {
  const start = statsStartDate.value;
  const end = statsEndDate.value;
  const range =
    start || end
      ? `${start || "처음"} ~ ${end || "오늘"}`
      : "전체 기간";
  return `${range} · ${count}개 기록 기준`;
}

function setAllChecked(checked) {
  savedAttendance.regularNames = checked ? players.map((player) => player.name) : [];
  persistAttendanceState();
  renderPlayers();
  mercenaryList.querySelectorAll("input[data-mercenary-index]").forEach((input) => {
    input.checked = checked;
  });
  updateSelectedCount();
}

function selectSample() {
  const sampleNames = [
    "강윤환",
    "김남윤",
    "김종석",
    "오주현",
    "은승민",
    "조용모",
    "문경모",
    "강영재",
    "김대우",
    "류병국",
    "서대한",
    "윤민우",
    "이준호",
    "김선규",
    "조성준",
  ];

  playerList.querySelectorAll("input").forEach((input) => {
    input.checked = sampleNames.includes(players[Number(input.dataset.index)].name);
  });
  savedAttendance.regularNames = sampleNames.filter((name) =>
    players.some((player) => player.name === name),
  );
  persistAttendanceState();
  mercenaryList.querySelectorAll("input[data-mercenary-index]").forEach((input) => {
    input.checked = false;
  });
  updateSelectedCount();
}

playerList.addEventListener("change", (event) => {
  const input = event.target.closest("input[data-index]");
  if (!input) return;
  const player = players[Number(input.dataset.index)];
  if (!player) return;
  setRegularAttendance(player.name, input.checked);
  updateSelectedCount(false);
  if (pinSelectedToggle.checked) {
    renderPlayers();
  }
});
playerSearch.addEventListener("input", renderPlayers);
pinSelectedToggle.addEventListener("change", renderPlayers);
playerList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-player]");
  const saveButton = event.target.closest("[data-save-player]");
  const cancelButton = event.target.closest("[data-cancel-edit]");
  const deleteButton = event.target.closest("[data-delete-player]");

  if (editButton) {
    renderPlayerEditor(Number(editButton.dataset.editPlayer));
    return;
  }

  if (saveButton) {
    savePlayerEdit(Number(saveButton.dataset.savePlayer));
    return;
  }

  if (cancelButton) {
    renderPlayers();
    return;
  }

  if (deleteButton) {
    deletePlayer(Number(deleteButton.dataset.deletePlayer));
  }
});
mercenaryList.addEventListener("change", updateSelectedCount);
mercenaryList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-mercenary]");
  if (!button) return;
  mercenaries = mercenaries.filter((_, index) => index !== Number(button.dataset.removeMercenary));
  renderMercenaries();
});

playerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = playerName.value.trim();
  if (!name) {
    playerName.focus();
    return;
  }

  players.push(
    normalizePlayer({
      name,
      tendency: playerTendency.value,
      skill: playerSkill.value,
      stamina: playerStamina.value,
    }),
  );
  savePlayers();
  playerName.value = "";
  playerTendency.value = "중립적";
  playerSkill.value = "3";
  playerStamina.value = "3";
  renderPlayers();
  saveAttendance();
  clearResult("새 선수가 추가됐습니다. 참석자를 확인한 뒤 다시 팀을 짜보세요.");
});

mercenaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextNumber = mercenaries.length + 1;
  const name = mercenaryName.value.trim() || `용병 ${nextNumber}`;
  mercenaries.push(
    normalizePlayer({
      name,
      tendency: mercenaryTendency.value,
      skill: mercenarySkill.value,
      stamina: mercenaryStamina.value,
      isMercenary: true,
    }),
  );
  mercenaryName.value = "";
  mercenaryTendency.value = "중립적";
  mercenarySkill.value = "3";
  mercenaryStamina.value = "3";
  renderMercenaries();
});

makeTeamsBtn.addEventListener("click", makeTeams);
rerollTeamsBtn.addEventListener("click", rerollTeams);
copyTeamsBtn.addEventListener("click", copyTeamResult);
saveHistoryBtn.addEventListener("click", saveCurrentTeamToHistory);
teamsEl.addEventListener("click", (event) => {
  const item = event.target.closest("[data-team-index][data-player-index]");
  if (!item) return;
  handleTapSwap(Number(item.dataset.teamIndex), Number(item.dataset.playerIndex));
});
teamsEl.addEventListener("dragstart", (event) => {
  const item = event.target.closest("[data-team-index][data-player-index]");
  if (!item) return;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData(
    "application/json",
    JSON.stringify({
      teamIndex: Number(item.dataset.teamIndex),
      playerIndex: Number(item.dataset.playerIndex),
    }),
  );
  item.classList.add("dragging");
});
teamsEl.addEventListener("dragend", (event) => {
  event.target.closest("[data-team-index][data-player-index]")?.classList.remove("dragging");
});
teamsEl.addEventListener("dragover", (event) => {
  const item = event.target.closest("[data-team-index][data-player-index]");
  if (!item) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  item.classList.add("drop-target");
});
teamsEl.addEventListener("dragleave", (event) => {
  event.target.closest("[data-team-index][data-player-index]")?.classList.remove("drop-target");
});
teamsEl.addEventListener("drop", (event) => {
  const item = event.target.closest("[data-team-index][data-player-index]");
  if (!item) return;
  event.preventDefault();
  item.classList.remove("drop-target");

  try {
    const from = JSON.parse(event.dataTransfer.getData("application/json"));
    swapTeamPlayers(
      from.teamIndex,
      from.playerIndex,
      Number(item.dataset.teamIndex),
      Number(item.dataset.playerIndex),
    );
  } catch {
    resultHint.textContent = "선수 위치를 바꾸지 못했습니다. 다시 시도해보세요.";
  }
});
historyList.addEventListener("click", (event) => {
  const copyButton = event.target.closest("[data-copy-history]");
  if (copyButton) {
    copyHistoryRecord(copyButton.dataset.copyHistory, copyButton);
    return;
  }

  const reuseButton = event.target.closest("[data-reuse-history]");
  if (reuseButton) {
    reuseHistoryAttendance(reuseButton.dataset.reuseHistory);
    return;
  }

  const button = event.target.closest("[data-delete-history]");
  if (!button) return;
  deleteHistoryRecord(button.dataset.deleteHistory);
});
adminLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (adminPassword.value === ADMIN_PASSWORD) {
    adminLoginMessage.textContent = "";
    setAdminMode(true);
    return;
  }

  adminLoginMessage.textContent = "관리자 비밀번호가 맞지 않습니다.";
  adminPassword.select();
});
adminLogoutBtn.addEventListener("click", () => {
  adminLoginMessage.textContent = "";
  setAdminMode(false);
});
selectAllBtn.addEventListener("click", () => setAllChecked(true));
clearBtn.addEventListener("click", () => {
  setAllChecked(false);
  clearSavedAttendance();
  clearResult("참석자를 선택한 뒤 팀을 짜보세요.");
});
sampleBtn.addEventListener("click", selectSample);
applyPollBtn.addEventListener("click", applyPollText);
clearPollBtn.addEventListener("click", () => {
  pollText.value = "";
  pollImportResult.textContent = "";
});
statsStartDate.addEventListener("change", renderPlayerStats);
statsEndDate.addEventListener("change", renderPlayerStats);
clearStatsFilterBtn.addEventListener("click", () => {
  statsStartDate.value = "";
  statsEndDate.value = "";
  renderPlayerStats();
});

renderPlayers();
renderMercenaries();
renderHistory();
renderPlayerStats();
clearResult("참석자를 선택한 뒤 팀을 짜보세요.");
updateAdminModeUI();
