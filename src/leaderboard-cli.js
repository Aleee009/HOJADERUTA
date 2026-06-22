#!/usr/bin/env node
const path = require('path');
const { writeLeaderboardHtmlFromExcel } = require('./leaderboard');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.input || !args.output) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const input = path.resolve(args.input);
  const output = path.resolve(args.output);
  await writeLeaderboardHtmlFromExcel(input, output);
  console.log(`HTML de responsables generado en ${output}`);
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

  parsed.input = parsed.input || positional[0];
  parsed.output = parsed.output || positional[1];
  return parsed;
}

function printHelp() {
  console.log(`
Uso:
  npm run leaders -- rutas.xlsx responsables.html
  node src/leaderboard-cli.js --input rutas.xlsx --output responsables.html
`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
