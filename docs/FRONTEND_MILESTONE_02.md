# Estate IQ — frontend milestone 02

PoC 79 / Real Rails Batch 7 / Parthiv Rajesh

## Changes
- Updated the existing Next.js application, retaining the four FastAPI routes and original financial calculations.
- Restored the protocol's #030712 canvas, #0B1117 surfaces, #38BDF8 cyan, #818CF8 indigo, bundled Geist font, and 70%/30% desktop layout. Responsive smaller screens use a single stage with a separate intelligence section.
- Added locally bundled AI-generated illustrations of fictional residential architecture; no actual listing or property address is asserted.
- Added Leaflet market map with bundled contiguous US state boundaries, city-center markers and alternative city buttons. No external tiles or credentials required.
- Added a real waterfall of scheduled rent to net cash, financial comparison, cash distribution statement, baseline/upside/stress scenarios, reserve-inclusive break-even and DSCR, monthly/annualized display, historical month selection and downloadable simulated CSV.
- Market provenance, coverage dates and synthetic fallback warnings are visible.
- Added loading, retry and API error states; stale pending scenarios cannot be exported.

## Setup
From the existing repository root, extract the ZIP. It contains frontend/app changes, frontend/public/estate assets and this document. No backend files are replaced.
From frontend, run:
```powershell
npm.cmd install leaflet@1.9.4
npm.cmd install --save-dev @types/leaflet@^1.9
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd run dev
```
Keep FastAPI on port 8000, use localhost:3000 in the browser. Override NEXT_PUBLIC_API_URL if required and update backend CORS for any other frontend origin.

## Validation and limitations
Production build and TypeScript check passed in a separate Linux project using Next 16.5.3, React 19.3.1, Recharts 3.11.3 and the supplied Next config (cache components, partial prefetching and Tailwind loader). Browser smoke checks used the original backend with the supplied synthetic fallback data. Verified the Austin baseline ($3,400 distributable), stress shortfall, reset, annualized value, CSV download, offline map, Denver and Miami selection, mortgage chart, historical month selection, mobile overflow, and no browser console or JavaScript exceptions in this smoke run. Verify actual locally downloaded Zillow and FRED observations on the developer's machine. Annualized cash is monthly times twelve, not a forecast. No live listing or investment recommendation. No lease-level records, tax, refinance model or exceptional capital works. Formal VAR and UAT remain pending.

## Assets
AI-generated illustrative property images (three fictional market scenes).
Geist font is distributed under the SIL Open Font License, included alongside the font asset.
US Atlas v3, U.S. Census 2017 simplified state boundaries, converted to GeoJSON with topojson-client and displayed using Leaflet. The US Atlas license is included alongside the data asset. No raw source CSVs or credentials are included.
