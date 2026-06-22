const CITIES = [
  'Jerusalem',
  'Philipolis',
  'Antiokheia',
  'Listra',
  'Troas',
  'Ephesium',
];

const COLORS = ['Azul', 'Verde', 'Rojo', 'Morado'];
const COLOR_NUMBER = { Azul: 1, Verde: 2, Rojo: 3, Morado: 4 };
const COLOR_HEX = { Azul: '#2c6d9b', Verde: '#2e8b57', Rojo: '#d43f27', Morado: '#7b3fbf' };
const MISSION_ACTIVITY = 'Actividad';
const MISSION_WORKSHOP = 'Taller';
const START_ACTIVITY = 'Actividad -> Taller';
const START_WORKSHOP = 'Taller -> Actividad';

const SPECIAL_TEAMS = ['CL47T089', 'CL69T127', 'CL35T068'];
const SPECIAL_BADGE = 'TIZONES A';

function isSpecialTeam(equipoId) {
  return SPECIAL_TEAMS.includes(equipoId);
}

module.exports = {
  CITIES,
  COLORS,
  COLOR_NUMBER,
  COLOR_HEX,
  MISSION_ACTIVITY,
  MISSION_WORKSHOP,
  START_ACTIVITY,
  START_WORKSHOP,
  SPECIAL_TEAMS,
  SPECIAL_BADGE,
  isSpecialTeam,
};
