const fs = require('fs/promises');
const ExcelJS = require('exceljs');
const { SPECIAL_BADGE, isSpecialTeam } = require('./constants');
const {
  styles,
  colorClass,
  escapeHtml,
  slugify,
  stripBadgeSuffix,
} = require('./styles');

async function writeRoutesHtmlFromExcel(inputPath, outputPath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(inputPath);
  const worksheet = workbook.getWorksheet('Rutas');
  if (!worksheet) {
    throw new Error('No se encontró la hoja "Rutas" en el Excel.');
  }

  const routes = readRoutesSheet(worksheet);
  const clubs = groupByClub(routes);
  const html = renderHtml(clubs, routes);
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
        firstCompanions: cellText(row.getCell(headers[`R${round} Compañeros primera misión`])),
        secondCompanions: cellText(row.getCell(headers[`R${round} Compañeros segunda misión`])),
      });
    }

    routes.push(route);
  });

  return routes.sort((left, right) => left.club.localeCompare(right.club) || left.equipoId.localeCompare(right.equipoId));
}

function groupByClub(routes) {
  const clubs = new Map();
  for (const route of routes) {
    const key = route.clubId || route.club;
    if (!clubs.has(key)) {
      clubs.set(key, {
        id: route.clubId,
        name: route.club,
        iglesia: route.iglesia,
        teams: [],
      });
    }
    clubs.get(key).teams.push(route);
  }
  return [...clubs.values()].sort((left, right) => left.name.localeCompare(right.name));
}

function renderHtml(clubs, routes) {
  const generatedAt = new Date().toLocaleString('es-ES');
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rutas de equipos</title>
  <style>${styles()}</style>
</head>
<body>
  <aside class="sidebar">
    <div class="brand">
      <span class="brand-kicker">Hojas de ruta</span>
      <h1>Rutas por club</h1>
      <p>${routes.length} equipos · ${clubs.length} clubes</p>
    </div>
    <nav class="club-index" aria-label="Índice de clubes">
      ${clubs.map((club) => `<a href="#${anchorId(club)}"><span>${escapeHtml(club.name)}</span><strong>${club.teams.length}</strong></a>`).join('\n      ')}
    </nav>
  </aside>

  <main class="content">
    <section class="toolbar">
      <div>
        <h2>Resumen de rutas</h2>
        <p>Generado el ${escapeHtml(generatedAt)}</p>
      </div>
      <button type="button" onclick="window.print()">Imprimir</button>
    </section>

    ${clubs.map(renderClub).join('\n\n    ')}
  </main>
</body>
</html>`;
}

function renderClub(club) {
  return `<section class="club" id="${anchorId(club)}">
      <header class="club-header">
        <div>
          <p>${escapeHtml(club.iglesia)}</p>
          <h2>${escapeHtml(club.name)}</h2>
        </div>
        <span>${escapeHtml(club.id)} · ${club.teams.length} ${club.teams.length === 1 ? 'equipo' : 'equipos'}</span>
      </header>
      <div class="teams">
        ${club.teams.map(renderTeam).join('\n        ')}
      </div>
    </section>`;
}

function renderTeam(team) {
  const badge = team.isSpecial
    ? ` <span class="badge-special" title="Equipo especial">${escapeHtml(SPECIAL_BADGE)}</span>`
    : '';
  return `<article class="team${team.isSpecial ? ' team-special' : ''}">
          <div class="team-sheet">
            <header class="team-header">
              <div>
                <p>${escapeHtml(team.iglesia)}</p>
                <h3>${escapeHtml(team.club)}</h3>
              </div>
              <span>${escapeHtml(team.equipoId)}${badge}</span>
            </header>
            <div class="route-table" role="table" aria-label="Ruta del equipo ${escapeHtml(team.equipoId)}">
              <div class="route-head" role="row">
                <span>Ronda</span>
                <span>Ciudad</span>
                <span>Color</span>
                <span>Primero</span>
                <span>Después</span>
              </div>
              ${team.rounds.map(renderRound).join('\n              ')}
            </div>
          </div>
        </article>`;
}

function renderRound(round) {
  return `<div class="route-row" role="row">
              <span class="round">R${round.round}</span>
              <span>${escapeHtml(round.city)}</span>
              <span><b class="color ${colorClass(round.color)}"></b>${escapeHtml(round.color)}</span>
              <span>${escapeHtml(round.first)}</span>
              <span>${escapeHtml(round.second)}</span>
            </div>`;
}

function anchorId(club) {
  return `club-${slugify(club.id || club.name)}`;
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
  writeRoutesHtmlFromExcel,
};
