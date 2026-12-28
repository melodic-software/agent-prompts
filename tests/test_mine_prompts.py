import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent.parent / "tools" / "mine-prompts.py"
SPEC = importlib.util.spec_from_file_location("mine_prompts", SCRIPT)
miner = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(miner)


class MinePromptsTest(unittest.TestCase):
    def test_removes_identifying_literals(self):
        # Why: assembled at run time so this file holds no literal host path or address.
        private = [
            "/".join(["", "home", "someone", "repo"]),
            "someone" + "@" + "example.test",
            "https://" + "example.test/x",
            ".".join(["10", "0", "0", "1"]),
            "token=" + "abc123",
            "Acme",
        ]
        cleaned = miner.deidentify(" and ".join(private), deny_terms=["acme"])
        for literal in private:
            self.assertNotIn(literal, cleaned)

    def test_keeps_ordinary_text(self):
        self.assertEqual(miner.deidentify("run the tests first"), "run the tests first")

    def test_counts_exact_duplicates_and_skips_non_user_records(self):
        records = [
            {"role": "user", "content": "verify first"},
            {"type": "user", "message": {"content": [{"type": "text", "text": "verify first"}]}},
            {"role": "user", "content": "probe", "synthetic": True},
            {"role": "assistant", "content": "ok"},
        ]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "session.jsonl"
            path.write_text("\n".join(map(json.dumps, records)), encoding="utf-8")
            self.assertEqual(miner.mine([path]), [{"text": "verify first", "count": 2}])


if __name__ == "__main__":
    unittest.main()
