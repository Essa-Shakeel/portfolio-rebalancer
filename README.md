# Portfolio Rebalancer

Exact buy and sell orders to hit your target allocation, or a no-sell plan using new cash only.

**Live demo: [essa-shakeel.github.io/portfolio-rebalancer/](https://essa-shakeel.github.io/portfolio-rebalancer/)**

[![Portfolio Rebalancer screenshot](assets/preview.png)](https://essa-shakeel.github.io/portfolio-rebalancer/)

[![tests](https://github.com/Essa-Shakeel/portfolio-rebalancer/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/portfolio-rebalancer/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #34 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Full rebalance mode sells overweight holdings and buys underweight ones to hit your targets
- New cash only mode never sells and fills the most underweight holding first
- Whole-unit trades that land each holding within one unit of its target
- Shows weights now and after trades, drift, and cash left over
- Warns when target percentages do not add up to 100

## How it works

Total value is holdings plus new cash. A holding's target value is `target % x total`, and the trade is the gap to that value. Full mode sells first, then buys with the proceeds. Whole-unit sells round up and buys round down, so every trade is affordable and lands within one unit.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/portfolio-rebalancer.git
cd portfolio-rebalancer
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
