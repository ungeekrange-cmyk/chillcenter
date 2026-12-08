import importlib.util
import subprocess
import unittest
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location(
    "macos_release", Path(__file__).with_name("publish-macos-release.py"),
)
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)


class PublishMacReleaseTests(unittest.TestCase):
    def setUp(self):
        self.name = "Chill-Center-0.7.16-corresponding-sources.tar.gz"
        self.expected = {self.name: (300_000_000, "sha256:" + "a" * 64)}

    @patch.object(publisher.time, "sleep")
    @patch.object(publisher, "gh", side_effect=subprocess.TimeoutExpired("gh", 180))
    @patch.object(publisher, "inventory")
    def test_timeout_checks_remote_and_does_not_send_confirmed_bytes_twice(self, inventory, gh, _sleep):
        inventory.side_effect = [(set(), {}), ({self.name}, {})]
        publisher.upload_asset(Path("/fixture"), self.name, "mac-v0.7.16", 9, self.expected)
        gh.assert_called_once()
        self.assertGreater(gh.call_args.kwargs["timeout"], 600)
        self.assertNotIn("--clobber", gh.call_args.args)

    @patch.object(publisher, "api")
    def test_remote_inventory_rejects_modified_uploaded_asset(self, api):
        api.return_value = [{"name": self.name, "state": "uploaded", "size": 6, "digest": "sha256:wrong"}]
        with self.assertRaisesRegex(ValueError, "does not match"):
            publisher.inventory(9, self.expected)

    @patch.object(publisher, "gh")
    @patch.object(publisher, "api")
    def test_only_empty_assets_can_be_cleared_on_a_draft(self, api, gh):
        api.side_effect = [{"draft": True}, {"name": self.name, "state": "starter", "size": 0}]
        publisher.clear_empty_upload(9, 12, self.name)
        gh.assert_called_once_with("api", f"{publisher.RELEASES}/assets/12", "--method", "DELETE")

        gh.reset_mock()
        api.side_effect = [{"draft": False}]
        with self.assertRaisesRegex(RuntimeError, "already public"):
            publisher.clear_empty_upload(9, 12, self.name)
        gh.assert_not_called()

    @patch.object(publisher, "gh")
    @patch.object(publisher, "api")
    def test_preserves_an_asset_which_arrived_before_draft_cleanup(self, api, gh):
        api.side_effect = [{"draft": True}, {"name": self.name, "state": "uploaded", "size": 300_000_000}]
        with self.assertRaisesRegex(RuntimeError, "changed"):
            publisher.clear_empty_upload(9, 12, self.name)
        gh.assert_not_called()


if __name__ == "__main__":
    unittest.main()
