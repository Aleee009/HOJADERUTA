const assert = require('assert');
const { generateSchedule, validateSchedule, EXPECTED_TEAM_COUNT } = require('../src/generator');
const { CITIES, COLORS, COLOR_NUMBER, SPECIAL_TEAMS } = require('../src/constants');

assert.deepEqual(COLORS, ['Azul', 'Verde', 'Rojo', 'Morado']);
assert.equal(COLOR_NUMBER.Azul, 1);
assert.equal(COLOR_NUMBER.Verde, 2);
assert.equal(COLOR_NUMBER.Rojo, 3);
assert.equal(COLOR_NUMBER.Morado, 4);

function makeTeams() {
  const teams = [];
  const clubCount = 44;
  for (let index = 0; index < EXPECTED_TEAM_COUNT; index += 1) {
    const clubNumber = (index % clubCount) + 1;
    const clubId = `C${String(clubNumber).padStart(2, '0')}`;
    teams.push({
      iglesia: `Iglesia ${clubNumber}`,
      club: `Club ${clubNumber}`,
      clubId,
      equipoId: `${clubId}E${String(index + 1).padStart(3, '0')}`,
    });
  }
  return teams;
}

const result = generateSchedule(makeTeams(), { seed: 12345, maxAttempts: 1000 });
assert.equal(result.ok, true, result.issues.join('\n'));
assert.equal(result.schedule.length, EXPECTED_TEAM_COUNT);

const issues = validateSchedule(result.schedule, makeTeams());
assert.deepEqual(issues, []);

for (const route of result.schedule) {
  assert.equal(route.rounds.length, CITIES.length);
  for (const round of route.rounds) {
    assert.ok(CITIES.includes(round.city));
    assert.ok(COLORS.includes(round.color));
    assert.ok(['Actividad', 'Taller'].includes(round.firstMission));
    assert.ok(['Actividad', 'Taller'].includes(round.secondMission));
    assert.notEqual(round.firstMission, round.secondMission);
  }
}

console.log('OK generator.test.js');

function makeSpecialTeams() {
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

const specialResult = generateSchedule(makeSpecialTeams(), { seed: 4242, maxAttempts: 1000 });
assert.equal(specialResult.ok, true, specialResult.issues.join('\n'));

const specialRoutes = SPECIAL_TEAMS
  .map((id) => specialResult.schedule.find((route) => route.team.equipoId === id))
  .filter(Boolean);

assert.equal(specialRoutes.length, SPECIAL_TEAMS.length, 'No se encontraron las rutas de los equipos especiales.');

const referenceRoute = specialRoutes[0];
for (const route of specialRoutes) {
  assert.equal(route.rounds.length, CITIES.length);
  for (let roundIndex = 0; roundIndex < CITIES.length; roundIndex += 1) {
    assert.equal(route.rounds[roundIndex].city, referenceRoute.rounds[roundIndex].city, 'Los equipos TIZONES A deben compartir la misma ciudad en cada ronda.');
    assert.equal(route.rounds[roundIndex].color, referenceRoute.rounds[roundIndex].color, 'Los equipos TIZONES A deben compartir el mismo color en cada ronda.');
    assert.equal(route.rounds[roundIndex].order, referenceRoute.rounds[roundIndex].order, 'Los equipos TIZONES A deben compartir el mismo orden de misiones en cada ronda.');
    assert.equal(route.rounds[roundIndex].firstMission, referenceRoute.rounds[roundIndex].firstMission, 'Los equipos TIZONES A deben hacer la misma primera misión.');
    assert.equal(route.rounds[roundIndex].secondMission, referenceRoute.rounds[roundIndex].secondMission, 'Los equipos TIZONES A deben hacer la misma segunda misión.');
  }
}

const specialValidationIssues = validateSchedule(specialResult.schedule, makeSpecialTeams());
assert.deepEqual(specialValidationIssues, []);

console.log('OK generator.special.test.js');
