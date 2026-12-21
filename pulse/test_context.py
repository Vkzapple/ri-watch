import json
import unittest
from unittest.mock import patch

from context_data import observations, refresh_context


class ContextTests(unittest.TestCase):
    @patch("context_data.download")
    def test_uses_last_two_observed_years(self, download):
        rows = [dict(countryiso3code="IDN", indicator={"id": "X", "value": "Example"},
                     date=str(year), value=value)
                for year, value in [(2024, 15), (2015, 21), (2025, None)]]
        download.return_value = json.dumps([{"lastupdated": "2026-01-01"}, rows])
        self.assertEqual(observations("X")["points"], [(2015, 21), (2024, 15)])
        rows[0]["countryiso3code"] = "MYS"
        download.return_value = json.dumps([{"lastupdated": "2026-01-01"}, rows])
        with self.assertRaises(ValueError):
            observations("X")

    @patch.dict("context_data.CODES", {"test": "X"}, clear=True)
    @patch("context_data.observations")
    def test_restore_on_outage_or_older_release(self, fetch):
        saved = {"test": {"code": "X", "points": [[2025, 2]]}}
        fetch.side_effect = [TimeoutError(), {"points": [[2024, 1]]}]
        self.assertEqual(refresh_context(saved), saved)
        self.assertEqual(refresh_context(saved), saved)
