# Functional UAT checklist — Estate IQ
PoC 79 | Batch 7 | Parthiv Rajesh (@pachuu911)

Status: NOT STARTED (formal local UAT). Draft cases prepared for execution after VAR is green. Do not mark PASS from expectations alone. A separate environment ran automated smoke checks with synthetic fallback market observations.

| ID | Test case | Expected result | Local Pass/Fail | Evidence / actual |
|---|---|---|---|---|
| U01 | Backend /health; start frontend | API status ok; UI loads without critical errors | Pending | |
| U02 | Select Austin, reset | Effective rent $18,000; NOI $13,000; distributable $3,400 | Pending | |
| U03 | Select Denver, reset | Effective rent $18,240; NOI $13,440; distributable $2,940 | Pending | |
| U04 | Select Miami, reset | Effective rent $25,392; NOI $17,192; distributable $1,642 | Pending | |
| U05 | Austin base, occupy 20% | Effective rent $4,000; NOI -$1,000; distributable $0; funding shortfall $10,600; reserve-inclusive break-even 73% | Pending | |
| U06 | Austin base, occupy 70% | Cash before reserve $0; funding shortfall $600; distributable $0 | Pending | |
| U07 | Austin base, annualized | Distributable $40,800; explicitly monthly ×12 | Pending | |
| U08 | Upside / Stress / Reset | Sliders and metrics follow preset assumptions; reset returns base | Pending | |
| U09 | Switch Cards to Map; select another city pin or city button | Selected property, sidebar and market details match city; map has dark canvas and attribution | Pending | |
| U10 | Market history, change 1Y/3Y/10Y/All | Available date window changes; no full page refresh; selected month remains valid | Pending | |
| U11 | Switch rent/mortgage; select historical month | Correct units and both selected month observations; no change in property debt | Pending | |
| U12 | Observe data provenance | Real local series source and dates are shown; any synthetic fallback clearly labeled | Pending | |
| U13 | Download scenario CSV | Contains selected property and correct baseline/scenario simulated rows; no raw source data | Pending | |
| U14 | Browser devtools console | No unresolved error during normal workflow | Pending | |
| U15 | Mobile view at 390px; keyboard focus | No horizontal overflow; controls and labels usable | Pending | |
| U16 | API failure and retry (optional local test before submission) | Error state visible, no false values, retry recovers after API restart | Pending | |
| U17 | Review intelligence panel | Explains rent, occupancy, costs and lender control; limitations and source links visible | Pending | |

Record environment, date, actual results, screenshot filenames and issues as cases are executed. Summarize final Pass/Fail only after all required cases are verified and critical defects are resolved.
