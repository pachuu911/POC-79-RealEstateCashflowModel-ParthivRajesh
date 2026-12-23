"""PoC 79. All property records and scenario values are simulations in USD."""
from decimal import Decimal as D, ROUND_HALF_UP
from functools import lru_cache
import json
from pathlib import Path
import re

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "data" / "raw"
SAMPLE = json.loads((ROOT / "mock_data.json").read_text(encoding="utf-8"))
PROPERTIES = {p["id"]: p for p in SAMPLE["properties"]}
app = FastAPI(title="Estate IQ | PoC 79", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=[
    "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


def get_property(key):
    if key not in PROPERTIES:
        raise HTTPException(404, "Unknown property")
    return PROPERTIES[key]


def load_market(folder, prop):
    rents = pd.read_csv(folder / "zori.csv", encoding="utf-8-sig")
    rates = pd.read_csv(folder / "mortgage.csv", encoding="utf-8-sig")
    date_col = next((c for c in rates if c.lower() in ("date", "observation_date")), None)
    if not date_col or "MORTGAGE30US" not in rates or "RegionName" not in rents:
        raise ValueError("Unexpected CSV columns")
    names = rents.RegionName.fillna("").str.strip()
    exact = prop["market"] + ", " + prop["state"]
    match = rents[names == exact]
    if match.empty:
        match = rents[names.str.startswith(prop["market"] + "-") &
                      names.str.endswith(", " + prop["state"])]
    if len(match) != 1:
        raise ValueError("Metro unavailable or ambiguous")
    rate_dates = pd.to_datetime(rates[date_col], errors="coerce").dt.strftime("%Y-%m")
    weekly = pd.to_numeric(rates.MORTGAGE30US, errors="coerce")
    monthly = weekly[weekly.between(0, 100)].groupby(rate_dates).mean()
    series = []
    for col in sorted(c for c in rents if re.fullmatch(r"\d{4}-\d\d-\d\d", c)):
        month = col[:7]
        rent = pd.to_numeric(match.iloc[0][col], errors="coerce")
        if month in monthly and pd.notna(rent) and 0 < rent < float("inf"):
            series.append(dict(month=month, rent=round(float(rent), 2),
                               mortgage_pct=round(float(monthly[month]), 3)))
    if not series:
        raise ValueError("No matching observations")
    return dict(source="Zillow ZORI + FRED MORTGAGE30US", simulated=False,
                region=match.iloc[0].RegionName, series=series, warning=None)


@lru_cache(maxsize=3)
def market(key):
    prop = get_property(key)
    try:
        return load_market(RAW, prop)
    except (OSError, ValueError, KeyError, pd.errors.ParserError) as error:
        series = [dict(month=m, rent=r, mortgage_pct=f)
                  for m, r, f in zip(SAMPLE["months"], SAMPLE["fallback"][key], SAMPLE["rates"])]
        return dict(source="Synthetic demo", simulated=True, region=prop["market"],
                    series=series, warning=f"Market data unavailable ({type(error).__name__}). Check CSVs and restart.")


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    occupancy: D | None = Field(None, ge=0, le=100)
    rent: D | None = Field(None, gt=0, le=1000000)
    expenses: D | None = Field(None, ge=0, le=100000000)
    debt: D | None = Field(None, ge=0, le=100000000)
    reserve: D | None = Field(None, ge=0, le=100000000)


def cents(value):
    return value.quantize(D("0.01"), rounding=ROUND_HALF_UP)


def calculate(prop, inputs):
    values = {**prop, **inputs.model_dump(exclude_none=True)}
    occ, rent, expenses, debt, reserve = [D(values[k]) for k in
                                        ("occupancy", "rent", "expenses", "debt", "reserve")]
    rent, expenses, debt, reserve = map(cents, (rent, expenses, debt, reserve))
    if rent <= 0:
        raise HTTPException(422, "Rent must be at least one cent")
    scheduled = rent * prop["units"]
    effective = cents(scheduled * occ / 100)
    noi = effective - expenses
    before_reserves = noi - debt
    net = before_reserves - reserve
    result = dict(occupancy_pct=occ, rent_per_unit=rent, scheduled_rent=scheduled,
                  vacancy_loss=scheduled-effective, effective_rent=effective,
                  operating_expenses=expenses, noi=noi, debt_service=debt,
                  cash_before_reserves=before_reserves, reserve_target=reserve,
                  net_after_reserve_target=net, distributable=max(net, 0),
                  shortfall=max(-net, 0),
                  break_even_pct_before_reserves=cents(100*(expenses+debt)/scheduled))
    return {k: float(v) for k,v in result.items()}


@app.get("/health")
def health():
    return {"status":"ok", "benchmarks":{k:market(k)["source"] for k in PROPERTIES}}


@app.get("/api/properties")
def properties():
    return {"simulated":True, "currency":"USD", "properties":list(PROPERTIES.values())}


@app.get("/api/markets/{key}")
def history(key: str):
    return market(key)


@app.post("/api/scenarios/{key}")
def compare(key: str, inputs: Scenario):
    prop = get_property(key)
    base = calculate(prop, Scenario())
    scenario = calculate(prop, inputs)
    return dict(property_id=key, simulated=True, period="monthly", currency="USD",
                base=base, scenario=scenario,
                change_in_cash=round(scenario["net_after_reserve_target"]-base["net_after_reserve_target"], 2))
