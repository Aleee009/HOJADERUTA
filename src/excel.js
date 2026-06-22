const ExcelJS = require('exceljs');
const { CITIES, SPECIAL_BADGE, isSpecialTeam } = require('./constants');
const { buildValidationRows } = require('./generator');

const REQUIRED_COLUMNS = {
  iglesia: ['Iglesia'],
  club: ['Club'],
  clubId: ['ClubID', 'ClubesID'],
  equipoId: ['IDEquipo', 'EquiposID'],
};

const WIDE_LAYOUT_COLUMNS = {
  iglesia: ['Iglesia'],
  club: ['Club'],
  clubId: ['ClubID'],
  teamClubId: ['ClubesID'],
  equipoId: ['IDEquipo'],
};

async function readTeamsFromExcel(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('El Excel no contiene ninguna hoja.');
  }

  const headerRow = worksheet.getRow(1);
  const wideColumnIndexes = findOptionalColumns(headerRow, WIDE_LAYOUT_COLUMNS);
  if (hasColumns(wideColumnIndexes, Object.keys(WIDE_LAYOUT_COLUMNS))) {
    return readWideLayoutTeams(worksheet, wideColumnIndexes);
  }

  const columnIndexes = findColumns(headerRow, REQUIRED_COLUMNS);
  const teams = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const equipoId = cellText(row.getCell(columnIndexes.equipoId));
    if (!equipoId) {
      return;
    }

    teams.push({
      rowNumber,
      iglesia: cellText(row.getCell(columnIndexes.iglesia)),
      club: cellText(row.getCell(columnIndexes.club)),
      clubId: cellText(row.getCell(columnIndexes.clubId)),
      equipoId,
    });
  });

  return teams;
}

function readWideLayoutTeams(worksheet, columnIndexes) {
  const clubsById = new Map();
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const clubId = cellText(row.getCell(columnIndexes.clubId));
    if (!clubId) {
      return;
    }

    clubsById.set(clubId, {
      iglesia: cellText(row.getCell(columnIndexes.iglesia)),
      club: cellText(row.getCell(columnIndexes.club)),
      clubId,
    });
  });

  const teams = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }

    const equipoId = cellText(row.getCell(columnIndexes.equipoId));
    if (!equipoId) {
      return;
    }

    const clubId = cellText(row.getCell(columnIndexes.teamClubId));
    const club = clubsById.get(clubId) || { iglesia: '', club: '', clubId };
    teams.push({
      rowNumber,
      iglesia: club.iglesia,
      club: club.club,
      clubId,
      equipoId,
    });
  });

  return teams;
}

function findColumns(headerRow, requiredColumns) {
  const indexes = findOptionalColumns(headerRow, requiredColumns);
  for (const [field, names] of Object.entries(requiredColumns)) {
    if (!indexes[field]) {
      throw new Error(`No se encontró la columna requerida: ${names.join(' o ')}.`);
    }
  }
  return indexes;
}

function findOptionalColumns(headerRow, columns) {
  const normalizedHeaders = new Map();
  headerRow.eachCell((cell, columnNumber) => {
    normalizedHeaders.set(normalizeHeader(cellText(cell)), columnNumber);
  });

  const indexes = {};
  for (const [field, names] of Object.entries(columns)) {
    const match = names
      .map(normalizeHeader)
      .map((name) => normalizedHeaders.get(name))
      .find(Boolean);

    if (match) {
      indexes[field] = match;
    }
  }
  return indexes;
}

function hasColumns(indexes, fields) {
  return fields.every((field) => Boolean(indexes[field]));
}

async function writeScheduleExcel(filePath, result) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Generador de Hojas de Ruta';
  workbook.created = new Date();

  writeRoutesSheet(workbook, result.schedule || []);
  writeValidationSheet(workbook, result.schedule || []);
  writeIssuesSheet(workbook, result.issues || []);

  await workbook.xlsx.writeFile(filePath);
}

function writeRoutesSheet(workbook, schedule) {
  const worksheet = workbook.addWorksheet('Rutas');
  const columns = [
    { header: 'Iglesia', key: 'iglesia', width: 24 },
    { header: 'Club', key: 'club', width: 24 },
    { header: 'ClubID', key: 'clubId', width: 14 },
    { header: 'IDEquipo', key: 'equipoId', width: 18 },
  ];

  for (const cityNumber of CITIES.keys()) {
    const round = cityNumber + 1;
    columns.push(
      { header: `R${round} Ciudad`, key: `r${round}Ciudad`, width: 16 },
      { header: `R${round} Color`, key: `r${round}Color`, width: 12 },
      { header: `R${round} Primero`, key: `r${round}Primero`, width: 14 },
      { header: `R${round} Después`, key: `r${round}Despues`, width: 14 },
      { header: `R${round} Compañeros primera misión`, key: `r${round}CompPrimera`, width: 34 },
      { header: `R${round} Compañeros segunda misión`, key: `r${round}CompSegunda`, width: 34 },
    );
  }

  worksheet.columns = columns;
  for (const route of schedule) {
    const row = {
      iglesia: route.team.iglesia,
      club: route.team.club,
      clubId: route.team.clubId,
      equipoId: formatEquipoId(route.team.equipoId),
    };

    for (const round of route.rounds) {
      row[`r${round.round}Ciudad`] = round.city;
      row[`r${round.round}Color`] = round.color;
      row[`r${round.round}Primero`] = round.firstMission;
      row[`r${round.round}Despues`] = round.secondMission;
      row[`r${round.round}CompPrimera`] = round.firstCompanions;
      row[`r${round.round}CompSegunda`] = round.secondCompanions;
    }
    worksheet.addRow(row);
  }
  formatHeader(worksheet);
}

function writeValidationSheet(workbook, schedule) {
  const worksheet = workbook.addWorksheet('Validación');
  worksheet.columns = [
    { header: 'Ronda', key: 'ronda', width: 10 },
    { header: 'Ciudad', key: 'ciudad', width: 16 },
    { header: 'Color', key: 'color', width: 12 },
    { header: 'Misión', key: 'mision', width: 12 },
    { header: 'Momento', key: 'momento', width: 12 },
    { header: 'Equipos', key: 'equipos', width: 10 },
  ];
  worksheet.addRows(buildValidationRows(schedule));
  formatHeader(worksheet);
}

function writeIssuesSheet(workbook, issues) {
  const worksheet = workbook.addWorksheet('Incidencias');
  worksheet.columns = [
    { header: 'Tipo', key: 'tipo', width: 16 },
    { header: 'Detalle', key: 'detalle', width: 120 },
  ];

  if (issues.length === 0) {
    worksheet.addRow({ tipo: 'OK', detalle: 'Sin incidencias.' });
  } else {
    for (const issue of issues) {
      worksheet.addRow({ tipo: 'Error', detalle: issue });
    }
  }
  formatHeader(worksheet);
}

function formatHeader(worksheet) {
  const header = worksheet.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: 'middle' };
  worksheet.views = [{ state: 'frozen', ySplit: 1 }];
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: worksheet.columnCount },
  };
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

function normalizeHeader(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

function formatEquipoId(equipoId) {
  return isSpecialTeam(equipoId) ? `${equipoId} [${SPECIAL_BADGE}]` : equipoId;
}

module.exports = {
  readTeamsFromExcel,
  writeScheduleExcel,
};
