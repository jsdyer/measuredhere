import json, unittest
from pathlib import Path


class Data(unittest.TestCase):
    def test_units_and_dates(self):
        series = json.loads(
            (Path(__file__).resolve().parents[1] / "web/data/readings.json").read_text()
        )
        for e in series:
            self.assertTrue(e["url"].startswith("https://"))
            times = [r["time"] for r in e["rows"]]
            self.assertEqual(times, sorted(set(times)))
            for r in e["rows"]:
                row = r["row"]
                if e["kind"] == "clock":
                    self.assertIn(str(r["value"]), row["record"])
                    self.assertEqual(row["combinedUncertaintyNs"], 2.9)
                elif e["kind"] == "air":
                    self.assertEqual(r["value"], row["TEMP"])
                    self.assertEqual(r["time"], row["UTC_DATE"] + "Z")
                else:
                    self.assertEqual(r["value"], row["value"])
                    self.assertEqual(r["time"], row["eventDate"])
