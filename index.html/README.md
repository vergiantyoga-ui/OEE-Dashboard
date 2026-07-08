# FRO OEE Dashboard — Front-End Application

A production-ready, static front-end build of the **FRO OEE Dashboard** described in the
`PRD_FRO_OEE_Dashboard` document (Paragon / Supply Chain, entity FRO ↔ AUK integration).

Built with **HTML, CSS, and vanilla JavaScript only** — no build step, no framework, no backend.
Every screen runs entirely on mock data defined in `js/data.js`.

## How to run

Just open `index.html` in a browser, or serve the folder statically:

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

No installation or build step is required.

## Pages (mapped to PRD feature codes)

| File | PRD Feature | Description |
|---|---|---|
| `dashboard.html` | A2.1–A2.7 | KPI OEE Dashboard: process order performance, run rate bullet charts, IDW counting, QA inspection alert, shift performance, OEE donut with machine-level expand |
| `timeline.html` | A3 | OEE Calculation & Input Reason: hour-by-hour stacked production timeline, hover tooltip, downtime/minor-stop/speed-loss/reject classification modals, Uncommented/Planned overview |
| `reject.html` | A4 | Reject Dashboard (7-segments): KPI cards + hourly trend charts per reject reason |
| `asset-management.html` | A1.D | Master Data Run Rate Mesin — asset hierarchy tree, configuration panel, **view-only when role = Leader** |
| `fg-runrate.html` | A1.E | Historical Master Data Run Rate FG — filterable data table |
| `issue-management.html` | A6 | Master Data Issue Management — issue hierarchy, Configure Issue / Add Child Issue modals |
| `shift-management.html` | A7 | Shift Management — shift categories, register/edit category, add/edit/delete shift |

The Header Dashboard (A5 — line info, running/split-line status, AMR/manual movement/finish
work order buttons) is shared across the production-floor pages via `buildTopbar()` in `js/common.js`.

## Role-based navigation

Use the **"Viewing as"** selector in the sidebar to switch between **Operator**, **Leader**, and
**Section Head Production**. Navigation items lock/unlock per the PRD's access rules:

- **Operator / Leader / Section Head** — KPI OEE Dashboard, OEE Timeline, Reject Dashboard
- **Leader / Section Head** — Asset Run Rate (Leader = view-only), FG Run Rate History
- **Section Head only** — Issue Management, Shift Management (SSO-gated in the PRD)

This is a front-end-only simulation of access control (no real authentication).

## Project structure

```
/
├── index.html                 → redirects to dashboard.html
├── dashboard.html
├── timeline.html
├── reject.html
├── asset-management.html
├── fg-runrate.html
├── issue-management.html
├── shift-management.html
├── css/
│   └── styles.css             → design tokens + all shared components
└── js/
    ├── data.js                → all mock data (single source of truth)
    ├── common.js               → shell/sidebar/topbar rendering, modal + toast helpers
    ├── charts.js               → reusable bullet-chart renderer
    ├── dashboard.js
    ├── timeline.js
    ├── reject.js
    ├── asset.js
    ├── fgrunrate.js
    ├── issue.js
    └── shift.js
```

## Notes for backend integration (out of scope here)

- All numbers, lists, and hierarchies in `js/data.js` are illustrative sample data mirroring the
  examples in the PRD (e.g. Output OEE, Run Rate, OEE calc breakdown, reject list).
  Replace the `MOCK` object with live API responses to wire this up to FRO/SAP.
- Interactive actions (Save, Sync, Submit Inspection, Delete Count, etc.) currently just show a
  toast notification and update in-memory state — hook these into real endpoints as needed.
- Color coding follows the PRD's rules: green = on target, yellow = minor stop/over-target,
  red = down/under-target/breakdown.
