import io
import unittest
import zipfile
from types import SimpleNamespace
from unittest.mock import patch

from sarvam_doc_ai import DocAIJobFailedError, DocAITimeoutError, parse_page_image


class DocumentAITests(unittest.TestCase):
    def parse(self):
        return parse_page_image(
            api_key="test-key",
            file_bytes=b"example image",
            filename="page.png",
            content_type="image/png",
            poll_interval_seconds=0,
            timeout_seconds=1,
        )

    @patch("sarvam_doc_ai.urllib.request.urlopen")
    @patch("sarvam_doc_ai.SarvamAI")
    def test_completed_job_returns_markdown(self, sdk, download):
        archive = io.BytesIO()
        with zipfile.ZipFile(archive, "w") as output:
            output.writestr("page.md", "# A book page\n\nThe story begins.")
        download.return_value = io.BytesIO(archive.getvalue())
        document = sdk.return_value.doc_ai
        document.parse.return_value = SimpleNamespace(job_id="job-1")
        document.get_status.side_effect = [
            SimpleNamespace(status="processing"),
            SimpleNamespace(status="completed"),
        ]
        document.get_download_url.return_value = SimpleNamespace(url="https://example.invalid/output")

        result = self.parse()

        self.assertEqual(result.text, "# A book page\n\nThe story begins.")
        self.assertEqual(result.job_id, "job-1")
        self.assertEqual(result.status, "completed")
        self.assertEqual(document.get_status.call_count, 2)

    @patch("sarvam_doc_ai.SarvamAI")
    def test_failed_job_does_not_download(self, sdk):
        document = sdk.return_value.doc_ai
        document.parse.return_value = SimpleNamespace(job_id="job-2")
        document.get_status.return_value = SimpleNamespace(status="failed")
        with self.assertRaises(DocAIJobFailedError):
            self.parse()
        document.get_download_url.assert_not_called()

    @patch("sarvam_doc_ai.SarvamAI")
    def test_unfinished_job_times_out(self, sdk):
        document = sdk.return_value.doc_ai
        document.parse.return_value = SimpleNamespace(job_id="job-3")
        document.get_status.return_value = SimpleNamespace(status="processing")
        with self.assertRaises(DocAITimeoutError):
            parse_page_image(
                api_key="test-key", file_bytes=b"image", filename="page.png",
                content_type="image/png", timeout_seconds=0,
            )
        document.get_download_url.assert_not_called()


if __name__ == "__main__":
    unittest.main()
