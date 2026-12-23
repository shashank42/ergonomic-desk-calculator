#!/usr/bin/env node
import {
  calculateErgonomicHeights,
  feetInchesToCm,
  formatSpecTable,
} from './index.js';

function printHelp() {
  console.log(`ergo-height — Anthropometric Desk, Chair, Monitor & Kitchen Counter Calculator

Usage:
  ergo-height <height_cm> [options]
  ergo-height --ft <feet> --in <inches> [options]

Options:
  --ft <n>       Height feet component (imperial input)
  --in <n>       Height inches component (default: 0)
  --shoes <cm>   Footwear sole thickness in cm (default: 2, use 0 for barefoot)
  --unit <u >    Output unit: cm | in (default: cm, or in when --ft is passed)
  --json         Emit machine-readable JSON
  -h, --help     Show this help message

Examples:
  ergo-height 175
  ergo-height --ft 5 --in 9 --shoes 0
  ergo-height 182 --json

Interactive web version: https://upwiseposture.com/tools/ergonomic-height-calculator.html`);
}

function parseArgs(argv) {
  let heightCm = null;
  let ft = null;
  let inches = 0;
  let shoeCm = 2;
  let unit = null;
  let json = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      return { help: true };
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--ft') {
      ft = Number(argv[++i]);
    } else if (arg === '--in') {
      inches = Number(argv[++i]);
    } else if (arg === '--shoes') {
      shoeCm = Number(argv[++i]);
    } else if (arg === '--unit') {
      unit = argv[++i];
    } else if (!arg.startsWith('-') && heightCm === null) {
      heightCm = Number(arg);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (ft !== null) {
    heightCm = feetInchesToCm(ft, inches);
    if (!unit) unit = 'in';
  }
  if (!unit) unit = 'cm';
  if (unit !== 'cm' && unit !== 'in') {
    throw new Error(`Unsupported --unit "${unit}". Use "cm" or "in".`);
  }
  if (heightCm === null) {
    return { help: true };
  }

  return { help: false, heightCm, shoeCm, unit, json };
}

try {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  const specs = calculateErgonomicHeights({
    heightCm: opts.heightCm,
    shoeCm: opts.shoeCm,
  });
  if (opts.json) {
    console.log(JSON.stringify(specs, null, 2));
  } else {
    console.log(formatSpecTable(specs, opts.unit));
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
