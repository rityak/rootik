import json
from pathlib import Path
import subprocess
import sys
import unittest

from contrast import measure


class ContrastTests(unittest.TestCase):
    def test_black_white_and_symmetry(self):
        for foreground, background in (([0, 0, 0], [255, 255, 255]), ([255, 255, 255], [0, 0, 0])):
            result = measure({"foreground": foreground, "background": background, "required": 21})
            self.assertEqual(result["ratio"], 21)
            self.assertTrue(result["passes"])

    def test_identical_and_transparent_foreground(self):
        for foreground in ([50, 90, 120], [255, 255, 255, 0]):
            result = measure({"foreground": foreground, "background": [50, 90, 120], "required": 3})
            self.assertEqual(result["ratio"], 1)
            self.assertFalse(result["passes"])

    def test_alpha_paints_over_the_supplied_surface(self):
        result = measure({"foreground": [0, 0, 0, 0.5], "background": [255, 255, 255], "required": 3})
        self.assertEqual(result["composited_foreground"], [127.5] * 3)
        self.assertAlmostEqual(result["ratio"], 3.976653024912438, places=10)
        self.assertTrue(result["passes"])

    def test_near_threshold_is_not_rounded_into_a_pass(self):
        result = measure({"foreground": [119, 119, 119], "background": [255, 255, 255], "required": 4.5})
        self.assertAlmostEqual(result["ratio"], 4.478089453577214, places=10)
        self.assertFalse(result["passes"])

    def test_missing_surface_and_invalid_numeric_inputs_are_rejected(self):
        valid = {"foreground": [0, 0, 0], "background": [255, 255, 255], "required": 4.5}
        for override in ({"background": [255, 255, 255, 0.9]}, {"foreground": [0, 0]},
                         {"foreground": [256, 0, 0]}, {"foreground": [True, 0, 0]},
                         {"foreground": [0, 0, float("nan")]}, {"foreground": [0, 0, 0, 2]},
                         {"required": float("inf")}, {"required": 0}, {"required": True}):
            with self.subTest(override=override), self.assertRaises(ValueError):
                measure({**valid, **override})
        for payload in ({}, [], {**valid, "extra": "not measured"}):
            with self.assertRaises(ValueError):
                measure(payload)

    def test_cli_returns_json_and_reports_invalid_input(self):
        script = str(Path(__file__).with_name("contrast.py"))
        valid = subprocess.run([sys.executable, script], input='{"foreground":[0,0,0],"background":[255,255,255],"required":4.5}', text=True, capture_output=True)
        self.assertEqual(valid.returncode, 0)
        self.assertEqual(json.loads(valid.stdout)["ratio"], 21)
        invalid = subprocess.run([sys.executable, script], input="{", text=True, capture_output=True)
        self.assertEqual(invalid.returncode, 2)
        self.assertIn("error", json.loads(invalid.stderr))


if __name__ == "__main__":
    unittest.main()
