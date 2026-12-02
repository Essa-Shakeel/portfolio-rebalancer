// Rebalancing trades for a set of holdings. No DOM: unit-tested in Node.
const EPS = 1e-9;

/**
 * holdings: [{ ticker, units, price, target }] with target as a percent.
 * mode 'full': sell what is overweight, buy what is underweight, so each holding reaches its target.
 * mode 'cash': never sell. New cash fills the most underweight holdings first.
 * wholeUnits: trade whole units only. Sells round up so the proceeds cover the buys; buys round down.
 */
export function plan({ holdings = [], cash = 0, mode = 'full', wholeUnits = true } = {}) {
  const start = Math.max(0, Number(cash) || 0);
  const H = holdings.map((h) => ({
    ticker: String(h.ticker || '').trim() || 'Unnamed',
    units: Math.max(0, Number(h.units) || 0),
    price: Math.max(0, Number(h.price) || 0),
    target: Math.max(0, Number(h.target) || 0) / 100,
    trade: 0,
  }));
  for (const x of H) x.value = x.units * x.price;
  const total = H.reduce((t, x) => t + x.value, start); // trades never change the total
  const weight = (x) => (total > 0 ? x.value / total : 0);

  // Converts a dollar amount into units of one holding's price.
  const toUnits = (amt, price, up) => {
    if (price <= 0 || amt <= 0) return 0;
    const q = amt / price;
    return wholeUnits ? (up ? Math.ceil(q - EPS) : Math.floor(q + EPS)) : q;
  };

  for (const x of H) x.gap = x.target * total - x.value; // positive = underweight

  let left = start;
  if (mode === 'full') {
    for (const x of H) {
      if (x.gap >= 0) continue;
      const sell = Math.min(x.units, toUnits(-x.gap, x.price, true));
      x.trade -= sell;
      left += sell * x.price;
    }
  }

  const drift = (x) => x.target - weight(x);
  for (const x of [...H].sort((a, b) => drift(b) - drift(a))) {
    if (x.gap <= 0) continue;
    const buy = Math.min(toUnits(x.gap, x.price, false), toUnits(left, x.price, false));
    if (buy > 0) { x.trade += buy; left -= buy * x.price; }
  }

  const targetSum = H.reduce((t, x) => t + x.target, 0);
  return {
    rows: H.map((x) => ({
      ticker: x.ticker,
      units: x.units,
      price: x.price,
      value: x.value,
      weight: weight(x),
      target: x.target,
      drift: weight(x) - x.target,
      trade: x.trade,
      tradeValue: x.trade * x.price,
      postWeight: total > 0 ? ((x.units + x.trade) * x.price) / total : 0,
    })),
    total,
    leftover: Math.max(0, left),
    targetSum,
    warning: Math.abs(targetSum - 1) > 0.0005 ? `Targets add up to ${(targetSum * 100).toFixed(2)}%, not 100%.` : '',
  };
}
