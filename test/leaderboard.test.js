const assert = require('assert');
const { generateSchedule, EXPECTED_TEAM_COUNT } = require('../src/generator');
const { groupByLeader, renderHtml } = require('../src/leaderboard');
const { CITIES, COLORS, COLOR_NUMBER, MISSION_ACTIVITY, MISSION_WORKSHOP, SPECIAL_TEAMS } = require('../src/constants');

function makeSpecialTeamsFixture() {
  const teams = [];
  for (let index = 0; index < EXPECTED_TEAM_COUNT; index += 1) {
    const clubNumber = (index % 44) + 1;
    const clubId = `CL${String(clubNumber).padStart(2, '0')}`;
    const equipoId = `${clubId}E${String(index + 1).padStart(3, '0')}`;
    teams.push({
      iglesia: `Iglesia ${clubNumber}`,
      club: `Club ${clubNumber}`,
      clubId,
      equipoId,
    });
  }
  for (let index = 0; index < SPECIAL_TEAMS.length; index += 1) {
    const prefix = SPECIAL_TEAMS[index].slice(0, 4);
    teams[index] = {
      rowNumber: index + 2,
      iglesia: `Iglesia ${prefix}`,
      club: `Club ${prefix}`,
      clubId: prefix,
      equipoId: SPECIAL_TEAMS[index],
    };
  }
  return teams;
}

const result = generateSchedule(makeSpecialTeamsFixture(), { seed: 7777, maxAttempts: 1000 });
assert.equal(result.ok, true, result.issues.join('\n'));

const scheduleForLeaderboard = result.schedule.map((route) => ({
  iglesia: route.team.iglesia,
  club: route.team.club,
  clubId: route.team.clubId,
  equipoId: route.team.equipoId,
  isSpecial: SPECIAL_TEAMS.includes(route.team.equipoId),
  rounds: route.rounds.map((round) => ({
    round: round.round,
    city: round.city,
    color: round.color,
    first: round.firstMission,
    second: round.secondMission,
    firstCompanions: round.firstCompanions,
    secondCompanions: round.secondCompanions,
  })),
}));

const leaders = groupByLeader(scheduleForLeaderboard);
assert.equal(leaders.length, 2 * COLORS.length * CITIES.length);

for (const leader of leaders) {
  assert.ok([MISSION_ACTIVITY, MISSION_WORKSHOP].includes(leader.type));
  assert.ok(CITIES.includes(leader.city));
  assert.ok(COLORS.includes(leader.color));
  assert.equal(leader.turns.length, 12);
  for (const turn of leader.turns) {
    const expectedPeriod = turn.turn <= 6 ? 'Viernes mañana' : 'Viernes tarde';
    const expectedMoment = turn.turn <= 6 ? 'Primero' : 'Después';
    const expectedRound = turn.turn <= 6 ? turn.turn : turn.turn - 6;
    assert.equal(turn.period, expectedPeriod);
    assert.equal(turn.moment, expectedMoment);
    assert.equal(turn.round, expectedRound);
    assert.ok(turn.teams.length > 0 && turn.teams.length <= 3, `El responsable ${leader.type}|${leader.color}|${leader.city} en turno ${turn.turn} debería recibir entre 1 y 3 equipos.`);
    for (const team of turn.teams) {
      assert.equal(Object.hasOwn(team, 'companions'), false, 'La vista de responsables no debe transportar compañeros.');
    }
  }
}

const orderedKeys = leaders.map((leader) => `${leader.type}|${leader.colorNumber}|${leader.city}`);
const expectedOrder = [];
for (const type of [MISSION_ACTIVITY, MISSION_WORKSHOP]) {
  for (const color of [...COLORS].sort((a, b) => COLOR_NUMBER[a] - COLOR_NUMBER[b])) {
    for (const city of CITIES) {
      expectedOrder.push(`${type}|${COLOR_NUMBER[color]}|${city}`);
    }
  }
}
assert.deepEqual(orderedKeys, expectedOrder);

const appearances = new Map();
for (const leader of leaders) {
  for (const turn of leader.turns) {
    for (const team of turn.teams) {
      const key = `${team.equipoId}|${leader.type}`;
      appearances.set(key, (appearances.get(key) || 0) + 1);
    }
  }
}

for (const route of scheduleForLeaderboard) {
  for (const type of [MISSION_ACTIVITY, MISSION_WORKSHOP]) {
    assert.equal(
      appearances.get(`${route.equipoId}|${type}`),
      6,
      `El equipo ${route.equipoId} debería aparecer 6 veces en la misión ${type}.`,
    );
  }
}

const perRoundTypeCount = new Map();
for (const leader of leaders) {
  const key = `${leader.color}|${leader.city}|${leader.turns[0].turn}`;
  perRoundTypeCount.set(key, (perRoundTypeCount.get(key) || 0) + 0);
}
for (const leader of leaders) {
  for (const turn of leader.turns) {
    const key = `${leader.color}|${leader.city}|${turn.turn}`;
    perRoundTypeCount.set(key, (perRoundTypeCount.get(key) || 0) + turn.teams.length);
  }
}
for (const city of CITIES) {
  for (let turn = 1; turn <= 12; turn += 1) {
    for (const color of COLORS) {
      const total = perRoundTypeCount.get(`${color}|${city}|${turn}`) || 0;
      assert.ok(
        total > 0 && total <= 6,
        `Total equipos para ${color} en ${city} turno ${turn} fuera de rango: ${total}`,
      );
    }
  }
}

const specialGroups = new Map();
for (const leader of leaders) {
  for (const turn of leader.turns) {
    const specialInTurn = turn.teams
      .filter((team) => SPECIAL_TEAMS.includes(team.equipoId))
      .map((team) => team.equipoId)
      .sort();
    if (specialInTurn.length === 0) {
      continue;
    }
    const key = `${leader.type}|${leader.colorNumber}|${leader.city}|${turn.turn}`;
    const current = specialGroups.get(key) || [];
    current.push(specialInTurn);
    specialGroups.set(key, current);
  }
}
for (const [key, groups] of specialGroups.entries()) {
  assert.equal(groups.length, 1, `Los TIZONES A deberían estar todos juntos en ${key}.`);
  assert.deepEqual(groups[0], [...SPECIAL_TEAMS].sort());
}

const html = renderHtml(leaders, scheduleForLeaderboard);
assert.equal((html.match(/class="leader-print-page/g) || []).length, 96);
assert.equal((html.match(/class="mission-print-header/g) || []).length, 96);
assert.equal((html.match(/class="leader-section"/g) || []).length, 576);
assert.equal(html.includes('Compañeros'), false);
assert.ok(html.includes('Guardar PDF / Imprimir'));

console.log('OK leaderboard.test.js');
