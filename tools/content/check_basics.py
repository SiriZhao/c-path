"""Check legacy introductory tests with independent specifications.

Recompute test and sample expectations, preserving exact input whitespace.
This check reads no C source to derive answers and writes no files.
"""

import calendar
import json
import math
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def positive_divisors(n):
    return [d for d in range(1, math.isqrt(n) + 1) if n % d == 0]


def sieve(lo, hi):
    composites = {k for p in range(2, hi + 1) for k in range(2 * p, hi + 1, p)}
    return len(set(range(lo, hi + 1)) - composites)


@lru_cache
def fib(n):
    return 1 if n < 3 else fib(n - 1) + fib(n - 2)


SPECS = {
    "orig-hello-world": ([()], lambda: "Hello, C·Path!"),
    "orig-sum-two-integers": ([(3, 5), (-2, 7), (0, 0), (100, -30), (-100000, -100000)], lambda a, b: a + b),
    "orig-sum-three-integers": (
        [(1, 2, 3), (-5, 0, 8), (100, 200, -50), (0, 0, 0), (-100000, 1, 100000), (-100000,) * 3],
        lambda *values: sum(values),
    ),
    "orig-arithmetic-expression": (
        [(2, 3), (-2, 5), (0, 9), (10, 10), (-100, -20), (-1000, 1000), (0, 0)],
        lambda a, b: (a - b) ** 2 + a * b,
    ),
    "orig-celsius-convert": ([0, 100, -40, 36.5, 12.3, -100, -11.2], lambda c: f"{1.8 * c + 32:.1f}"),
    "orig-rectangle-metrics": (
        [(3, 4), (1, 8), (10, 10), (7, 2), (1000, 999), (1, 1)],
        lambda a, b: f"{a * b}\n{a + b + a + b}",
    ),
    "orig-even-or-odd": ([8, -3, 0, 1, 100, -100000, 99999], lambda n: ("even", "odd")[n & 1]),
    "orig-max-of-three": (
        [(3, 9, 5), (-1, -8, -3), (4, 4, 2), (0, 0, 0), (100, -2, 7), (1, 2, 3), (-2, -9, -1)],
        max,
    ),
    "orig-switch-menu": (
        ["a", "s", "x", "A", " ", "7"],
        lambda c: {"a": "add", "s": "subtract"}.get(c, "unknown"),
    ),
    "orig-sign-classification": (
        [-3, 0, 8, -1000000, 1, 1000000],
        lambda n: ("negative", "zero", "positive")[1 + (n > 0) - (n < 0)],
    ),
    "orig-leap-year": (
        [2000, 1900, 2024, 2023, 4, 1, 9999, 2400],
        lambda y: "leap" if calendar.isleap(y) else "common",
    ),
    "orig-score-level": (
        [100, 90, 89, 60, 59, 0, 79, 80],
        lambda s: "DCBA"[sum(s >= k for k in [60, 80, 90])],
    ),
    "orig-triangle-validity": (
        [(3, 4, 5), (1, 2, 3), (5, 5, 9), (2, 2, 5), (10, 6, 8), (5, 2, 2), (1, 8, 7), (1, 1, 1)],
        lambda *sides: "yes" if sum(sides) > 2 * max(sides) else "no",
    ),
    "orig-digit-count": ([0, -1200, 7, 100000, -9, -1000000000, 99, 100], lambda n: len(str(abs(n)))),
    "orig-factorial": ([0, 1, 5, 10, 12, 2], math.factorial),
    "orig-sum-to-n": ([1, 5, 10, 100, 10000, 2], lambda n: n * (n + 1) // 2),
    "orig-multiples-of-n": (
        [3, -2, 0, 7, 100, -10000],
        lambda n: "\n".join(str(sum([n] * i)) for i in range(1, 6)),
    ),
    "orig-count-even": ([1, 2, 10, 11, 100, 100000], lambda n: n // 2),
    "orig-sum-digits": ([0, 12345, 1000, 9, 90807, 1000000000, 999999999], lambda n: sum(map(int, str(n)))),
    "orig-reverse-number": ([0, 1234, 1000, 90807, 56, 1000000000, 199999999], lambda n: int(str(n)[::-1])),
    "orig-gcd": ([(12, 18), (7, 13), (100, 40), (1, 1), (81, 27), (1000000, 200000), (55, 89)], math.gcd),
    "orig-prime-check": (
        [2, 3, 4, 97, 100, 49, 99991, 100000, 15],
        lambda n: "prime" if len(positive_divisors(n)) == 1 else "composite",
    ),
    "orig-count-primes": (
        [(2, 10), (10, 20), (2, 2), (20, 22), (97, 100), (2, 1000), (49, 49), (11, 13)],
        sieve,
    ),
    "orig-fibonacci-term": ([1, 2, 3, 10, 20, 40], fib),
    "orig-power-loop": ([(2, 3), (5, 0), (10, 2), (0, 4), (3, 4), (0, 0), (10, 9)], pow),
    "orig-binary-digits": ([0, 1, 2, 7, 8, 1023, 1024, 1000000000], lambda n: max(1, n.bit_length())),
    "orig-function-absolute": ([-8, 0, 15, -1, 1000, -1000000000, 1000000000], abs),
    "orig-recursive-factorial": ([0, 1, 5, 8, 12, 3], math.factorial),
}


def expected_cases(rows, oracle):
    for row in rows:
        fields = row if isinstance(row, tuple) else (row,)
        stdin = " ".join(str(x) for x in fields) + ("\n" if fields else "")
        yield stdin, f"{oracle(*fields)}\n"


def check():
    actual = {}
    for source in ("originals.json", "originals-phase6.json"):
        for item in json.loads((ROOT / "src/data" / source).read_text(encoding="utf-8")):
            if item["testVersion"] == "foundations-v1":
                if item["id"] in actual:
                    raise ValueError(f"Duplicate original: {item['id']}")
                actual[item["id"]] = item
    if set(actual) != set(SPECS):
        raise ValueError(f"Legacy oracle coverage mismatch: {sorted(set(actual) ^ set(SPECS))}")
    total = 0
    for key, (rows, oracle) in SPECS.items():
        expected = list(expected_cases(rows, oracle))
        question = actual[key]
        tests = [(c["input"], c["expectedOutput"]) for c in question["testCases"]]
        examples = [(e["input"], e["output"]) for e in question["examples"]]
        if tests != expected:
            raise ValueError(f"{key} test mismatch: expected {expected!r}, got {tests!r}")
        if examples != expected[:2]:
            raise ValueError(f"{key} example mismatch: expected {expected[:2]!r}, got {examples!r}")
        total += len(tests)
    print(f"Legacy fundamentals: {len(SPECS)} original tasks, {total} cases matched independent oracles")


if __name__ == "__main__":
    check()
