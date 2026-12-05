#!/usr/bin/env node
'use strict';

const { listRoutes, quote, formatMoney } = require('../src/fares');
const pkg = require('../package.json');

const HELP = `osprey-fares ${pkg.version}
Fare calculator for Osprey Point Ferries (fictional).

Usage:
  osprey-fares routes
  osprey-fares quote --route OSP-GUL [--adults 2] [--children 1] [--seniors 1] [--infants 0]
                     [--vehicle none|bicycle|motorbike|car|van] [--peak]
  osprey-fares --version`;

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--peak') {
      opts.peak = true;
    } else if (arg.startsWith('--')) {
      opts[arg.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

function toCount(value, fallback) {
  return value === undefined ? fallback : Number(value);
}

function main(argv) {
  const [command, ...rest] = argv;

  if (command === '--version') {
    console.log(pkg.version);
    return 0;
  }
  if (command === 'routes') {
    for (const r of listRoutes()) {
      console.log(`${r.code}  ${r.from} -> ${r.to}  ${r.minutes} min  ${formatMoney(r.adultFare)}`);
    }
    return 0;
  }
  if (command === 'quote') {
    const o = parseArgs(rest);
    const q = quote({
      route: o.route,
      adults: toCount(o.adults, 1),
      children: toCount(o.children, 0),
      seniors: toCount(o.seniors, 0),
      infants: toCount(o.infants, 0),
      vehicle: o.vehicle || 'none',
      peak: Boolean(o.peak),
    });
    console.log(`${q.route}  ${q.from} -> ${q.to}${q.peak ? '  (peak)' : ''}`);
    console.log(`Passengers: ${formatMoney(q.passengers)}`);
    console.log(`Vehicle:    ${formatMoney(q.vehicleFee)}`);
    console.log(`Total:      ${formatMoney(q.total)}`);
    return 0;
  }
  console.log(HELP);
  return command ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
}
