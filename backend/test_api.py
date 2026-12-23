import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from fastapi.testclient import TestClient
import main

client = TestClient(main.app)

class TestCashflow(unittest.TestCase):
    def scenario(self, **args):
        return client.post("/api/scenarios/austin", json=args)
    def test_base(self):
        row = self.scenario().json()["base"]
        self.assertEqual((row["noi"],row["cash_before_reserves"],row["distributable"]), (13000,4000,3400))
    def test_vacancy(self):
        data=self.scenario(occupancy=70).json()
        self.assertEqual(data["change_in_cash"], -4000)
        self.assertEqual(data["scenario"]["shortfall"],600)
        self.assertEqual(data["scenario"]["distributable"],0)
    def test_zero(self):
        self.assertEqual(self.scenario(occupancy=0).json()["scenario"]["effective_rent"],0)
    def test_invalid(self):
        for args in ({"occupancy":101},{"expenses":-1},{"rent":0},{"typo":4}):
            self.assertEqual(self.scenario(**args).status_code,422)
    def test_unknown(self):
        self.assertEqual(client.get("/api/markets/missing").status_code,404)
    def test_csv_merge(self):
        with tempfile.TemporaryDirectory() as d:
            folder=Path(d)
            (folder/"zori.csv").write_text('RegionName,2025-01-31,2025-02-28\n"Austin, TX",1700,\n')
            (folder/"mortgage.csv").write_text('observation_date,MORTGAGE30US\n2025-01-02,6\n2025-01-09,7\n')
            data=main.load_market(folder,main.PROPERTIES["austin"])
            self.assertEqual(data["series"],[dict(month="2025-01",rent=1700,mortgage_pct=6.5)])
    def test_fallback(self):
        main.market.cache_clear()
        with tempfile.TemporaryDirectory() as d, patch.object(main,"RAW",Path(d)):
            self.assertTrue(client.get("/api/markets/austin").json()["simulated"])
        main.market.cache_clear()
