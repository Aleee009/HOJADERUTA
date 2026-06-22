#!/usr/bin/env node
const path = require('path');
const { readTeamsFromExcel, writeScheduleExcel } = require('./excel');
const { generateSchedule } = require('./generator');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input || !args.output) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const input = path.resolve(args.input);
  const output = path.resolve(args.output);
  const maxAttempts = args.attempts ? Number(args.attempts) : 500;
  const seed = args.seed ? Number(args.seed) : undefined;

  console.log(`Leyendo equipos desde ${input}`);
  const teams = await readTeamsFromExcel(input);
  console.log(`Equipos leídos: ${teams.length}`);

  const result = generateSchedule(teams, { maxAttempts, seed });
  await writeScheduleExcel(output, result);

  if (!result.ok) {
    console.error(`No se pudo generar una solución. Se escribió el informe en ${output}`);
    for (const issue of result.issues) {
      console.error(`- ${issue}`);
    }
    process.exit(2);
  }

  console.log(`Ruta generada en ${output}`);
  console.log(`Semilla: ${result.seed}. Intentos: ${result.attempts}.`);
}

function parseArgs(args) {
  const parsed = {};
  const positional = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--help' || arg === '-h') {
      parsed.help = true;
    } else if (arg.startsWith('--')) {
      parsed[arg.slice(2)] = args[index + 1];
      index += 1;
    } else {
      positional.push(arg);
    }
  }

  if (!parsed.input && positional[0]) {
    parsed.input = positional[0];
  }
  if (!parsed.output && positional[1]) {
    parsed.output = positional[1];
  }

  return parsed;
}

function printHelp() {
  console.log(`
Uso:
  npm start -- --input equipos.xlsx --output rutas.xlsx
  npm start -- equipos.xlsx rutas.xlsx

Opciones:
  --input       Excel de entrada con Iglesia, Club, ClubID e IDEquipo.
  --output      Excel de salida.
  --attempts    Número máximo de reintentos del solver. Por defecto: 500.
  --seed        Semilla opcional para reproducir una solución.
`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
