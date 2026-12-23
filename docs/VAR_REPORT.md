# Visualization Audit Review — Estate IQ
PoC 79 — Real Estate Cashflow Model | Real Rails Batch 7
Developer: Parthiv Rajesh (@pachuu911)
Review date: 2026-12-24

## Review status
Preliminary review: CHANGES REQUIRED (final local verification and protocol conformance questions outstanding). This is AI-assisted review evidence, not reviewer approval. The targeted map and formatting improvements are included in this milestone and passed the separate test environment. Update the overall result only after confirming the updated local UI and resolving the outstanding items.

## Context
Capital Formation. Rent, occupancy, debt, distributable cash. Required property dashboard, NOI bridge, debt service, scenario toggles, distribution table, source context, intelligence panels, filters, tooltips and downloadable sample data. Primary inputs: Zillow metro ZORI rental series and FRED MORTGAGE30US national weekly rate averaged monthly. Fictional property assumptions are separate from market observations. Reviewed the 02 frontend package, prior repository context, user's six dashboard screenshots and updated polish source.

| Audit point | Result | Evidence / action |
|---|---|---|
| Visual archetype | Pass | Temporal market history and financial waterfall with secondary geographic selector. |
| Palette | Pass | #030712 background, #0B1117 surface, #38BDF8 cyan, #818CF8 secondary accent. |
| Layout | Pass | CSS 70/30 desktop split; responsive alternative beneath 1000px. |
| Property exploration | Pass | Three selected property cards with image and baseline assumptions; image explicitly illustrative. |
| Financial hierarchy | Pass | Effective rent, NOI and distributable cash highlight key figures; waterfall, comparison, table and funding insights clarify costs, debt and reserve. |
| User controls | Pass | Property selection, Base/Upside/Stress, sliders, period controls, history tabs, date range and sample CSV. |
| Data mapping | Pass (observed) | Austin screenshots show historical snapshot 2015-01 to 2026-11 and November rent $1,567.34, national rate rounded to 7.2%. Actual synthetic property selections remain clearly labeled. Test environment verified labeled fallback. |
| Map visual quality | Improve — patch tested | User screenshot had Leaflet's default gray canvas and small state map. New CSS overrides default canvas; fractional zoom fits contiguous US boundaries more closely. Confirm locally. |
| Rental chart axes | Improve — patch tested | Rounded $1.6k labels repeated. Rental axis now uses dollar values; negative currency chart labels and exact monetary cents improved. Confirm locally. |
| Insight wording | Improve — patch tested | Occupancy margin now uses percentage points, removing the redundant percent sign. |
| Responsiveness | Pass in test environment | 390px viewport no horizontal overflow; verify local responsive screenshot. |
| Keyboard and accessibility | Improve | Focus outlines, semantic buttons and input labels exist. Manual keyboard check and contrast review remain. |
| Metadata | Pass | Estate IQ title, PoC 79, Batch 7, developer name and GitHub username visible. |
| Protocol stack | Improve / confirm | Next.js App Router, TypeScript, installed Tailwind, Recharts, Leaflet, FastAPI and Pandas. Current controls use custom React and CSS; shadcn/ui component compliance remains to be confirmed with program requirements. |
| Domain coverage | Improve / confirm | Monthly aggregate occupancy model does not include individual synthetic lease rolls. Confirm whether lease-level evidence is needed for this PoC. |

## Exact correction files
The accompanying ZIP includes full replacement files (not partial snippets) at frontend/app/globals.css, frontend/app/market-map.tsx, frontend/app/page.tsx, and frontend/app/model.ts. No backend changes. All compile and production-build checks passed in the separate test environment. Browser smoke checked dashboard switches, calculations, fallback warning, map paths and background, CSV, month filter, mobile width and absence of console errors. It used the documented synthetic fallback rather than local Zillow/FRED downloads.

## Local closure
- [ ] Apply patch; confirm enlarged dark map, distinct rental chart dollar ticks, currency formatting.
- [ ] Confirm keyboard navigation and responsive layout.
- [ ] Review current source and exact PoC requirement against remaining implementation questions.
- [ ] Generate fresh Repomix and record final screenshot and audit result.
