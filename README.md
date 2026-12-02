# Basis · Token Launch Radar

[![make.fun token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/c/token-radar-01)
[![Live rank](https://make.fun/badge/token-radar-01/25xr7yrs2y-oss/defi-launch-radar/rank.svg)](https://make.fun/c/token-radar-01)
[![Live reward](https://make.fun/badge/token-radar-01/25xr7yrs2y-oss/defi-launch-radar/reward.svg)](https://make.fun/c/token-radar-01)

Basis ranks DeFi launch scenarios on the sealed DefiLlama snapshot. It covers all 40 watchlist protocols plus 73 outside the watchlist. The offline terminal includes sortable estimates, chain and sector filters, a recorded-token universe, a valuation drawer, comparable protocols, and four-step farm playbooks with budget, prerequisites, and exit checks.

## Run offline

Use Node 22.18 or later. The entry uses the Node standard library and reads only the sealed snapshot and files shipped with the entry.

```sh
node main.ts --input /path/to/kit/input/snapshot.json --output ./out --dashboard-only
```

Open `out/dashboard/index.html` directly in a browser. Keep `out/data.js` next to the `dashboard` directory. `out/board.json` carries the same ranked data, evidence, and playbooks shown in the terminal.

Omit `--dashboard-only` after capturing the three dashboard views. The full run also copies `screenshots/` and writes `dossier.json` using the vendored `buildDossier`. The grading defaults are `/input/snapshot.json` and `/output`.

## What the scores mean

The board's expected value is **conditional circulating-cap proxy × token-record incidence**. It represents a relative scenario ranking. The drawer also converts conditional cap into an illustrative launch FDV at a chosen circulation fraction. The fraction is a user assumption. DefiLlama recording no token is a data status, and several mandatory rows describe existing-token ecosystems or infrastructure.

| Independently held-out metric | Basis | Fold-only baseline | Observations |
| --- | ---: | ---: | ---: |
| Conditional log-multiple MAE ↓ | 1.4976 | 1.6818 | 94 |
| Token-record Brier loss ↓ | 0.1857 | 0.2477 | 430 |
| Token-record ROC AUC ↑ | 0.7895 | — | 430 |

- **Valuation.** The target is log of observed circulating market cap divided by TVL. Training uses 94 priced observations with a CoinGecko identifier and positive market cap. Where a same-ticker, same-category sibling carries the TVL exposure, the row's evidence records that exposure slug. Robust ridge fitting selects TVL scale on this snapshot. The simpler fit is retained when richer alternatives fall within one standard error in inner validation. Held-out median error is 3.38×. The nominal 80% residual band covered 80.9% of held-out observations.
- **Token signal.** The target is whether the snapshot records a token. The regularized logistic model evaluates size, weekly TVL velocity, time since listing, sector and network variables. The chain-depth input uses the count of tracked families in the training split. Each retained signal has a paired feature-removal check. Central-range clipping and median imputation use training rows only.
- **Validation.** Five outer folds hold out entire groups inferred from slug ancestry, CoinGecko identifiers and tickers. Three inner folds select structure and regularization. The market-cap baseline is the training-fold median log multiple. The token-record baseline is training-fold prevalence. The terminal plots held-out errors, calibration quintiles, and separate recent-listing holdouts.
- **Scope.** One snapshot provides cross-sectional labels with selection bias toward protocols above the TVL floor. Historical issuance dates and launches, circulating fractions, fees, revenue, audits, funding and points are absent from the sealed schema. Launch-date forecasting, predictive airdrop odds and measured launch FDV would require additional observations. Comp multiples are descriptive references. Fold ranges measure model sensitivity.
- **Farm routes.** Playbooks name a venue and product, give a test size or a zero-capital review, and specify when to review and how to exit. Restricted, infrastructure and ambiguous products use eligibility checks or research-only routes. Test budgets exclude variable gas and venue fees unless noted. Eligibility and terms are checked in the named venue before signing.

The generated dashboard runs from local assets. The live badges above are README images served by make.fun.
