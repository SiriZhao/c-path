"""Check all fixed algorithm examples, answers and samples against native Python."""

import contextlib
import io
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
subprocess.run(["node", "tools/catalog.mjs"], check=True, cwd=ROOT)
folder = ROOT / "src/data/generated"


def read(name):
    return json.loads((folder / (name + ".json")).read_text(encoding="utf-8"))


pack = read("pack-dsa")
count = 0
for lesson in pack["chapters"]:
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        exec(compile(lesson["example"], lesson["id"], "exec"), {})
    assert output.getvalue().rstrip() == lesson["expected"], (
        lesson["id"],
        output.getvalue(),
    )
problems = read("tasks-dsa")
errors = []
solutions = {}
for task in problems:
    source = pack["references"][task["id"]].split("for line in sys.stdin:")[0]
    namespace = {}
    exec(compile(source, task["id"], "exec"), namespace)
    solutions[task["id"].removeprefix("dsa-")] = namespace["solve"]
    for test in task["testCases"]:
        a = list(map(int, test["input"].split()))
        actual = namespace["solve"](a)
        count += 1
        if str(actual) + "\n" != test["expectedOutput"]:
            errors.append(
                (
                    task["id"],
                    test["input"].strip(),
                    test["expectedOutput"].strip(),
                    actual,
                )
            )
if errors:
    raise AssertionError(errors)
print(
    f"{len(pack['chapters'])} lessons, {len(problems)} problems, {count} test cases passed"
)

# Independent small-input oracles. Fixed seed keeps regressions reproducible.
from random import Random
from math import gcd, isqrt
from itertools import combinations, product
from collections import Counter

rng = Random(20261218)
covered = Counter()
fixtures = {}


def check(name, a, expected):
    actual = solutions[name](list(a))
    assert actual == expected, (name, a, expected, actual)
    covered[name] += 1
    fixtures.setdefault('dsa-' + name, []).append({
        'input': ' '.join(str(x) for x in a) + '\n',
        'expectedOutput': str(expected) + '\n'
    })


for _ in range(80):
    n = rng.randint(1, 8)
    k = rng.randint(1, n)
    a = [rng.randint(-4, 4) for i in range(n)]
    b = [abs(x) for x in a]
    positive = [x + 1 for x in b]
    bits = [x % 2 for x in a]
    sorted_a = sorted(a)
    spans = [a[i:j] for i in range(n) for j in range(i + 1, n + 1)]
    pairs = [(i, j) for i, j in combinations(range(n), 2)]
    check("slice", [0, k - 1, *a], sum(a[:k]))
    check("pivot", a, next((i for i in range(n) if sum(a[:i]) == sum(a[i + 1 :])), -1))
    check(
        "equal-bits",
        bits,
        max(
            [0]
            + [
                j - i
                for i in range(n)
                for j in range(i + 1, n + 1)
                if sum(bits[i:j]) * 2 == j - i
            ]
        ),
    )
    check("target-sum", [k, *a], sum(sum(s) == k for s in spans))
    check("mirror", a, int(a == a[::-1]))
    check(
        "two-sum", [k, *sorted_a], int(any(x + y == k for x, y in combinations(a, 2)))
    )
    check("fixed", [k, *a], max(sum(s) for s in spans if len(s) == k))
    check(
        "minimum-span",
        [k, *positive],
        min(
            (
                len(s)
                for i in range(n)
                for j in range(i + 1, n + 1)
                if sum(s := positive[i:j]) >= k
            ),
            default=0,
        ),
    )
    check("at-most", [k, *a], max(len(s) for s in spans if len(set(s)) <= k))
    check("lower", [k, *sorted_a], sum(x < k for x in a))
    check("copies", [k, *sorted_a], a.count(k))
    check("rotation", [(i + k) % n for i in range(n)], (n - k) % n)
    check("swaps", a, sum(x < max(a[:i]) for i, x in enumerate(a) if i))
    check("stable", [k, *a], sorted(range(n), key=lambda i: -a[i])[k - 1])
    check("merge-rank", [k, k, *sorted(a[:k]), *sorted(a[k:])], sorted_a[k - 1])
    check("inversions", a, sum(a[i] > a[j] for i, j in pairs))
    check("repeat", a, next((i for i, x in enumerate(a) if x in a[:i]), -1))
    check("intersection", [k, *a], len(set(a[:k]) & set(a[k:])))
    check("bags", [k, *a], int(sorted(a[:k]) == sorted(a[k:])))
    check("nearby", [k, *a], int(any(j - i <= k and a[i] == a[j] for i, j in pairs)))
    check(
        "consecutive",
        a,
        max(
            w for w in range(1, n + 1) if any(set(range(x, x + w)) <= set(a) for x in a)
        ),
    )
    check(
        "warm",
        a,
        max(
            next((j - i for j in range(i + 1, n) if a[j] > x), 0)
            for i, x in enumerate(a)
        ),
    )
    check("histogram", b, max(min(map(abs, s)) * len(s) for s in spans))
    check("maxima", [k, *a], sum(max(s) for s in spans if len(s) == k))
    check(
        "shortest-signed",
        [k, *a],
        min((len(s) for s in spans if sum(s) >= k), default=-1),
    )
    links = [rng.randrange(-1, n) for i in range(n)]
    path = []
    u = 0
    while u != -1 and u not in path:
        path.append(u)
        u = links[u]
    check("entry", links, u)
    check("cycle-size", links, 0 if u == -1 else len(path) - path.index(u))
    check("runs", b, 1 + sum(x != y for x, y in zip(b, b[1:])))
    check("anagram", b, int(sum(x % 2 for x in Counter(b).values()) <= 1))
    check("border", a, max([0] + [i for i in range(1, n) if a[:i] == a[-i:]]))
    check("find-all", [k, *b[:k], *b], sum(b[i : i + k] == b[:k] for i in range(n)))
    check("kth", [k, *a], sorted_a[-k])
    check("heap-check", a, int(all(a[(i - 1) // 2] <= a[i] for i in range(1, n))))
    check("power", [k, n], pow(k, n, 10007))
    masks = list(product((0, 1), repeat=n))
    check(
        "subset",
        [k, *positive],
        sum(sum(x * y for x, y in zip(positive, m)) == k for m in masks),
    )
    check(
        "gas",
        a,
        next(
            (
                i
                for i in range(n)
                if all(sum((a[i:] + a[:i])[:j]) >= 0 for j in range(1, n + 1))
            ),
            -1,
        ),
    )
    check(
        "spaced",
        a,
        max(
            sum(x * y for x, y in zip(a, m))
            for m in masks
            if n == 1 or not any(m[i] and m[i - 1] for i in range(n))
        ),
    )
    check(
        "lis",
        a,
        max(
            len(s)
            for m in masks
            if (s := [x for x, y in zip(a, m) if y]) == sorted(set(s))
        ),
    )
    check(
        "knapsack",
        [k, *[y for x, w in zip(positive, b) for y in (x, w)]],
        max(
            sum(x * y for x, y in zip(b, m))
            for m in masks
            if sum(x * y for x, y in zip(positive, m)) <= k
        ),
    )
    check("rank-pairs", a, sum(a[i] > 2 * a[j] for i, j in pairs))
    check("gcd-all", positive, gcd(*positive))
    check("mod-power", [n, k, positive[0]], pow(n, k, positive[0]))
    add = [n]
    assign = [n]
    sums = [0] * n
    current = [0] * n
    left = right = 0
    for _ in range(24):
        i = rng.randint(1, n)
        if rng.randrange(2):
            x = rng.randint(-9, 9)
            op = [1, i, x]
            sums[i - 1] += x
            current[i - 1] = x
        else:
            j = rng.randint(i, n)
            op = [2, i, j]
            left += sum(sums[i - 1 : j])
            right += max(current[i - 1 : j])
        add += op
        assign += op
    check("fenwick", add, left)
    check("segment", assign, right)
    # Exhaustive reachability and coloring for small, disconnected multigraphs.
    edges = [(rng.randrange(n), rng.randrange(n)) for i in range(n + 1)]
    graph = [n, *[x for edge in edges for x in edge]]
    check(
        "two-colors",
        graph,
        int(any(all(m[i] != m[j] for i, j in edges) for m in masks)),
    )

    def reach(start, edges):
        group = {start}
        for _ in range(n):
            group |= {v for u, v in edges if u in group}
        return group

    check("reachable", graph, len(reach(0, edges)))
    both = edges + [(y, x) for x, y in edges]
    sets = {frozenset(reach(i, both)) for i in range(n)}
    check("largest-group", graph, max(map(len, sets)))
    check("components", graph, len(sets))
    weighted = [(u, v, rng.randrange(2)) for u, v in edges]
    weighted_graph = [n, *[x for triple in weighted for x in triple]]
    paths = [0] + [100] * (n - 1)
    for _ in range(n):
        for u, v, w in weighted:
            paths[v] = min(paths[v], paths[u] + w)
    for name in ["dijkstra", "zero-one"]:
        check(name, weighted_graph, paths[-1] if paths[-1] < 100 else -1)
    costs = []
    for selected in combinations(weighted, n - 1):
        pairs = [(u, v) for u, v, w in selected]
        if len(reach(0, pairs + [(v, u) for u, v in pairs])) == n:
            costs.append(sum(w for u, v, w in selected))
    check("mst", weighted_graph, min(costs, default=-1))
for x in range(1, 257):
    check("root", [x], isqrt(x))
    check("popcount", [x], x.bit_count())
    check("prefix-blocks", [x], x.bit_count())
    check("lowbit", [x], max(2**i for i in range(9) if x % (2**i) == 0))


# Use a different representation or a deliberately exhaustive small-case
# computation for each family. No expected value comes from the solution.
from functools import cache
from itertools import permutations
from math import comb
import sys


def flatten(rows):
    return [x for row in rows for x in row]


@cache
def rope_cost(parts):
    if len(parts) <= 1:
        return 0
    return min(
        parts[i] + parts[j] + rope_cost(tuple(sorted(
            [v for k, v in enumerate(parts) if k not in (i, j)] + [parts[i] + parts[j]]
        )))
        for i, j in combinations(range(len(parts)), 2)
    )


@cache
def boats(limit, parts):
    if not parts:
        return 0
    choices = [boats(limit, parts[1:])]
    for i in range(1, len(parts)):
        if parts[0] + parts[i] <= limit:
            choices.append(boats(limit, parts[1:i] + parts[i + 1:]))
    return 1 + min(choices)


def distances(n, edges):
    table = [[0 if i == j else float('inf') for j in range(n)] for i in range(n)]
    for u, v, w in edges:
        table[u][v] = min(table[u][v], w)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                table[i][j] = min(table[i][j], table[i][k] + table[k][j])
    return table


def reachable(start, links):
    found = {start}
    while True:
        new = {v for u, v in links if u in found}
        if new <= found:
            return found
        found |= new


def subsequences(items):
    return {seq for k in range(len(items) + 1) for seq in combinations(items, k)}


def nested(symbols):
    # Reduce adjacent pairs until no more cancellations are possible.
    data = list(symbols)
    while data:
        match = next((i for i in range(len(data) - 1)
                      if data[i] > 0 and data[i] == -data[i + 1]), None)
        if match is None:
            return 0
        del data[match:match + 2]
    return 1


for _ in range(80):
    n = rng.randint(1, 7)
    positive = [rng.randint(1, 7) for _ in range(n)]
    k = rng.randint(1, n + 1)
    visits = []
    for _ in range(n):
        l = rng.randrange(n)
        visits.append((l, rng.randrange(l, n), rng.randint(1, 5)))
    check("overlap", [n, *flatten(visits)],
          max(sum(w for l, r, w in visits if l <= i <= r) for i in range(n)))
    # Enumerate every partition into at most k nonempty days.
    check("capacity", [k, *positive], min(
        max(sum(positive[l:r]) for l, r in zip((0, *cuts), (*cuts, n)))
        for size in range(min(n, k)) for cuts in combinations(range(1, n), size)
    ))
    ranges = [(l, r) for l, r, _ in visits]
    points = {i for l, r in ranges for i in range(l * 2, r * 2 + 1)}
    check("intervals", flatten(ranges), sum(x - 1 not in points for x in points))

    ops = [rng.choice([0, 0, 0, 1, 2, 3]) for _ in range(n)]
    stack, queue = [], []
    for x in ops:
        if x:
            stack.append(x)
            queue.append(x)
        elif queue:
            queue.pop(0)
            stack.pop()
    check("undo", ops, stack[-1] if stack else -1)
    check("tickets", ops, queue[0] if queue else -1)
    capacity = rng.randrange(4)
    seats = [False] * capacity
    refused = 0
    for x in ops:
        if x and False in seats:
            seats[seats.index(False)] = True
        elif x:
            refused += 1
        elif True in seats:
            seats[seats.index(True)] = False
    check("capacity-queue", [capacity, *map(lambda v:int(bool(v)), ops)], refused)
    signs = [rng.choice([1, -1, 2, -2]) for _ in range(2*n)]
    check("brackets", signs, nested(signs))
    check("brackets", [*positive, *[-x for x in reversed(positive)]], 1)
    postfix = [positive[0]]
    value = positive[0]
    for x in positive[1:]:
        op = rng.choice([-1, -2, -3])
        postfix += [x, op]
        value = {-1:value+x, -2:value-x, -3:value*x}[op]
    check("postfix", postfix, value)
    seats = list(range(1, n + 1))
    i = 0
    while len(seats) > 1:
        i = (i + k - 1) % len(seats)
        seats.pop(i)
    check("circle", [n, k], seats[0])

    path = [0] + rng.sample(range(1, n), rng.randrange(n))
    links = [-1] * n
    for u, v in zip(path, path[1:]):
        links[u] = v
    check("chain-size", links, len(path))
    check("tail-k", [k, *links], path[-k] if k <= len(path) else -1)
    pos = rng.randrange(len(path))
    check("reverse-link", [path[pos], *links], path[pos - 1] if pos else -1)
    words = [tuple(rng.randrange(1, 4) for _ in range(rng.randint(1, 4))) for _ in range(n)]
    check("trie", flatten([(*w, 0) for w in words]),
          len({w[:j] for w in words for j in range(len(w) + 1)}))

    tree = [rng.choice([-1, 0, 1, 3, 4]) for _ in range(n)]
    for i in range(1, n):
        if tree[(i - 1) // 2] < 0:
            tree[i] = -1
    nodes = [i for i in range(n) if tree[i] >= 0]
    parent_nodes = {(i - 1) // 2 for i in nodes if i > 0}
    levels = Counter((i + 1).bit_length() for i in nodes)
    check("leaves", tree, len(set(nodes) - parent_nodes))
    check("height", tree, max(levels, default=0))
    check("tree-width", tree, max(levels.values(), default=0))

    def walk(i):
        if i not in nodes:
            return []
        return walk(2*i+1) + [tree[i]] + walk(2*i+2)

    order = walk(0)
    check("bst", tree, int(order == sorted(set(order))))
    tree_edges = [(i, (i - 1) // 2, 1) for i in nodes if i]
    table = distances(n, tree_edges + [(v, u, w) for u, v, w in tree_edges])
    check("diameter", tree, max((table[i][j] for i in nodes for j in nodes), default=0))

    stones = positive[:]
    while len(stones) >= 2:
        stones.sort()
        diff = stones.pop() - stones.pop()
        if diff:
            stones.append(diff)
    check("stones", positive, sum(stones))
    free = [0] * k
    for duration in positive:
        free[free.index(min(free))] += duration
    check("servers", [k, *positive], max(free))
    check("ropes", positive, rope_cost(tuple(sorted(positive))))

    meetings = [(l, r + 1) for l, r in ranges]
    check("meetings", flatten(meetings), max(
        len(group) for size in range(n + 1) for group in combinations(meetings, size)
        if all(r <= x or y <= l for (l,r), (x,y) in combinations(group, 2))
    ))
    limit = max(positive) + rng.randrange(5)
    check("boats", [limit, *positive], boats(limit, tuple(positive)))
    jumps = [x - 1 for x in positive]
    check("jump", jumps, int(n - 1 in reachable(
        0, [(i, j) for i in range(n) for j in range(i + 1, min(n, i + jumps[i] + 1))]
    )))
    coins = sorted(set(positive))
    target = rng.randrange(11)
    counts = [sum(xs) for xs in product(*(range(target//c+1) for c in coins))
              if sum(x*c for x,c in zip(xs,coins)) == target]
    check("coins", [target, *coins], min(counts, default=-1))
    check("coin-combos", [target, *coins], len(counts))
    digits = [rng.choice([0, 1, 2, 6, 7]) for _ in range(n)]
    ways = 0
    for cuts in product([0, 1], repeat=n-1):
        starts = [0] + [j+1 for j, cut in enumerate(cuts) if cut] + [n]
        if all(digits[l] and int(''.join(map(str, digits[l:r]))) <= 26
               for l,r in zip(starts, starts[1:])):
            ways += 1
    check("decode", digits, ways)

    rows, cols = rng.randint(1, 4), rng.randint(1, 4)
    grid = [rng.randrange(7) for _ in range(rows*cols)]
    costs = []
    for down in combinations(range(rows+cols-2), rows-1):
        pos, cost = 0, grid[0]
        for i in range(rows+cols-2):
            pos += cols if i in down else 1
            cost += grid[pos]
        costs.append(cost)
    check("grid-cost", [rows, cols, *grid], min(costs))
    land = {i for i,x in enumerate(grid) if x % 2}
    links = [(i,j) for i in land for j in land if
             abs(i//cols-j//cols) + abs(i%cols-j%cols) == 1]
    check("islands", [rows, cols, *[x%2 for x in grid]],
          len({frozenset(reachable(i, links)) for i in land}))
    first = tuple(rng.randrange(3) for _ in range(rng.randrange(6)))
    second = tuple(rng.randrange(3) for _ in range(rng.randrange(6)))
    seqs = [len(first), *first, *second]
    check("lcs", seqs, max(map(len, subsequences(first) & subsequences(second))))

    def edit(s, t):
        if not s or not t:
            return len(s) + len(t)
        if s[0] == t[0]:
            return edit(s[1:], t[1:])
        return 1 + min(edit(s[1:], t), edit(s, t[1:]), edit(s[1:], t[1:]))

    check("edit", seqs, edit(first, second))
    edges = [(rng.randrange(n), rng.randrange(n)) for _ in range(n)]
    graph = [n, *flatten(edges)]
    both = edges + [(v, u) for u, v in edges]
    hops = distances(n, [(u, v, 1) for u, v in both])[0][-1]
    check("hops", graph, -1 if hops == float('inf') else hops)
    check("prerequisites", graph, int(any(
        all(order.index(u) < order.index(v) for u,v in edges)
        for order in permutations(range(n))
    )))
    check("cycle-edge", graph, next((j+1 for j,(u,v) in enumerate(edges)
          if v in reachable(u, edges[:j] + [(y,x) for x,y in edges[:j]])), 0))
    weighted = [(u,v,rng.randrange(7)) for u,v in edges]
    weighted_graph = [n, *flatten(weighted)]
    table = distances(n, weighted + [(v,u,w) for u,v,w in weighted])
    diameter = max(map(max, table))
    check("network-diameter", weighted_graph, -1 if diameter == float("inf") else diameter)
    check("threshold", weighted_graph, next((level for level in range(7) if n-1 in reachable(
        0, [(x,y) for u,v,w in weighted if w<=level for x,y in ((u,v),(v,u))]
    )), -1))
    dag = [(i,i+1,rng.randrange(-5,6)) for i in range(n-1)]
    dag += [(u,v,rng.randrange(-5,6)) for u,v in edges if u < v]
    check("dag-cost", [n, *flatten(dag)], distances(n, dag)[0][-1])
    budget = rng.randint(1, 4)
    arcs = [(0, n-1, rng.randrange(-5,6))] + [(u,v,rng.randrange(-5,6)) for u,v in edges]

    def walk_costs(u, depth):
        if u == n-1:
            yield 0
        if depth:
            for start,v,w in arcs:
                if start == u:
                    for cost in walk_costs(v, depth-1):
                        yield w+cost

    check("edge-budget", [n, budget, *flatten(arcs)], min(walk_costs(0, budget)))
    unique = rng.randrange(11)
    values = [unique] + rng.sample([x for x in range(11) if x != unique], n)*2
    rng.shuffle(values)
    check("lonely", values, unique)

for n in range(11):
    check("balanced", [n], comb(2*n,n)//(n+1))
for n in range(1, 9):
    check("arrange", [n], sum(all(i!=x for i,x in enumerate(p)) for p in permutations(range(n))))
    check("queens", [n], sum(len({i+x for i,x in enumerate(p)}) == n ==
          len({i-x for i,x in enumerate(p)}) for p in permutations(range(n))))
for n in range(46):
    check("stairs", [n], sum(comb(n-i, i) for i in range(n//2+1)))
optimal = [0]
for n in range(201):
    if n:
        optimal.append(1+min(optimal[n-c] for c in [1, 5, 10, 20] if c<=n))
    check("change-greedy", [n], optimal[n])
    check("sieve", [n], sum(all(x%d for d in range(2, isqrt(x)+1)) for x in range(2,n+1)))

assert set(covered) == set(solutions), sorted(set(solutions) - set(covered))
print(f"{sum(covered.values())} independent checks over {len(covered)} algorithms passed")
if "--export" in sys.argv:
    out = ROOT / ".qa-artifact" / "algorithm-cases.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(fixtures, separators=(",", ":")), encoding="utf-8")
