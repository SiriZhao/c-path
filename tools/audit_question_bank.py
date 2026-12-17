"""Verify the frozen C_PAT metadata and byte provenance without a local checkout."""
from hashlib import sha256
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
items = json.loads((root / "src/data/questions.json").read_text(encoding="utf8"))
seen = set()
for item in items:
    key = item["id"]
    provenance = item["provenance"]
    if not re.fullmatch(r"pat-\d+_\d+", key) or key in seen:
        raise SystemExit(f"Invalid or duplicate archive ID: {key}")
    seen.add(key)
    if not (item["contentStatus"] == "imported" and item["sourceKind"] == "pat-import"
            and item["reviewStatus"] == "source-imported-needs-statement-and-tests"
            and not item["examples"] and not item["testCases"] and item["statement"] is None):
        raise SystemExit(f"Unexpected promotion of archive entry {key}")
    if (provenance["path"] != key[4:] + ".c"
            or sha256(item["referenceSolution"].encode()).hexdigest() != provenance["sha256"]):
        raise SystemExit(f"Archive checksum or filename mismatch: {key}")
if not items:
    raise SystemExit("Source archive missing")
print(f"Verified {len(items)} archived C_PAT sources, excluded from judging")
