import json
import unittest
from pathlib import Path
from scripts.rotation import parse
from datetime import date

class Rotation(unittest.TestCase):
    def test_units_and_gap(self):
        head='# LOD(s) LOD Er\n'
        row='1962 1 1 0 37665.00 0 0 0 0 0 0 0 -0.0001432 0 0 0 0 0 0 0 0.0014\n'
        parsed=parse(head+row)
        self.assertEqual(parsed['offset'],[-1432])
        self.assertEqual(parsed['error'],[14000])
        with self.assertRaises(ValueError):
            parse(head+row+row)

    def test_saved_coverage(self):
        root=Path(__file__).resolve().parents[1]/'web/data'
        data=json.loads((root/'rotation.json').read_text())
        check=json.loads((root/'rotation-check.json').read_text())
        self.assertEqual(check,{k:data[k] for k in check})
        self.assertEqual(len(data['offset']),len(data['error']))
        self.assertEqual(len(data['offset']),(date.fromisoformat(data['last'])-date(1962,1,1)).days+1)
        self.assertTrue(all(0<=v<100000 for v in data['error']))
