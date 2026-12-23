# Estate IQ | PoC 79 | Backend checkpoint 1
From backend on Windows with Python 3.12, run:
~~~
python -m venv ..\.venv
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe -m unittest -v
..\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
~~~
Skip environment creation if already present. Visit http://127.0.0.1:8000/docs. Use backend/data/raw/zori.csv (Zillow metro ZORI) and mortgage.csv (FRED MORTGAGE30US). Restart after changing files. Do not commit raw data. Missing or unsupported data triggers labeled sample history for the affected metro. Inspect /health for individual sources.

GET /api/properties lists fictional buildings. GET /api/markets/austin returns matched monthly rent and the mean of valid weekly national mortgage observations per month. These contextual benchmarks never change a property's assumed debt. CSVs are read locally and cached. No live refresh at this stage.

POST /api/scenarios/austin with {"occupancy":70} to test a vacancy change. Occupancy is a monthly average in percent. Rent is per unit per month. Expenses, debt and reserve target are monthly USD amounts for the building. Distributions assume the full reserve target and no other deductions. The break-even percentage excludes reserves. A shortfall includes unmet reserve targets. Values exclude tax on income and extraordinary capital work.

Next design milestone: daylight property photography labeled illustrative, location picker, market timeline linked to the 30% detail sidebar, interactive monthly income bridge, scenario reset and sample export. No frontend yet. No VAR or UAT pass recorded.
