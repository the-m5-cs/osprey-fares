'use strict';

const table = require('../data/routes.json');

function findRoute(code) {
  const route = table.routes.find((r) => r.code === String(code).toUpperCase());
  if (!route) {
    throw new Error(`Unknown route: ${code}`);
  }
  return route;
}

function listRoutes() {
  return table.routes.map((r) => ({ ...r }));
}

function quote({ route, adults = 1, children = 0, seniors = 0,  infants = 0, vehicle = 'none', peak = false }) {
  const r = findRoute(route);
  const counts = { adult: adults, child: children, senior: seniors, infant: infants };

  for (const [type, n] of Object.entries(counts)) {
    if (!Number.isInteger(n) || n < 0) {
      throw new Error(`${type} count must be a whole number of 0 or more`);
    }
  }
  if (adults + children + seniors + infants === 0) {
    throw new Error('A quote needs at least one passenger');
  }
  if (!(vehicle in table.vehicleSurcharges)) {
    throw new Error(`Unknown vehicle type: ${vehicle}`);
  }

  let passengers = 0;
  for (const [type, n] of Object.entries(counts)) {
    passengers += n * r.adultFare * table.passengerRates[type];
  }
  const vehicleFee = table.vehicleSurcharges[vehicle];
  const multiplier = peak ? table.peakMultiplier : 1;
  const total = roundCents((passengers + vehicleFee) * multiplier);

  return {
    route: r.code,
    from: r.from,
    to: r.to,
    passengers: roundCents(passengers),
    vehicleFee,
    peak,
    total,
  };
}

function roundCents(amount) {
  return Math.round(amount * 100) / 100;
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

module.exports = { findRoute, listRoutes, quote, formatMoney };
