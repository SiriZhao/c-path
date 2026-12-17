"""Inventory, teaching constraints, provenance, near-duplicates and independent oracles."""
from collections import Counter
from hashlib import sha256
from itertools import combinations
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/data"
errors = []
items = []
ids = set()
names = set()
chapters = json.loads((DATA / "chapters.json").read_text(encoding="utf8"))
chapter_ids = set()
chapter_titles = set()
for number, c in enumerate(chapters, 1):
    if (number != c["number"] or c["id"] in chapter_ids or c["title"] in chapter_titles
            or not set(c["requires"]) <= chapter_ids or not c["topics"]):
        errors.append("Invalid chapter order, topics or dependencies: " + c["id"])
    chapter_ids.add(c["id"])
    chapter_titles.add(c["title"])


def norm(value):
    return value.replace("\r\n", "\n").replace("\r", "\n").removesuffix("\n")


def inspect(q, path):
    key = q["id"]

    def require(condition, message):
        if not condition:
            errors.append(f"{path.name} / {key}: {message}")

    require(re.fullmatch(r"orig-[a-z0-9-]+", key) and key not in ids, "duplicate/invalid ID")
    ids.add(key)
    for k in ("title", "statement", "inputFormat", "outputFormat", "constraints", "explanation",
              "testVersion", "author", "source", "starterCode", "referenceSolution"):
        require(isinstance(q.get(k), str) and q[k].strip(), "missing " + k)
    require(q["title"] not in names, "duplicate title")
    names.add(q["title"])
    require(q["chapter"] in chapter_titles, "unmapped chapter")
    require(q["difficulty"] in ("入门", "基础", "进阶", "挑战"), "invalid difficulty")
    require(q["sourceKind"] == "original" and q["reviewStatus"] == "reviewed"
            and q["contentStatus"] == "ready-for-local-judge", "invalid status")
    for field, minimum in (("topics", 1), ("hints", 3)):
        require(isinstance(q[field], list) and all(isinstance(x, str) and x.strip() for x in q[field])
                and len(q[field]) == len(set(q[field])) >= minimum, "invalid " + field)
    require(q["provenance"]["path"] == path.relative_to(ROOT).as_posix(), "wrong provenance file")
    require(q["provenance"]["sha256"] == sha256(q["referenceSolution"].encode()).hexdigest(),
            "reference checksum mismatch")
    cases = q["testCases"]
    fixed = len(cases) == 1 and cases[0]["input"] == ""
    require(fixed or len(cases) >= 5, "too few tests")
    mapping = {case["input"]: norm(case["expectedOutput"]) for case in cases}
    require(len({case["id"] for case in cases}) == len(mapping) == len(cases), "repeated input/ID")
    require(fixed or len(set(mapping.values())) >= 2, "constant-output solution would pass")
    for case in cases:
        require(len(case["input"].encode()) <= 16384 and len(case["expectedOutput"].encode()) <= 64000,
                "case exceeds runtime bounds")
    require(len({s["input"] for s in q["examples"]}) >= (1 if fixed else 2), "too few examples")
    for example in q["examples"]:
        require(mapping.get(example["input"]) == norm(example["output"]), "example diverges from judge")


def shingles(s, n):
    flat = re.sub(r"\s+", "", s)
    return {flat[i:i+n] for i in range(len(flat) - n + 1)}


def similarity(a, b):
    return len(a & b) / max(1, len(a) + len(b) - len(a & b))


for file in sorted(DATA.glob("originals*.json")):
    if not re.fullmatch("originals(-[a-z0-9-]+)?[.]json", file.name):
        errors.append("Unsupported bank filename " + file.name)
    for question in json.loads(file.read_text(encoding="utf8")):
        try:
            inspect(question, file)
            items.append(question)
        except (KeyError, TypeError, AttributeError) as error:
            errors.append(f"{file.name} {question.get('id')}: {error}")

# Compare both the task itself and the solution. Boilerplate is less informative
# than a shared algorithm and a nearly identical prompt.
indexed = [(q, shingles(q["statement"], 3), shingles(q["referenceSolution"], 9)) for q in items]
for (a, sa, ca), (b, sb, cb) in combinations(indexed, 2):
    text = similarity(sa, sb)
    code = similarity(ca, cb)
    if text >= .72 or code >= .95 or (text >= .42 and code >= .72) or a["explanation"] == b["explanation"]:
        errors.append(f"Near-duplicate {a['id']} / {b['id']}: prompt={text:.2f}, code={code:.2f}")

distribution = Counter(q["chapter"] for q in items)
if set(distribution) != chapter_titles or not items:
    errors.append("Unknown or empty chapter")
if errors:
    raise SystemExit("\n".join(errors))

for name, *args in [("foundations", "--check"), ("advanced", "--check"), ("check_basics",), ("check_advanced",)]:
    subprocess.run([sys.executable, "-B", str(ROOT / "tools/content" / (name + ".py")), *args], check=True)
report = {
    "version": json.loads((ROOT / "package.json").read_text(encoding="utf8"))["version"],
    "questions": len(items),
    "tests": sum(len(q["testCases"]) for q in items),
    "examples": sum(len(q["examples"]) for q in items),
    "fixedOutput": sum(len(q["testCases"]) == 1 for q in items),
    "chapters": {c["title"]: distribution[c["title"]] for c in chapters},
    "difficulty": dict(Counter(q["difficulty"] for q in items)),
    "files": {p.name: sha256(p.read_bytes()).hexdigest() for p in sorted(DATA.glob("originals*.json"))},
}
print(json.dumps(report, ensure_ascii=False, indent=2))
