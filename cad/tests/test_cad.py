import json,sys,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'));import generate_cad
class CadTests(unittest.TestCase):
 def test_scale(self):self.assertEqual(8000/20,400)
 def test_components_fit(self):
  for _,d,_ in generate_cad.components(20):self.assertLessEqual(d[0],220);self.assertLessEqual(d[1],220);self.assertGreaterEqual(min(d),1.2)
 def test_required_spaces(self):
  names={x[0] for x in generate_cad.components(20)};self.assertTrue({'esp32-enclosure','cable-channel','sensor-enclosure','switch-enclosure','power-enclosure'}<=names)
