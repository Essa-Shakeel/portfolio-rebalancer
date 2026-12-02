// UI wiring for Portfolio Rebalancer.
import { $, readForm, money, pct, num, table, kpis, rowEditor, onInput, ready } from './ui.js';
import { barChart } from './chart.js';
import { plan } from './calc.js';

const editor = rowEditor($('#holdings'), {
  columns: [
    { key: 'ticker', label: 'Ticker', type: 'text', placeholder: 'XEQT' },
    { key: 'units', label: 'Units', type: 'number', min: 0, step: 'any' },
    { key: 'price', label: 'Price ($)', type: 'number', min: 0, step: 'any' },
    { key: 'target', label: 'Target (%)', type: 'number', min: 0, step: 'any' },
  ],
  rows: [
    { ticker: 'XEQT', units: 180, price: 38.42, target: 60 },
    { ticker: 'ZAG', units: 210, price: 14.61, target: 30 },
    { ticker: 'VFV', units: 12, price: 148.37, target: 10 },
  ],
  blank: { ticker: '', units: 0, price: 0, target: 0 },
  addLabel: '+ Add holding',
  onChange: () => render(),
});

function render() {
  const f = readForm($('#inputs'));
  const r = plan({ holdings: editor.get(), cash: f.cash, mode: f.mode, wholeUnits: f.wholeUnits });

  const buys = r.rows.reduce((t, x) => t + Math.max(0, x.tradeValue), 0);
  const sells = r.rows.reduce((t, x) => t + Math.max(0, -x.tradeValue), 0);
  const before = Math.max(0, ...r.rows.map((x) => Math.abs(x.drift)));
  const after = Math.max(0, ...r.rows.map((x) => Math.abs(x.postWeight - x.target)));

  kpis($('#kpis'), [
    { label: 'Portfolio value', value: money(r.total, 0), tone: 'main' },
    { label: 'Largest drift now', value: pct(before, 1) },
    { label: 'Largest drift after trades', value: pct(after, 1), tone: after < before ? 'good' : '' },
    { label: 'Cash left over', value: money(r.leftover, 2) },
  ]);

  $('#verdict').textContent = [
    r.warning,
    r.rows.length ? `Buy ${money(buys, 0)} and sell ${money(sells, 0)}. ${money(r.leftover, 2)} stays in cash.` : 'Add a holding to see trades.',
  ].filter(Boolean).join(' ');

  table($('#trades'), ['Ticker', 'Action', 'Units', 'Trade value', 'Weight now', 'Target', 'Weight after'],
    r.rows.map((x) => [
      x.ticker,
      x.trade > 0 ? 'Buy' : x.trade < 0 ? 'Sell' : 'Hold',
      num(x.trade, f.wholeUnits ? 0 : 2),
      money(x.tradeValue, 2),
      pct(x.weight, 1),
      pct(x.target, 1),
      pct(x.postWeight, 1),
    ]),
    { num: [2, 3, 4, 5, 6] });

  barChart($('#chart'), {
    labels: r.rows.map((x) => x.ticker),
    series: [
      { name: 'Now', data: r.rows.map((x) => x.weight) },
      { name: 'Target', data: r.rows.map((x) => x.target) },
    ],
    y: (v) => pct(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
