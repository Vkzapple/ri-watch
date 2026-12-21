import unittest
from unittest.mock import patch

from press import parse
from sources import indicator


class SourceTests(unittest.TestCase):
    def test_allowlist(self):
        feed = b"""<rss><channel><item><source url="https://www.reuters.com">Reuters</source>
        <link>https://news.google.com/rss/articles/0123456789</link>
        <title>Article about Indonesia - Reuters</title>
        <pubDate>Wed, 01 Jul 2026 01:10:00 GMT</pubDate></item></channel></rss>"""
        domains = ["reuters.com"]
        self.assertEqual(next(parse(feed, domains))["title"], "Article about Indonesia")
        for bad in (feed.replace(b"reuters.com", b"reuters.com.invalid"),
                    feed.replace(b"news.google.com", b"example.org")):
            self.assertFalse(list(parse(bad, domains)))

    def test_reject_entities(self):
        with self.assertRaises(ValueError):
            list(parse(b"<!DOCTYPE foo><rss/>", []))

    @patch("sources.download", return_value=b'[{"pages":1}, []]')
    def test_empty_release(self, _):
        with self.assertRaises(ValueError):
            indicator("NY.GDP.MKTP.KD.ZG")

    def test_publisher_limit_includes_subdomains(self):
        from press import select
        rows = [dict(title=str(i), url=str(i), date="2026-12-20",
                     host=f"{i}.tempo.co") for i in range(7)]
        rows.append(dict(rows[0], title="Other", url="other", host="setneg.go.id"))
        self.assertEqual(len(select(rows, domestic=True)), 5)
        self.assertEqual(len(select(rows, domestic=False)), 8)

    @patch("watch.search")
    def test_watch_filters_unrelated_items(self, fetch):
        from watch import by_topic
        fetch.return_value = [
            dict(title=title, host="tempo.co", url=str(i), date="2026-12-20")
            for i, title in enumerate(["Target utama penyelundupan", "Janji Prabowo untuk Papua"])
        ]
        self.assertEqual([r["url"] for r in by_topic("promises")], ["1"])

    @patch("watch.search", side_effect=TimeoutError)
    def test_missing_watch_feed_does_not_break_the_edition(self, fetch):
        from watch import by_topic
        self.assertEqual(by_topic("rights"), [])
