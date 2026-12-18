"""Run the original CodeTrail C sources with C11 toolchains. Never execute learner submissions.

By default both GCC and Clang must pass. Explicit --compiler selects a single
toolchain for local development or a CI matrix job. Paths refer only to newly
created temporary directories, not to identifiers supplied by content files.
"""
from __future__ import annotations

import argparse
import bisect
import calendar
import json
import os
import random
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
FLAGS = ["-std=c11", "-O1", "-Wall", "-Wextra", "-Werror", "-pedantic-errors"]

# Mutation sites must be unique. A compile error, crash, nonzero exit or timeout
# never qualifies as a caught mistake. The published tests must reject its output.
MUTATIONS = [
    ("sum-two-integers", "trailing space", r'%d\n', r'%d \n'),
    ("sum-two-integers", "extra line", r'%d\n', r'%d\n\n'),
    ("even-or-odd", "negative odd", "n % 2 == 0", "n % 2 != 1"),
    ("max-of-three", "all negative", "int max = a;", "int max = a < 0 ? 0 : a;"),
    ("leap-year", "century", "y % 4 == 0 && y % 100 != 0", "y % 4 == 0"),
    ("triangle-validity", "degenerate", "a + b > c", "a + b >= c"),
    ("sum-to-n", "off by one", "i <= n", "i < n"),
    ("prime-check", "perfect square", "i * i <= n", "i * i < n"),
    ("count-primes", "right endpoint", "x <= b", "x < b"),
    ("average", "wrong precision", "%.2f", "%.1f"),
    ("average", "integer division", "(double)total / n", "(double)(total / n)"),
    ("array-max-position", "last tie", "a[i] > a[best]", "a[i] >= a[best]"),
    ("array-max-position", "zero based", "best + 1", "best"),
    ("row-maximums", "negative row", "int high = a[i][0];", "int high = a[i][0] < 0 ? 0 : a[i][0];"),
    ("linear-search", "last occurrence", "break;", "continue;"),
    ("word-count", "adjacent spaces", "(i == 0 || s[i - 1] == ' ')", "1"),
    ("student-average", "fraction lost", "total / 3.0", "(double)(total / 3)"),
    ("sheet-count", "odd page", "p / 2 + p % 2", "p / 2"),
    ("lower-bound", "equal threshold", "a[mid] >= x", "a[mid] > x"),
    ("max-subarray", "empty range", "best = a[0]", "best = 0"),
]


def normalize(output: str) -> str:
    """Match src/lib/comparator.ts. Preserve spaces and all but one final LF."""
    return output.replace("\r\n", "\n").replace("\r", "\n").removesuffix("\n")


def differential_cases():
    """Reproducible additional cases, independent of the stored tests and solutions."""
    rng = random.Random(0xC11)
    checks = {}

    def add(slug, stdin, expected):
        cases = checks.setdefault("orig-" + slug, [])
        cases.append((f"oracle-{len(cases) + 1}", f"{stdin}\n", f"{expected}\n"))

    for _ in range(16):
        y, m = rng.randint(1, 9999), rng.randint(1, 12)
        add("month-days", f"{y} {m}", calendar.monthrange(y, m)[1])
        add("leap-year", y, "leap" if calendar.isleap(y) else "common")
        x = rng.randint(1, 10000)
        add("sum-to-n", x, x * (x + 1) // 2)
        sides = [rng.randint(1, 1000) for _ in range(3)]
        add("triangle-validity", " ".join(map(str, sides)), "yes" if sum(sides) > 2 * max(sides) else "no")
        add("median-reading", " ".join(map(str, sides)), sorted(sides)[1])
        position, step = rng.randint(-10000, 10000), rng.randint(1, 100)
        distance = abs(position) - abs(position) % step
        add("signed-division", f"{position} {step}", -distance if position < 0 else distance)
        n = rng.randint(1, 100)
        values = [rng.randint(-20, 20) for _ in range(n)]
        seq = " ".join(map(str, values))
        array = f"{n}\n{seq}"
        add("array-max-position", array, f"{max(values)} {values.index(max(values)) + 1}")
        add("array-min-position", array, f"{min(values)} {values.index(min(values)) + 1}")
        sorted_seq = " ".join(map(str, sorted(values)))
        add("bubble-sort", array, sorted_seq)
        add("array-rotate-left", array, " ".join(map(str, values[1:] + values[:1])))
        add("max-subarray", array, max(sum(values[i:j]) for j in range(1, n + 1) for i in range(j)))
        threshold = rng.randint(-20, 20)
        add("lower-bound", f"{n} {threshold}\n{sorted_seq}", bisect.bisect_left(sorted(values), threshold) + 1)
        add("linear-search", f"{n} {threshold}\n{seq}", values.index(threshold) + 1 if threshold in values else -1)
        line = "".join(rng.choices("aAbcXYz    ", k=rng.randint(0, 100)))
        add("word-count", line, len(line.split()))
        add("string-length", line, len(line))
    return checks


def run_program(binary, stdin):
    return subprocess.run(
        [str(binary)], cwd=binary.parent, input=stdin.encode("utf-8"),
        capture_output=True, timeout=2,
    )


def check(compiler, item, extra, mutations):
    cases = [(t["id"], t["input"], t["expectedOutput"]) for t in item["testCases"]]
    examples = [(f"example-{k}", t["input"], t["output"]) for k, t in enumerate(item["examples"], 1)]
    if not cases or not examples:
        raise ValueError("Missing tests or examples")
    reference = item["referenceSolution"]
    with TemporaryDirectory(prefix="cpath-") as directory:
        work = Path(directory)
        source = work / "program.c"
        binary = work / ("program.exe" if os.name == "nt" else "program")
        for variant, code in [("reference", reference), *mutations]:
            source.write_text(code, encoding="utf-8")
            built = subprocess.run(
                [compiler, *FLAGS, source.name, "-lm", "-o", binary.name], cwd=work,
                env={**os.environ, "TEMP": directory, "TMP": directory, "TMPDIR": directory},
                capture_output=True, timeout=30,
            )
            if built.returncode:
                raise ValueError(f"{variant} compile exit={built.returncode}\n"
                                 f"{(built.stdout + built.stderr).decode('utf-8', 'replace')}")
            for label, stdin, expected in (cases + examples + extra if variant == "reference" else cases):
                result = run_program(binary, stdin)
                actual = result.stdout.decode("utf-8")
                matches = normalize(actual) == normalize(expected)
                if result.returncode or (variant == "reference" and not matches):
                    raise ValueError(f"{variant} {label} exit={result.returncode} input={stdin!r} "
                                     f"expected={expected!r} stdout={actual!r} stderr={result.stderr!r}")
                if not matches:
                    break
            else:
                if variant != "reference":
                    raise ValueError(f"mutant survived: {variant}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--compiler", action="append", choices=["gcc", "clang"])
    parser.add_argument("--jobs", type=int, default=min(6, os.cpu_count() or 1))
    args = parser.parse_args()
    compilers = []
    for name in dict.fromkeys(args.compiler or ["gcc", "clang"]):
        path = shutil.which(name)
        if not path:
            parser.error(f"{name} not found; NOT_VERIFIED. Install {name} or select a local --compiler.")
        compilers.append(path)
    originals = {}
    for path in sorted((ROOT / "src/data").glob("originals*.json")):
        for question in json.loads(path.read_text(encoding="utf-8")):
            qid = question["id"]
            if qid in originals or question["sourceKind"] != "original":
                parser.error(f"{path.name}: duplicate or non-original question {qid}")
            originals[qid] = question
    extra = differential_cases()
    mutations = {}
    for slug, title, before, after in MUTATIONS:
        qid = "orig-" + slug
        source = originals[qid]["referenceSolution"]
        if source.count(before) != 1:
            parser.error(f"Update mutation site {qid} / {title}: {before!r} must occur once")
        mutations.setdefault(qid, []).append((title, source.replace(before, after)))
    if missing := extra.keys() - originals.keys():
        parser.error(f"Missing questions for differential tests: {missing}")
    tests = sum(len(q["testCases"]) for q in originals.values())
    samples = sum(len(q["examples"]) for q in originals.values())
    additional = sum(map(len, extra.values()))
    failed = False
    for compiler in compilers:
        version = subprocess.check_output([compiler, "--version"], text=True).splitlines()[0]
        print(version, " ".join(FLAGS), flush=True)
        errors = 0
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            tasks = {qid: pool.submit(check, compiler, q, extra.get(qid, []), mutations.get(qid, []))
                     for qid, q in originals.items()}
            for qid, task in tasks.items():
                try:
                    task.result()
                except (OSError, ValueError, subprocess.SubprocessError) as error:
                    errors += 1
                    print(f"FAIL {qid}: {error}", file=sys.stderr)
        if errors:
            print(f"FAIL {errors}/{len(originals)} questions", file=sys.stderr)
            failed = True
        else:
            print(f"PASS {len(originals)} originals | {tests} tests | {samples} examples | "
                  f"{additional} additional oracle checks ({len(extra)} tasks) | "
                  f"{len(MUTATIONS)} mutants rejected ({len(mutations)} tasks)", flush=True)
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
