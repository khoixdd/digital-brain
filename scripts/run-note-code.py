#!/usr/bin/env python3
"""Run every ```python block in the lecture notes and compare its output with the note.

Convention: a block may end with a run of "# ..." comment lines; those lines are the expected
standard output, line by line. Blocks without such a trailing comment only have to run without
error. Usage: python3 scripts/run-note-code.py [files...]   (default: all notes under content/)
"""
import pathlib
import re
import subprocess
import sys

files = [pathlib.Path(a) for a in sys.argv[1:]] or sorted(pathlib.Path("content").rglob("*.md"))
failures = checked = 0
for path in files:
    # Supplementary examples may be fenced inside Markdown callouts.
    body = re.sub(r"^(?:> ?)+", "", path.read_text(encoding="utf8"), flags=re.M)
    for i, block in enumerate(re.findall(r"^```python\n(.*?)^```", body, re.S | re.M)):
        lines = block.rstrip("\n").splitlines()
        expected = []
        while lines and lines[-1].startswith("# "):
            expected.insert(0, lines.pop()[2:])
        run = subprocess.run([sys.executable, "-I", "-c", block], capture_output=True, text=True, timeout=600)
        got = run.stdout.rstrip("\n").splitlines()
        ok = run.returncode == 0 and (not expected or got == expected)
        checked += 1
        if not ok:
            failures += 1
            print(f"FAIL {path} block {i}\n  expected: {expected}\n  got: {got}\n  {run.stderr[-400:]}")
print(f"Ran {checked} Python block(s): {checked - failures} OK, {failures} failed.")
sys.exit(1 if failures else 0)
