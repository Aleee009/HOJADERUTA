const {
  CITIES,
  COLORS,
  MISSION_ACTIVITY,
  MISSION_WORKSHOP,
  START_ACTIVITY,
  START_WORKSHOP,
  SPECIAL_TEAMS,
  isSpecialTeam,
} = require('./constants');
const { createRandom, shuffle } = require('./random');

const EXPECTED_TEAM_COUNT = 132;
const TEAMS_PER_CITY = 22;
const SLOT_SIZE_PATTERN = [3, 3, 3, 3, 3, 3, 2, 2];

function generateSchedule(teams, options = {}) {
  const maxAttempts = options.maxAttempts || 500;
  const baseSeed = options.seed || Date.now();
  const normalizedTeams = normalizeTeams(teams);
  const preflightIssues = validateInput(normalizedTeams);

  if (preflightIssues.length > 0) {
    return {
      ok: false,
      schedule: null,
      issues: preflightIssues,
    };
  }

  let lastIssues = [];
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const seed = (baseSeed + attempt) >>> 0;
    const result = tryGenerate(normalizedTeams, seed);
    if (result.ok) {
      const validationIssues = validateSchedule(result.schedule, normalizedTeams);
      if (validationIssues.length === 0) {
        return {
          ok: true,
          schedule: result.schedule,
          issues: [],
          seed,
          attempts: attempt,
        };
      }
      lastIssues = validationIssues;
    } else {
      lastIssues = result.issues;
    }
  }

  return {
    ok: false,
    schedule: null,
    issues: lastIssues.length > 0 ? lastIssues : ['No se encontró una solución con las restricciones indicadas.'],
  };
}

function normalizeTeams(teams) {
  return teams.map((team, index) => ({
    rowNumber: team.rowNumber || index + 2,
    iglesia: clean(team.iglesia),
    club: clean(team.club),
    clubId: clean(team.clubId),
    equipoId: clean(team.equipoId),
  }));
}

function validateInput(teams) {
  const issues = [];
  if (teams.length !== EXPECTED_TEAM_COUNT) {
    issues.push(`El Excel debe contener ${EXPECTED_TEAM_COUNT} equipos; se encontraron ${teams.length}.`);
  }

  const seen = new Set();
  for (const team of teams) {
    if (!team.equipoId) {
      issues.push(`Fila ${team.rowNumber}: falta IDEquipo.`);
    }
    if (!team.clubId) {
      issues.push(`Fila ${team.rowNumber}: falta ClubID.`);
    }
    if (team.equipoId && seen.has(team.equipoId)) {
      issues.push(`IDEquipo duplicado: ${team.equipoId}.`);
    }
    seen.add(team.equipoId);
    if (team.equipoId && team.clubId && !team.equipoId.startsWith(team.clubId)) {
      issues.push(`Fila ${team.rowNumber}: IDEquipo "${team.equipoId}" no empieza por ClubID "${team.clubId}".`);
    }
  }

  const clubCounts = countBy(teams, (team) => team.clubId);
  for (const [clubId, count] of clubCounts.entries()) {
    if (count > CITIES.length * COLORS.length * 2) {
      issues.push(`El club ${clubId} tiene ${count} equipos; hay riesgo alto de imposibilidad por club.`);
    }
  }

  return issues;
}

function tryGenerate(teams, seed) {
  const random = createRandom(seed);
  const startCities = assignStartCities(teams, random);
  const schedule = new Map();
  const pairMeetings = new Set();

  for (const team of teams) {
    schedule.set(team.equipoId, {
      team,
      rounds: [],
    });
  }

  for (let round = 0; round < CITIES.length; round += 1) {
    for (let cityIndex = 0; cityIndex < CITIES.length; cityIndex += 1) {
      const city = CITIES[cityIndex];
      const teamsInCity = teams.filter((team) => {
        const startCityIndex = startCities.get(team.equipoId);
        return (startCityIndex + round) % CITIES.length === cityIndex;
      });

      const slots = buildSlots(random);
      const assignment = assignCitySlots(teamsInCity, slots, pairMeetings, random);
      if (!assignment.ok) {
        return assignment;
      }

      for (const slot of assignment.slots) {
        registerSlot(round, city, slot, schedule, pairMeetings);
      }
    }
  }

  return {
    ok: true,
    schedule: [...schedule.values()],
  };
}

function assignStartCities(teams, random) {
  const shuffled = shuffle(teams, random);
  const clubBuckets = new Map();
  for (const team of shuffled) {
    const bucket = clubBuckets.get(team.clubId) || [];
    bucket.push(team);
    clubBuckets.set(team.clubId, bucket);
  }

  const orderedTeams = [];
  let added = true;
  while (added) {
    added = false;
    const clubs = shuffle([...clubBuckets.keys()], random);
    for (const clubId of clubs) {
      const bucket = clubBuckets.get(clubId);
      if (bucket.length > 0) {
        orderedTeams.push(bucket.pop());
        added = true;
      }
    }
  }

  const startCities = new Map();
  for (let index = 0; index < orderedTeams.length; index += 1) {
    startCities.set(orderedTeams[index].equipoId, Math.floor(index / TEAMS_PER_CITY));
  }

  alignSpecialTeams(startCities, orderedTeams);
  return startCities;
}

function alignSpecialTeams(startCities, orderedTeams) {
  const presentSpecial = SPECIAL_TEAMS
    .map((id) => ({ id, startCity: startCities.get(id) }))
    .filter((entry) => entry.startCity !== undefined);

  if (presentSpecial.length < 2) {
    return;
  }

  const targetCity = presentSpecial[0].startCity;
  const slotByCity = new Map();
  for (const team of orderedTeams) {
    const city = startCities.get(team.equipoId);
    if (!slotByCity.has(city)) {
      slotByCity.set(city, []);
    }
    slotByCity.get(city).push(team.equipoId);
  }

  for (let index = 1; index < presentSpecial.length; index += 1) {
    const current = presentSpecial[index];
    if (current.startCity === targetCity) {
      continue;
    }
    const sourceSlot = slotByCity.get(current.startCity);
    const targetSlot = slotByCity.get(targetCity);
    const swapIndex = sourceSlot.indexOf(current.id);
    const swapTarget = targetSlot.find((id) => !SPECIAL_TEAMS.includes(id));
    if (swapIndex === -1 || !swapTarget) {
      continue;
    }
    sourceSlot[swapIndex] = swapTarget;
    targetSlot[targetSlot.indexOf(swapTarget)] = current.id;
    startCities.set(current.id, targetCity);
    startCities.set(swapTarget, current.startCity);
  }
}

function buildSlots(random) {
  const slotDefinitions = [];
  for (const color of COLORS) {
    slotDefinitions.push({
      color,
      order: START_ACTIVITY,
      firstMission: MISSION_ACTIVITY,
      secondMission: MISSION_WORKSHOP,
    });
    slotDefinitions.push({
      color,
      order: START_WORKSHOP,
      firstMission: MISSION_WORKSHOP,
      secondMission: MISSION_ACTIVITY,
    });
  }

  return shuffle(slotDefinitions, random).map((slot, index) => ({
    ...slot,
    size: SLOT_SIZE_PATTERN[index],
    teams: [],
  }));
}

function assignCitySlots(teamsInCity, slots, pairMeetings, random) {
  const specialInCity = teamsInCity.filter((team) => isSpecialTeam(team.equipoId));
  const otherTeams = teamsInCity.filter((team) => !isSpecialTeam(team.equipoId));

  const preAssignedSlotIndex = preAssignSpecialTeams(specialInCity, slots, random);
  if (preAssignedSlotIndex === -1 && specialInCity.length > 0) {
    return {
      ok: false,
      issues: ['No se encontró un hueco de tamaño 3 disponible para los equipos TIZONES A.'],
    };
  }

  const remainingSlots = preAssignedSlotIndex === -1
    ? slots
    : slots.filter((_, index) => index !== preAssignedSlotIndex);

  const teams = sortTeamsForDifficulty(shuffle(otherTeams, random));
  const assigned = new Set();
  const searchState = { nodes: 0, maxNodes: 10000 };
  const solved = backtrackCity(teams, remainingSlots, assigned, pairMeetings, random, searchState);

  if (!solved) {
    return {
      ok: false,
      issues: ['No se pudo ubicar a todos los equipos de una ciudad sin repetir club o pareja.'],
    };
  }

  const badSlots = slots.filter((slot) => slot.teams.length < 2 || slot.teams.length > 3);
  if (badSlots.length > 0) {
    return {
      ok: false,
      issues: ['No se pudo cumplir el mínimo 2 y máximo 3 por ubicación exacta.'],
    };
  }

  return {
    ok: true,
    slots,
  };
}

function preAssignSpecialTeams(specialTeams, slots, random) {
  if (specialTeams.length === 0) {
    return -1;
  }

  const sizeThreeIndexes = slots
    .map((slot, index) => ({ slot, index }))
    .filter((entry) => entry.slot.size === 3)
    .map((entry) => entry.index);

  if (sizeThreeIndexes.length === 0) {
    return -1;
  }

  const slotIndex = shuffle(sizeThreeIndexes, random)[0];
  slots[slotIndex].teams = specialTeams.map((team) => team);
  return slotIndex;
}

function backtrackCity(teams, slots, assigned, pairMeetings, random, searchState) {
  searchState.nodes += 1;
  if (searchState.nodes > searchState.maxNodes) {
    return false;
  }

  if (assigned.size === teams.length) {
    return true;
  }

  const choice = chooseNextTeam(teams, slots, assigned, pairMeetings);
  if (!choice) {
    return false;
  }

  const { team, candidates } = choice;
  const orderedCandidates = shuffle(candidates, random).sort((left, right) => {
    if (left.teams.length !== right.teams.length) {
      return right.teams.length - left.teams.length;
    }
    return left.size - right.size;
  });

  assigned.add(team.equipoId);
  for (const slot of orderedCandidates) {
    slot.teams.push(team);
    if (
      hasEnoughRemainingCapacity(teams.length - assigned.size, slots)
      && backtrackCity(teams, slots, assigned, pairMeetings, random, searchState)
    ) {
      return true;
    }
    slot.teams.pop();
  }
  assigned.delete(team.equipoId);

  return false;
}

function chooseNextTeam(teams, slots, assigned, pairMeetings) {
  let best = null;
  for (const team of teams) {
    if (assigned.has(team.equipoId)) {
      continue;
    }

    const candidates = slots.filter((slot) => canAddToSlot(team, slot, pairMeetings));
    if (candidates.length === 0) {
      return null;
    }
    if (!best || candidates.length < best.candidates.length) {
      best = { team, candidates };
    }
  }
  return best;
}

function hasEnoughRemainingCapacity(unassignedCount, slots) {
  const remainingCapacity = slots.reduce((total, slot) => total + slot.size - slot.teams.length, 0);
  return remainingCapacity >= unassignedCount;
}

function sortTeamsForDifficulty(teams) {
  const clubCounts = countBy(teams, (team) => team.clubId);
  return [...teams].sort((left, right) => clubCounts.get(right.clubId) - clubCounts.get(left.clubId));
}

function canAddToSlot(team, slot, pairMeetings) {
  if (slot.teams.length >= slot.size) {
    return false;
  }
  if (slot.teams.some((other) => other.clubId === team.clubId)) {
    return false;
  }
  return slot.teams.every((other) => !pairMeetings.has(pairKey(team.equipoId, other.equipoId)));
}

function registerSlot(round, city, slot, schedule, pairMeetings) {
  for (const team of slot.teams) {
    const companions = slot.teams
      .filter((other) => other.equipoId !== team.equipoId)
      .map((other) => other.equipoId)
      .join(', ');

    schedule.get(team.equipoId).rounds[round] = {
      round: round + 1,
      city,
      color: slot.color,
      order: slot.order,
      firstMission: slot.firstMission,
      secondMission: slot.secondMission,
      firstCompanions: companions,
      secondCompanions: companions,
    };
  }

  for (let left = 0; left < slot.teams.length; left += 1) {
    for (let right = left + 1; right < slot.teams.length; right += 1) {
      pairMeetings.add(pairKey(slot.teams[left].equipoId, slot.teams[right].equipoId));
    }
  }
}

function validateSchedule(schedule, teams) {
  const issues = [];
  const slotMap = new Map();
  const pairRounds = new Map();

  for (const route of schedule) {
    if (route.rounds.length !== CITIES.length || route.rounds.some((round) => !round)) {
      issues.push(`El equipo ${route.team.equipoId} no tiene las 6 rondas completas.`);
      continue;
    }

    for (const round of route.rounds) {
      const expectedCity = CITIES[(CITIES.indexOf(route.rounds[0].city) + round.round - 1) % CITIES.length];
      if (round.city !== expectedCity) {
        issues.push(`El equipo ${route.team.equipoId} no sigue el ciclo de ciudades en ronda ${round.round}.`);
      }

      for (const moment of missionMoments(round)) {
        const key = slotKey(round.round, round.city, round.color, moment.mission, moment.moment);
        const records = slotMap.get(key) || [];
        records.push(route.team);
        slotMap.set(key, records);
      }
    }
  }

  for (const [key, slotTeams] of slotMap.entries()) {
    if (slotTeams.length < 2 || slotTeams.length > 3) {
      issues.push(`${key}: tiene ${slotTeams.length} equipos; debe tener 2 o 3.`);
    }
    const clubs = new Set();
    for (const team of slotTeams) {
      if (clubs.has(team.clubId)) {
        issues.push(`${key}: dos equipos del club ${team.clubId} coinciden.`);
      }
      clubs.add(team.clubId);
    }
    if (key.endsWith('|Primero')) {
      for (let left = 0; left < slotTeams.length; left += 1) {
        for (let right = left + 1; right < slotTeams.length; right += 1) {
          const pair = pairKey(slotTeams[left].equipoId, slotTeams[right].equipoId);
          const rounds = pairRounds.get(pair) || [];
          rounds.push(key);
          pairRounds.set(pair, rounds);
        }
      }
    }
  }

  for (const [pair, rounds] of pairRounds.entries()) {
    if (rounds.length > 1 && !isSpecialPair(pair)) {
      issues.push(`La pareja ${pair} coincide más de una vez: ${rounds.join(' | ')}.`);
    }
  }

  if (schedule.length !== teams.length) {
    issues.push(`La salida contiene ${schedule.length} rutas para ${teams.length} equipos.`);
  }

  return issues;
}

function buildValidationRows(schedule) {
  const counts = new Map();
  for (const route of schedule || []) {
    for (const round of route.rounds) {
      for (const moment of missionMoments(round)) {
        const key = slotKey(round.round, round.city, round.color, moment.mission, moment.moment);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
  }

  return [...counts.entries()]
    .map(([key, count]) => {
      const [round, city, color, mission, moment] = key.split('|');
      return {
        ronda: Number(round),
        ciudad: city,
        color,
        mision: mission,
        momento: moment,
        equipos: count,
      };
    })
    .sort((left, right) => left.ronda - right.ronda || CITIES.indexOf(left.ciudad) - CITIES.indexOf(right.ciudad));
}

function missionMoments(round) {
  return [
    { mission: round.firstMission, moment: 'Primero' },
    { mission: round.secondMission, moment: 'Después' },
  ];
}

function slotKey(round, city, color, mission, moment) {
  return `${round}|${city}|${color}|${mission}|${moment}`;
}

function pairKey(left, right) {
  return [left, right].sort().join(' + ');
}

function isSpecialPair(pair) {
  return pair.split(' + ').every((id) => isSpecialTeam(id));
}

function countBy(items, getKey) {
  const counts = new Map();
  for (const item of items) {
    const key = getKey(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function clean(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

module.exports = {
  generateSchedule,
  validateSchedule,
  buildValidationRows,
  EXPECTED_TEAM_COUNT,
};
