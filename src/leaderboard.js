const fs = require('fs/promises');
const ExcelJS = require('exceljs');
const {
  CITIES,
  COLORS,
  COLOR_NUMBER,
  COLOR_HEX,
  MISSION_ACTIVITY,
  MISSION_WORKSHOP,
  SPECIAL_BADGE,
  isSpecialTeam,
} = require('./constants');
const {
  styles,
  colorClass,
  escapeHtml,
  slugify,
  stripBadgeSuffix,
} = require('./styles');

async function writeLeaderboardHtmlFromExcel(inputPath, outputPath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(inputPath);
  const worksheet = workbook.getWorksheet('Rutas');
  if (!worksheet) {
    throw new Error('No se encontró la hoja "Rutas" en el Excel.');
  }

  const routes = readRoutesSheet(worksheet);
  const leaders = groupByLeader(routes);
  const html = renderHtml(leaders, routes);
  await fs.writeFile(outputPath, html, 'utf8');
}

function readRoutesSheet(worksheet) {
  const headers = {};
  worksheet.getRow(1).eachCell((cell, columnNumber) => {
    headers[String(cell.value).trim()] = columnNumber;
  });

  const routes = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const equipoId = stripBadgeSuffix(cellText(row.getCell(headers.IDEquipo)));
    const route = {
      iglesia: cellText(row.getCell(headers.Iglesia)),
      club: cellText(row.getCell(headers.Club)),
      clubId: cellText(row.getCell(headers.ClubID)),
      equipoId,
      isSpecial: isSpecialTeam(equipoId),
      rounds: [],
    };

    for (let round = 1; round <= 6; round += 1) {
      route.rounds.push({
        round,
        city: cellText(row.getCell(headers[`R${round} Ciudad`])),
        color: cellText(row.getCell(headers[`R${round} Color`])),
        first: cellText(row.getCell(headers[`R${round} Primero`])),
        second: cellText(row.getCell(headers[`R${round} Después`])),
      });
    }

    routes.push(route);
  });

  return routes;
}

function groupByLeader(routes) {
  const leaders = new Map();
  const sortedColors = [...COLORS].sort((a, b) => COLOR_NUMBER[a] - COLOR_NUMBER[b]);
  const missionTypes = [MISSION_ACTIVITY, MISSION_WORKSHOP];

  for (const type of missionTypes) {
    for (const color of sortedColors) {
      for (const city of CITIES) {
        const key = leaderKey(type, color, city);
        leaders.set(key, {
          type,
          color,
          colorNumber: COLOR_NUMBER[color],
          city,
          turns: new Map(),
        });
      }
    }
  }

  for (const route of routes) {
    for (const round of route.rounds) {
      const firstType = round.first;
      const secondType = round.second;

      registerTeam(leaders, firstType, round.city, round.color, morningTurn(round.round), route);
      registerTeam(leaders, secondType, round.city, round.color, afternoonTurn(round.round), route);
    }
  }

  return [...leaders.values()].map((leader) => ({
    ...leader,
    turns: [...leader.turns.values()]
      .map((turn) => ({ ...turn, teams: sortTeams(turn.teams) }))
      .sort((left, right) => left.turn - right.turn),
  }));
}

function registerTeam(leaders, missionType, city, color, turn, route) {
  if (missionType !== MISSION_ACTIVITY && missionType !== MISSION_WORKSHOP) {
    return;
  }
  const key = leaderKey(missionType, color, city);
  const leader = leaders.get(key);
  if (!leader) {
    return;
  }
  if (!leader.turns.has(turn.turn)) {
    leader.turns.set(turn.turn, { ...turn, teams: [] });
  }
  leader.turns.get(turn.turn).teams.push({
    iglesia: route.iglesia,
    club: route.club,
    clubId: route.clubId,
    equipoId: route.equipoId,
    isSpecial: route.isSpecial,
  });
}

function morningTurn(round) {
  return { turn: round, round, moment: 'Primero', period: 'Viernes mañana' };
}

function afternoonTurn(round) {
  return { turn: round + 6, round, moment: 'Después', period: 'Viernes tarde' };
}

function sortTeams(teams) {
  return [...teams].sort(
    (left, right) => left.club.localeCompare(right.club) || left.equipoId.localeCompare(right.equipoId),
  );
}

function leaderKey(type, color, city) {
  return `${type}|${color}|${city}`;
}

function renderHtml(leaders, routes) {
  const generatedAt = new Date().toLocaleString('es-ES');
  const sortedColors = [...COLORS].sort((a, b) => COLOR_NUMBER[a] - COLOR_NUMBER[b]);
  const typeLabels = { [MISSION_ACTIVITY]: 'Actividad', [MISSION_WORKSHOP]: 'Taller' };
  const orderedLeaders = leaders
    .filter((leader) => leader.turns.length > 0)
    .sort((left, right) => {
      const typeOrder = [MISSION_ACTIVITY, MISSION_WORKSHOP].indexOf(left.type) - [MISSION_ACTIVITY, MISSION_WORKSHOP].indexOf(right.type);
      if (typeOrder !== 0) return typeOrder;
      const colorOrder = left.colorNumber - right.colorNumber;
      if (colorOrder !== 0) return colorOrder;
      return CITIES.indexOf(left.city) - CITIES.indexOf(right.city);
    });

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Responsables de misión</title>
  <style>${styles()}</style>
</head>
<body class="leaderboard-page">
  <aside class="sidebar">
    <div class="brand">
      <span class="brand-kicker">Responsables</span>
      <h1>Misiones</h1>
      <p>${orderedLeaders.length} responsables · ${routes.length} equipos</p>
    </div>
    <nav class="club-index" aria-label="Índice de responsables">
      ${orderedLeaders.map((leader) => `<a href="#${leaderAnchor(leader)}"><span>Mision ${typeLabels[leader.type]} ${leader.colorNumber} - ${escapeHtml(leader.city)}</span><strong>${leader.turns.length}</strong></a>`).join('\n      ')}
    </nav>
  </aside>

  <main class="content">
    <section class="toolbar">
      <div>
        <h2>Responsables de misión</h2>
        <p>Generado el ${escapeHtml(generatedAt)}</p>
      </div>
      <button type="button" onclick="window.print()">Guardar PDF / Imprimir</button>
    </section>

    ${orderedLeaders.map(renderLeader).join('\n\n    ')}
  </main>
</body>
</html>`;
}

function renderLeader(leader) {
  const totalTeams = leader.turns.reduce((sum, turn) => sum + turn.teams.length, 0);
  return `<section class="leader" id="${leaderAnchor(leader)}">
      ${renderMissionHeader(leader, totalTeams, 'leader-screen-header')}
      <div class="leader-body">
        ${renderLeaderPeriod(leader, 'Viernes mañana', 'Turnos 1–6', 'morning')}
        ${renderLeaderPeriod(leader, 'Viernes tarde', 'Turnos 7–12', 'afternoon')}
      </div>
    </section>`;
}

function renderMissionHeader(leader, totalTeams, className) {
  const typeLabels = { [MISSION_ACTIVITY]: 'Actividad', [MISSION_WORKSHOP]: 'Taller' };
  const title = `Mision ${typeLabels[leader.type]} ${leader.colorNumber} - ${leader.city}`;
  return `<header class="${className} leader-header">
        <div>
          <p>${escapeHtml(typeLabels[leader.type])} · ${escapeHtml(leader.city)}</p>
          <h2>${escapeHtml(title)}</h2>
        </div>
        <span class="leader-color-chip"><b style="background:${escapeHtml(COLOR_HEX[leader.color])}"></b>${escapeHtml(leader.color)} · ${totalTeams} ${totalTeams === 1 ? 'equipo' : 'equipos'}</span>
      </header>`;
}

function renderLeaderPeriod(leader, period, range, modifier) {
  const periodTurns = leader.turns.filter((turn) => turn.period === period);
  const periodTeams = periodTurns.reduce((sum, turn) => sum + turn.teams.length, 0);
  return `<section class="leader-print-page leader-period leader-period--${modifier}">
          ${renderMissionHeader(leader, periodTeams, 'mission-print-header')}
          <header class="leader-period-header">
            <p>${escapeHtml(range)}</p>
            <h3>${escapeHtml(period)}</h3>
          </header>
          <div class="leader-period-turns">
            ${periodTurns.map(renderLeaderTurn).join('\n            ')}
          </div>
        </section>`;
}

function renderLeaderTurn(turn) {
  return `<div class="leader-section">
        <h4>Turno ${turn.turn}<span>Ronda ${turn.round} · ${turn.teams.length} ${turn.teams.length === 1 ? 'equipo' : 'equipos'}</span></h4>
        <div class="leader-table" role="table" aria-label="Equipos del turno ${turn.turn}">
          <div class="leader-head" role="row">
            <span>#</span>
            <span>Iglesia</span>
            <span>Club</span>
            <span>IDEquipo</span>
          </div>
          ${turn.teams.map((team, index) => renderLeaderRow(team, index + 1)).join('\n          ')}
        </div>
      </div>`;
}

function renderLeaderRow(team, index) {
  const badge = team.isSpecial
    ? ` <span class="badge-special" title="Equipo especial">${escapeHtml(SPECIAL_BADGE)}</span>`
    : '';
  return `<div class="leader-row" role="row">
            <span class="round">${index}</span>
            <span>${escapeHtml(team.iglesia)}</span>
            <span>${escapeHtml(team.club)}</span>
            <span>${escapeHtml(team.equipoId)}${badge}</span>
          </div>`;
}

function leaderAnchor(leader) {
  return `leader-${slugify(`${leader.type}-${leader.colorNumber}-${leader.city}`)}`;
}

function cellText(cell) {
  const value = cell.value;
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'object' && value.text) {
    return String(value.text).trim();
  }
  if (typeof value === 'object' && value.result !== undefined) {
    return String(value.result).trim();
  }
  return String(value).trim();
}

module.exports = {
  writeLeaderboardHtmlFromExcel,
  groupByLeader,
  renderHtml,
};
