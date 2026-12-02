import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const row = (r, ticker) => r.rows.find((x) => x.ticker === ticker);

// Values: A 150 x 20 = 3000 (60%), B 50 x 40 = 2000 (40%). Total 5000, targets 2500 each.
// Full mode, fractional units: sell 25 of A (500), buy 12.5 of B (500).
const pair = [
  { ticker: 'A', units: 150, price: 20, target: 50 },
  { ticker: 'B', units: 50, price: 40, target: 50 },
];

test('full rebalance in fractional units: sell 25 A and buy 12.5 B', () => {
  const r = plan({ holdings: pair, cash: 0, mode: 'full', wholeUnits: false });
  near(row(r, 'A').trade, -25);
  near(row(r, 'B').trade, 12.5);
  near(r.leftover, 0);
});

// Whole units: sell 25 A (500 cash). Buy floor(500 / 40) = 12 B (480). Leftover 20.
// Post: A 125 x 20 = 2500, B 62 x 40 = 2480.
test('full rebalance in whole units: sell 25 A, buy 12 B, keep 20 cash', () => {
  const r = plan({ holdings: pair, cash: 0, mode: 'full', wholeUnits: true });
  assert.equal(row(r, 'A').trade, -25);
  assert.equal(row(r, 'B').trade, 12);
  near(r.leftover, 20);
  near(row(r, 'A').postWeight * r.total, 2500);
  near(row(r, 'B').postWeight * r.total, 2480);
});

test('full rebalance lands every holding within one unit of its target', () => {
  const r = plan({
    holdings: [
      { ticker: 'XEQT', units: 180, price: 38.42, target: 60 },
      { ticker: 'ZAG', units: 210, price: 14.61, target: 30 },
      { ticker: 'VFV', units: 12, price: 148.37, target: 10 },
    ],
    cash: 1000,
    mode: 'full',
  });
  for (const x of r.rows) {
    const wanted = x.target * r.total;
    assert.ok(Math.abs(x.postWeight * r.total - wanted) <= x.price + 1e-6, `${x.ticker} off by more than one unit`);
  }
});

// Values: A 100 x 30 = 3000 (target 40%), B 50 x 40 = 2000 (target 60%), cash 1000. Total 6000.
// Targets 2400 and 3600. B is underweight by 1600; cash buys 1000 / 40 = 25 B. A is never sold.
test('cash-only mode buys the underweight holding and never sells', () => {
  const r = plan({
    holdings: [
      { ticker: 'A', units: 100, price: 30, target: 40 },
      { ticker: 'B', units: 50, price: 40, target: 60 },
    ],
    cash: 1000,
    mode: 'cash',
  });
  assert.equal(row(r, 'A').trade, 0);
  assert.equal(row(r, 'B').trade, 25);
  near(r.leftover, 0);
});

test('cash-only mode never outputs a negative trade, even when holdings are overweight', () => {
  const r = plan({ holdings: pair, cash: 700, mode: 'cash' });
  for (const x of r.rows) assert.ok(x.trade >= 0, `${x.ticker} trade ${x.trade} is negative`);
});

test('targets that do not add to 100 raise a warning', () => {
  const r = plan({ holdings: [{ ticker: 'X', units: 10, price: 20, target: 50 }, { ticker: 'Y', units: 10, price: 20, target: 40 }] });
  assert.match(r.warning, /not 100/);
});

test('a holding with zero price gives no NaN and no trade', () => {
  const r = plan({ holdings: [{ ticker: 'X', units: 10, price: 0, target: 50 }, { ticker: 'Y', units: 10, price: 20, target: 50 }], cash: 0 });
  assert.equal(row(r, 'X').trade, 0);
  for (const x of r.rows) assert.ok(Number.isFinite(x.postWeight));
});
