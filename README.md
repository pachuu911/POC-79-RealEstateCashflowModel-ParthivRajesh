# Estate IQ | Real Estate Cashflow Model

**PoC 79 | Real Rails Batch 7**

Developed by Parthiv Rajesh (@pachuu911)

## Overview

Estate IQ is an interactive real estate cashflow intelligence dashboard that helps users understand how rental income, occupancy, operating expenses, debt payments and reserves affect property cashflow.

## Features

- Interactive property explorer covering Austin, Denver and Miami
- Geographic market exploration with interactive maps
- Base, Upside, Stress and custom financial scenarios
- Dynamic cashflow calculations
- Monthly and annualized financial views
- Income waterfall visualization
- Historical rental and mortgage market charts
- Break-even occupancy and debt coverage analysis
- Financial statement with baseline and scenario comparison
- Downloadable CSV reports
- Responsive desktop and mobile interface

## Technology Stack

- Frontend: Next.js, React, TypeScript
- Backend: Python, FastAPI
- Visualization: Recharts
- Market benchmarks: Zillow ZORI and FRED MORTGAGE30US
- Version control: Git and GitHub

## Running Locally

### Backend

Open a terminal in the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
cd backend
..\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Backend: http://localhost:8000

API documentation: http://localhost:8000/docs

### Frontend

Open another terminal in the repository root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Application: http://localhost:3000

## Validation

- Seven backend unit tests passed
- Frontend production build completed successfully
- Property selection and scenario interactions tested
- Interactive map tested
- Mobile layout checked at 400px
- CSV download tested

## Documentation

- [Architecture](architecture/plan.md)
- [Source Data Summary](docs/SOURCE_DATA_SUMMARY.md)
- [Frontend Milestone](docs/FRONTEND_MILESTONE_02.md)
- [VAR Report](docs/VAR_REPORT.md)
- [UAT Checklist](docs/UAT_CHECKLIST.md)

## Data and Limitations

Properties, property images and property-level financial assumptions are illustrative. Market benchmarks provide historical context and are not property-specific forecasts or loan offers.

## Status

Application implemented and locally tested for Real Rails Batch 7, PoC 79.
