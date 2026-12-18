"""Run published programs as individual files after check-remote.mjs --export."""

import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path


# Name, compile command (if any), run command. No shell expansion.
TOOLCHAINS = {
    "cobol": ("main.cob", ["cobc", "-free", "-x", "-o", "main", "main.cob"], ["./main"]),
    "pascal": ("main.pas", ["fpc", "-omain", "main.pas"], ["./main"]),
    "d": ("main.d", ["ldc2", "-of=main", "main.d"], ["./main"]),
    "lisp": ("main.lisp", [], ["sbcl", "--script", "main.lisp"]),
    "erlang": ("main.escript", [], ["escript", "main.escript"]),
    "nim": ("main.nim", ["nim", "c", "--hints:off", "main.nim"], ["./main"]),
    "zig": ("main.zig", ["zig", "build-exe", "main.zig"], ["./main"]),
    "perl": ("main.pl", [], ["perl", "main.pl"]),
    "bash": ("main.sh", [], ["bash", "main.sh"]),
    "lua": ("main.lua", [], ["lua", "main.lua"]),
    "r": ("main.R", [], ["Rscript", "--vanilla", "main.R"]),
    "julia": ("main.jl", [], ["julia", "--startup-file=no", "main.jl"]),
    "haskell": ("Main.hs", [], ["runghc", "Main.hs"]),
    "ocaml": ("main.ml", [], ["ocaml", "main.ml"]),
    "fortran": ("main.f90", ["gfortran", "-o", "main", "main.f90"], ["./main"]),
}


def run(language, projects_only=False):
    path = Path(".qa-artifact/fixtures") / language / "standalone.json"
    items = json.loads(path.read_text(encoding="utf-8"))
    if projects_only:
        items = [item for item in items if item["id"].startswith("project-")]
    filename, compile_cmd, execute_cmd = TOOLCHAINS[language]
    tests, negatives = 0, 0
    with tempfile.TemporaryDirectory(prefix="codetrail-") as root:
        for case in items:
            task = case["id"]
            folder = Path(root) / task
            folder.mkdir()
            (folder / filename).write_bytes(case["program"].encode("utf-8"))
            for command in (compile_cmd, execute_cmd):
                if not command:
                    continue
                # Windows resolves a relative executable against the parent working
                # directory even when cwd points to a different example.
                actual = command
                if os.name == "nt" and command == ["./main"]:
                    actual = [str((folder / "main.exe").resolve())]
                result = subprocess.run(
                    actual,
                    input="".join(case["inputs"]) if command == execute_cmd else "",
                    cwd=folder,
                    text=True,
                    encoding="utf-8",
                    capture_output=True,
                    timeout=120,
                )
                if result.returncode:
                    raise RuntimeError(f"{task}: {result.stdout}\n{result.stderr}")
            outputs = result.stdout.removesuffix("\n").split("\n")
            if case.get("negative"):
                if len(outputs) != 1 or not outputs[0].lstrip("-").isdigit() or outputs == case["outputs"]:
                    raise AssertionError(f"{task}: fault not reproduced, {outputs!r}")
                negatives += 1
            else:
                if outputs != case["outputs"]:
                    raise AssertionError(f"{task}: expected {case['outputs']!r}, got {outputs!r}")
                tests += len(outputs)
    if not tests:
        raise ValueError(f"Missing checks for {language}")
    print(f"{language} PASS {len(items)} programs, {tests} results, {negatives} reproduced bugs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("languages", nargs="+", choices=TOOLCHAINS)
    parser.add_argument("--projects", action="store_true")
    options = parser.parse_args()
    for name in options.languages:
        run(name, options.projects)
