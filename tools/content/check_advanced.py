"""Check the legacy array-to-struct exercises via independent Python oracles."""
import json
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[2]


def row(values):
    return " ".join(map(str, values))


def table(text):
    return [list(map(int, r.split())) for r in text.splitlines()]


def search(text):
    (_, x), values = table(text)
    return values.index(x) + 1 if x in values else -1


def first(a, target):
    return row((target, a.index(target) + 1))


def array(oracle):
    def solve(text):
        (n,), values = table(text)
        if len(values) != n:
            raise ValueError("declared length disagrees with input")
        return oracle(values)
    return solve


def yn(condition):
    return "yes" if condition else "no"


SOLVERS = {
    "average": array(lambda a: f"{mean(a):.2f}"),
    "array-max-position": array(lambda a: first(a, max(a))),
    "array-min-position": array(lambda a: first(a, min(a))),
    "array-sum": array(sum),
    "array-positive-count": array(lambda a: sum(x > 0 for x in a)),
    "array-reverse": array(lambda a: row(reversed(a))),
    "array-rotate-left": array(lambda a: row(a[1:] + a[:1])),
    "linear-search": search,
    "bubble-sort": array(lambda a: row(sorted(a))),
    "diagonal-sum": lambda s: sum(r[i] for i, r in enumerate(table(s)[1:])),
    "row-maximums": lambda s: "\n".join(str(max(r)) for r in table(s)[1:]),
    "transpose-matrix": lambda s: "\n".join(map(row, zip(*table(s)))),
    "string-length": len,
    "vowel-count": lambda s: sum(s.lower().count(c) for c in "aeiou"),
    "string-reverse": lambda s: s[::-1],
    "palindrome": lambda s: yn(s == s[::-1]),
    "word-count": lambda s: len(s.split()),
    "uppercase": str.upper,
    "pointer-swap": lambda s: row(reversed(table(s)[0])),
    "student-average": lambda s: f"{mean(map(int, s.split()[1:])):.1f}",
}


def main():
    items = {}
    for name in ("originals", "originals-phase6"):
        path = ROOT / f"src/data/{name}.json"
        for question in json.loads(path.read_text(encoding="utf8")):
            items[question["id"].removeprefix("orig-")] = question
    count = 0
    for key, solve in SOLVERS.items():
        for test in items[key]["testCases"]:
            expected = str(solve(test["input"].removesuffix("\n")))
            stored = test["expectedOutput"].removesuffix("\n")
            if expected != stored:
                raise SystemExit(f"{key}/{test['id']}: expected {expected!r}, stored {stored!r}")
            count += 1
    print(f"Legacy arrays to structs: {len(SOLVERS)} exercises, {count} independent checks")


if __name__ == "__main__":
    main()
