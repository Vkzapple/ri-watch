from datetime import datetime, timezone
from unittest import TestCase
from unittest.mock import patch

from photos import parse_photos, photos


class PhotoTests(TestCase):
    def stories(self, host="example.org", cdn="akcdn.detik.net.id"):
        body = f"""<rss><channel><item>
          <link>https://{host}/story</link><title>Public spending</title>
          <pubDate>Mon, 21 Dec 2026 10:12:00 +0700</pubDate>
          <enclosure type="image/jpeg" url="https://{cdn}/a.jpg?w=360&amp;q=90"/>
          </item></channel></rss>"""
        now = datetime(2026, 12, 21, 4, tzinfo=timezone.utc)
        return list(parse_photos(body.encode(), "example.org", "Example", now))

    def test_photo_and_article_share_an_entry(self):
        row, = self.stories()
        self.assertEqual(row["image"], "https://akcdn.detik.net.id/a.jpg?w=360&q=90")
        self.assertEqual(row["url"], "https://example.org/story")

    def test_no_other_origins(self):
        self.assertFalse(self.stories(host="example.org@other.example"))
        self.assertFalse(self.stories(cdn="akcdn.detik.net.id.example.org"))

    @patch("photos.collect", return_value=[])
    def test_keep_previous_on_outage(self, _):
        prior = self.stories()
        self.assertEqual(photos(prior), prior)
