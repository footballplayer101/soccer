const BASE_PLAYERS_PER_TEAM = 5;
const UNKNOWN_VALUE = 3;
const MAX_EXACT_SEARCH_PLAYERS = 15;

const players = [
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

let mercenaries = [];

const playerList = document.querySelector("#playerList");
const mercenaryForm = document.querySelector("#mercenaryForm");
const mercenaryName = document.querySelector("#mercenaryName");
const mercenaryTendency = document.querySelector("#mercenaryTendency");
const mercenaryList = document.querySelector("#mercenaryList");
const selectedCount = document.querySelector("#selectedCount");
const teamRule = document.querySelector("#teamRule");
const totalCount = document.querySelector("#totalCount");
const makeTeamsBtn = document.querySelector("#makeTeamsBtn");
const selectAllBtn = document.querySelector("#selectAllBtn");
const clearBtn = document.querySelector("#clearBtn");
const sampleBtn = document.querySelector("#sampleBtn");
const resultHint = document.querySelector("#resultHint");
const balanceScore = document.querySelector("#balanceScore");
const teamsEl = document.querySelector("#teams");

const tendencyClass = {
  공격적: "attack",
  수비적: "defense",
  중립적: "neutral",
};

function normalizePlayer(player) {
  return {
    ...player,
    skill: player.skill ?? UNKNOWN_VALUE,
    stamina: player.stamina ?? UNKNOWN_VALUE,
  };
}

function renderPlayers() {
  playerList.innerHTML = players
    .map(
      (player, index) => `
        <label class="player-row">
          <input type="checkbox" data-index="${index}" />
          <span class="player-main">
            <span class="player-name">${player.name}</span>
            <span class="player-meta">실력 ${player.skill} · 체력 ${player.stamina}</span>
          </span>
          <span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>
        </label>
      `,
    )
    .join("");
  totalCount.textContent = `전체 ${players.length}명`;
  teamRule.textContent = "10~12명 A/B · 13명 이상 A/B/C";
  updateSelectedCount();
}

function renderMercenaries() {
  if (mercenaries.length === 0) {
    mercenaryList.innerHTML = `<p class="empty">추가된 용병이 없습니다.</p>`;
    updateSelectedCount();
    return;
  }

  mercenaryList.innerHTML = mercenaries
    .map(
      (player, index) => `
        <label class="player-row mercenary-row">
          <input type="checkbox" data-mercenary-index="${index}" checked />
          <span class="player-main">
            <span class="player-name">${player.name}</span>
            <span class="player-meta">용병 · 실력/체력 정보 없음</span>
          </span>
          <span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>
          <button class="remove-btn" type="button" data-remove-mercenary="${index}">삭제</button>
        </label>
      `,
    )
    .join("");
  updateSelectedCount();
}

function getSelectedPlayers() {
  const selectedRegulars = [...playerList.querySelectorAll("input:checked")].map(
    (input) => players[Number(input.dataset.index)],
  );
  const selectedMercenaries = [
    ...mercenaryList.querySelectorAll("input[data-mercenary-index]:checked"),
  ].map((input) => mercenaries[Number(input.dataset.mercenaryIndex)]);

  return [...selectedRegulars, ...selectedMercenaries].map(normalizePlayer);
}

function updateSelectedCount() {
  selectedCount.textContent = `${getSelectedPlayers().length}명 참석`;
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

function scoreTeamSet(teams, targetSizes) {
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

  return score;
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

function findOptimizedTeams(selected, targetSizes) {
  let best = null;
  const allIndexes = selected.map((_, index) => index);

  function buildTeams(remainingIndexes, teams) {
    if (teams.length === targetSizes.length) {
      const score = scoreTeamSet(teams, targetSizes);
      if (!best || score < best.score) {
        best = { teams: teams.map((team) => [...team]), score };
      }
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
  return best;
}

function findHeuristicTeams(selected, targetSizes) {
  let best = null;
  const trials = 1200;

  for (let trial = 0; trial < trials; trial++) {
    const shuffled = shuffle([...selected]);
    const teams = [];
    let start = 0;

    for (const size of targetSizes) {
      teams.push(shuffled.slice(start, start + size));
      start += size;
    }

    const score = scoreTeamSet(teams, targetSizes);
    if (!best || score < best.score) {
      best = { teams, score };
    }
  }

  return best;
}

function makeBestTeams(selected) {
  const targetSizes = getTargetTeamSizes(selected.length);

  if (selected.length <= MAX_EXACT_SEARCH_PLAYERS) {
    return { ...findOptimizedTeams(selected, targetSizes), targetSizes };
  }

  return { ...findHeuristicTeams(selected, targetSizes), targetSizes };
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

  return [
    `${stats.count}명 / 기준 ${targetSize}명${substituteLabel}`,
    `실력 합 ${stats.totalSkill}`,
    `체력 합 ${stats.totalStamina}`,
    `공격 ${stats.counts["공격적"]}`,
    `수비 ${stats.counts["수비적"]}`,
    `중립 ${stats.counts["중립적"]}`,
  ].join(" · ");
}

function playerMeta(player) {
  if (player.isMercenary) {
    return "용병 · 정보 없음";
  }
  return `실력 ${player.skill} · 체력 ${player.stamina}`;
}

function teamCard(title, team, targetSize, index) {
  const items =
    team.length > 0
      ? team
          .map(
            (player, index) => `
              <li>
                <span>
                  <strong>${index >= BASE_PLAYERS_PER_TEAM ? "교체 " : ""}${player.name}</strong>
                  <span class="player-meta">${playerMeta(player)}</span>
                </span>
                <span class="tag ${tendencyClass[player.tendency]}">${player.tendency}</span>
              </li>
            `,
          )
          .join("")
      : `<li class="empty">대상자가 없습니다.</li>`;

  return `
    <article class="team team-${index + 1}">
      <h3><span>${title}</span><small>${targetSize}명 구성</small></h3>
      <div class="team-stats">${statsText(team, targetSize)}</div>
      <ul>${items}</ul>
    </article>
  `;
}

function clearResult(message) {
  resultHint.textContent = message;
  balanceScore.classList.add("hidden");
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

  teamsEl.innerHTML = result.teams
    .map((team, index) =>
      teamCard(labels[index] ?? `${index + 1}팀`, team, result.targetSizes[index], index),
    )
    .join("");

  balanceScore.textContent = `밸런스 점수 ${result.score}점 · 팀 구성 ${result.targetSizes.join("/")}`;
  balanceScore.classList.remove("hidden");
  resultHint.textContent = describeRule(selected.length, result.targetSizes);
}

function setAllChecked(checked) {
  playerList.querySelectorAll("input").forEach((input) => {
    input.checked = checked;
  });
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
  mercenaryList.querySelectorAll("input[data-mercenary-index]").forEach((input) => {
    input.checked = false;
  });
  updateSelectedCount();
}

playerList.addEventListener("change", updateSelectedCount);
mercenaryList.addEventListener("change", updateSelectedCount);
mercenaryList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-mercenary]");
  if (!button) return;
  mercenaries = mercenaries.filter((_, index) => index !== Number(button.dataset.removeMercenary));
  renderMercenaries();
});

mercenaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextNumber = mercenaries.length + 1;
  const name = mercenaryName.value.trim() || `용병 ${nextNumber}`;
  mercenaries.push({
    name,
    tendency: mercenaryTendency.value,
    skill: UNKNOWN_VALUE,
    stamina: UNKNOWN_VALUE,
    isMercenary: true,
  });
  mercenaryName.value = "";
  mercenaryTendency.value = "중립적";
  renderMercenaries();
});

makeTeamsBtn.addEventListener("click", makeTeams);
selectAllBtn.addEventListener("click", () => setAllChecked(true));
clearBtn.addEventListener("click", () => {
  setAllChecked(false);
  clearResult("참석자를 선택한 뒤 팀을 짜보세요.");
});
sampleBtn.addEventListener("click", selectSample);

renderPlayers();
renderMercenaries();
clearResult("참석자를 선택한 뒤 팀을 짜보세요.");
