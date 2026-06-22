const assert = require('assert');
const os = require('os');
const path = require('path');
const ExcelJS = require('exceljs');
const { readTeamsFromExcel } = require('../src/excel');

async function main() {
  const filePath = path.join(os.tmpdir(), `hojaderuta-layout-${Date.now()}.xlsx`);
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('NOMBRES_TIZONES');
  worksheet.addRow(['IGLESIA', 'CLUB', 'EQUIPOS', 'CLUBID', 'CLUBESID', 'EQUIPOSID', 'IDEQUIPO']);
  worksheet.addRow(['Iglesia A', 'Club A', 2, 'CL01', 'CL01', 'T001', 'CL01T001']);
  worksheet.addRow(['Iglesia B', 'Club B', 1, 'CL02', 'CL01', 'T002', 'CL01T002']);
  worksheet.addRow(['', '', '', '', 'CL02', 'T003', 'CL02T003']);
  await workbook.xlsx.writeFile(filePath);

  const teams = await readTeamsFromExcel(filePath);
  assert.equal(teams.length, 3);
  assert.deepEqual(teams.map((team) => team.clubId), ['CL01', 'CL01', 'CL02']);
  assert.deepEqual(teams.map((team) => team.club), ['Club A', 'Club A', 'Club B']);
  assert.deepEqual(teams.map((team) => team.iglesia), ['Iglesia A', 'Iglesia A', 'Iglesia B']);
  console.log('OK excel-layout.test.js');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
