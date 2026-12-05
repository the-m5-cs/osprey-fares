'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { findRoute, listRoutes, quote, formatMoney } = require('../src/fares');

test('lists all twelve routes', () => {
  assert.equal(listRoutes().length, 12);
});

test('finds a route regardless of letter case', () => {
  assert.equal(findRoute('osp-gul').to, 'Gull Harbor');
});

test('rejects an unknown route', () => {
  assert.throws(() => findRoute('XXX-YYY'), /Unknown route/);
});

test('one adult pays the base fare', () => {
  assert.equal(quote({ route: 'CRN-HRN' }).total, 5.3);
});

test('children pay half and infants travel free', () => {
  const q = quote({ route: 'OSP-CRN', adults: 2, children: 2, infants: 1 });
  assert.equal(q.passengers, 35.25);
});

test('seniors pay 70 percent of the adult fare', () => {
  const q = quote({route: 'OSP-CRN', adults: 0, seniors: 2});
  assert.equal(q.total, 16.45);
});

test('adds the vehicle surcharge', () => {
  const q = quote({ route: 'OSP-GUL', vehicle: 'car' });
  assert.equal(q.vehicleFee, 28);
  assert.equal(q.total, 36.4);
});

test('rejects an unknown vehicle type', () => {
  assert.throws(() => quote({ route: 'OSP-GUL', vehicle: 'tractor' }), /Unknown vehicle/);
});

test('rejects a quote with no passengers', () => {
  assert.throws(() => quote({ route: 'OSP-GUL', adults: 0 }), /at least one passenger/);
});

test('rejects negative or fractional passenger counts', () => {
  assert.throws(() => quote({ route: 'OSP-GUL', adults: -1 }), /whole number/);
  assert.throws(() => quote({ route: 'OSP-GUL', adults: 1.5 }), /whole number/);
});

test('rounds totals to whole cents', () => {
  const q = quote({route:'WLK-PEL', children:1, peak:true});
  assert.equal(q.total, 24.03);
});

test('shows money with two decimal places', () => {
  assert.equal(formatMoney(58.8), '$58.80');
});