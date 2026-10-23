<p align="center">
  <img src="docs/images/logo.svg#gh-light-mode-only" alt="StrategySphere" width="420">
  <img src="docs/images/logo-dark.svg#gh-dark-mode-only" alt="StrategySphere" width="420">
</p>

<p align="center">
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/PRD.md">PRD</a> ·
  <a href="docs/TRD.md">TRD</a> ·
  <a href="docs/methodology.md">Methodology</a> ·
  <a href="docs/validation_results.md">Validation</a> ·
  <a href="docs/DESIGN.md">Design</a> ·
  <a href="docs/running.md">Running it</a>
</p>

<p align="center">
  <a href="https://github.com/IshaanS0112/StrategySphere-AI/actions/workflows/ci.yml"><img src="https://github.com/IshaanS0112/StrategySphere-AI/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="backend/tests"><img src="https://img.shields.io/badge/tests-545_passing-brightgreen.svg" alt="545 tests"></a>
  <a href="backend/requirements.txt"><img src="https://img.shields.io/badge/python-3.10--3.12-blue.svg" alt="Python 3.10-3.12"></a>
  <a href="backend/app/main.py"><img src="https://img.shields.io/badge/API-v3.1.0-informational.svg" alt="API v3.1.0"></a>
  <a href="docs/validation_results.md"><img src="https://img.shields.io/badge/backtest-negative_and_published-orange.svg" alt="Backtest negative"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT"></a>
</p>

**Strategy frameworks that are computed, not asserted.** A scored SWOT engine
benchmarked against sector medians built from SEC EDGAR filings, a GE-McKinsey
matrix, Porter's Five Forces, sensitivity analysis, Monte-Carlo uncertainty, and
portfolio capital allocation. Deterministic engines produce every figure. The
language model narrates a context frozen before it is called, and any factor it
cites that is not in that context is discarded and counted.

It has also been backtested against real outcomes. [**The result is negative, and
it is published anyway.**](docs/validation_results.md)

---

## How it works

```mermaid
flowchart LR
    IN["Company financials<br/>+ competitor set"]
    SEC["SEC EDGAR XBRL<br/>sector medians, n ≥ 20"]
    FW["data/framework.json<br/>43 parameters, digested"]

    IN --> SWOT["SWOT engine<br/>metric vs benchmark<br/>scored 1 to 5"]
    SEC --> SWOT
    FW -.-> SWOT
    IN --> MKT["Market structure<br/>HHI → competitive intensity"]

    SWOT --> AX["GE-McKinsey matrix<br/>attractiveness × strength"]
    MKT --> AX
    FW -.-> AX
    AX --> Q{"Quadrant<br/>2.5 / 3.5 thresholds"}

    Q --> SENS["Sensitivity<br/>exact flip distance"]
    Q --> UNC["Monte Carlo<br/>10,000 seeded draws"]
    Q --> PORT["Portfolio allocation<br/>one budget, N units"]

    Q --> CTX["Frozen JSON context<br/>digest stamped"]
    SENS --> CTX
    UNC --> CTX
    CTX --> LLM["LLM narration<br/>JSON-only contract"]
    LLM --> OUT["Executive report"]
    CTX -.->|"no API key configured"| OUT

    style LLM stroke-dasharray: 5 5
    style FW stroke-dasharray: 3 3
```

Solid arrows are arithmetic you can recompute. Dotted arrows into the matrix are
the parameters in force, which every stored result stamps with a digest. The
dashed node is the only place a model speaks, and removing it degrades output to
a deterministic template rather than breaking it.

![The GE-McKinsey stage: verdict, axis inputs, and the market structure behind them](docs/images/matrix.jpg)

---

## What it computes

| Stage | Input | Output | Who decides |
|---|---|---|---|
| SWOT | Financials + peer set | 1–5 impact factors, each with its evidence | Benchmark arithmetic |
| Market structure | Competitor revenue shares | HHI on DOJ/FTC 2023 bands → rivalry | Derived, never typed in |
| Matrix | Both axes | Quadrant, `borderline` within 0.15 of a boundary | Documented thresholds |
| Pricing | Cost base, rivals, feature gap | Range floored at cost, with realised margin | Cost-plus blend |
| Five Forces | HHI, margin, cost share | Composite, and how many forces were scored | Computed or analyst, tagged |
| Sensitivity | The matrix inputs | Minimum change that flips the quadrant | Solved, not searched |
| Uncertainty | `{low, mode, high}` estimates | Quadrant probabilities, 90% CI, entropy | PERT, seeded |
| Portfolio | N scored units, one budget | Allocation under floors, unfunded named | Project-defined rule, labelled |
| Report | The frozen context | Narrative JSON, uncited factors dropped | The model, on a leash |

A metric inside the neutral band produces nothing. Four empty quadrants is a
valid output. `market_share_pct` is declared **not derivable** from XBRL rather
than estimated.

Every framework parameter lives in [`data/framework.json`](data/framework.json),
validated as a set, and its digest is stamped into every stored result. A verdict
records the parameterisation that produced it. Every stage also has an
**Inspect** button that opens the stored basis: the benchmark and its provenance,
the thresholds, and a per-metric trace you can check by hand.

![The basis inspector: the benchmark, its provenance, the thresholds, and a per-metric trace](docs/images/inspector.jpg)

---

## Quick start

```bash
git clone https://github.com/IshaanS0112/StrategySphere-AI.git
cd StrategySphere-AI && docker compose up --build
python backend/scripts/load_case_study.py data/case_studies/premium_saas.json --run-all
```

Dashboard on `:5173`, API docs on `:8000/docs`. No API key is needed: the report
falls back to a deterministic template and says so. Running without Docker,
rebuilding the benchmark table from EDGAR, and verifying an install are in
[docs/running.md](docs/running.md).

<p align="center">
  <img src="docs/images/swot.jpg" alt="Scored SWOT grid, with the provenance of every factor and the pipeline jump list" width="49%">
  <img src="docs/images/dashboard.jpg" alt="Dashboard showing benchmark provenance" width="49%">
</p>

---

## Does the framework predict anything?

No. Across **2,979 company-years** in two three-year windows assembled from XBRL
filings, the quadrant does not predict subsequent revenue growth, never beats a
revenue-growth-only baseline, and on CY2020 is significantly *inverted*
(`HARVEST_DIVEST` grew 16.7%/yr against `SELECTIVE_INVEST`'s 10.4%, p = 0.0005,
driven by pandemic-trough mean reversion).

The panels, the scripts, the look-ahead bias, and three structural findings about
the construction are in [docs/validation_results.md](docs/validation_results.md).
What that licenses: this repository's output is a structured summary of stated
position, not a forecast.

---

## Layout

```
backend/app/services/         the engines: pure functions, no database, no network
backend/app/services/edgar/   the only package that makes outbound calls
backend/app/framework.py      validates the parameter set and computes its digest
backend/app/routers/          HTTP only, thin over the services
backend/app/db/               session · the read layer · cursor pagination
backend/alembic/              0001 V1 · 0002 V2 · 0003 V3 · 0004 V3.1
backend/scripts/              load a case · build benchmarks · run the backtest
backend/tests/                545 tests, no database or network needed
frontend/src/components/      one component per stage, plus the shell and palette
data/framework.json           the 43 parameters that can change a figure
data/case_studies/            three illustrative composites, not real companies
data/benchmarks/              the shipped CY2024 table built from SEC filings
data/validation/              two real EDGAR panels and the published backtest
docs/                         PRD · TRD · design · methodology · validation · running
```

Read `swot_engine.py` → `attractiveness_matrix.py` → `analysis_pipeline.py`. That
is the spine.

---

## Docs

| | |
|---|---|
| [PRD.md](docs/PRD.md) | Product requirements as built: flows, features, non-goals, and what this may not claim |
| [TRD.md](docs/TRD.md) | Architecture, the 13-table schema, the 46-route API map, security posture, risks |
| [DESIGN.md](docs/DESIGN.md) | The Paper theme: tokens, the one-accent budget, and how to check the UI |
| [architecture.md](docs/architecture.md) | What is real vs simulated, every bug the live data found |
| [methodology.md](docs/methodology.md) | Computed vs narrated, measured results, scope, the full API table |
| [validation_results.md](docs/validation_results.md) | The backtest in full, including what is wrong with it |
| [running.md](docs/running.md) | Docker, bare metal, rebuilding benchmarks, verifying an install |

## Licence

MIT — see [LICENSE](LICENSE).
