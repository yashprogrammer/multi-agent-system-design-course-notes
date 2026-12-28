"""Check the notes before they are published.

    python3 check.py                       everything in order? which notes are out of date?
    python3 check.py --accept <note>       this note was compared with today's code

A note names the code files it explains (in notes.js). We keep a fingerprint of
each file in sources.json. When the code changes, the fingerprint no longer
fits, and the note is listed here as out of date.
"""
import hashlib
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
CODE = HERE.parent / "support-platform-course"
SECRETS = re.compile(r"\bsk-[\w-]{16,}|\bgsk_\w{16,}|\bAKIA[A-Z0-9]{16}|\bre_\w{16,}|\bgh[pos]_\w{20,}|\bllx-\w{16,}|[\w.+-]+@(?:gmail|outlook|yahoo|icloud)\.\w+")
LOGIN = HERE.parent / "multi-agent-harness" / ".aws-login.json"


def main() -> int:
    course = json.loads((HERE / "notes.js").read_text().removeprefix("window.COURSE = ").strip().rstrip(";"))
    kept = HERE / "sources.json"
    seen = json.loads(kept.read_text()) if kept.exists() else {}
    accept, wrong, old = sys.argv[2:] if sys.argv[1:2] == ["--accept"] else [], [], []
    names, modules = [n["file"] for n in course["notes"]], {m["id"] for m in course["modules"]}
    wrong += [f"there is no note called {a}" for a in accept if a not in names]
    wrong += [f"{n} is listed twice" for n in set(names) if names.count(n) > 1]
    wrong += [f"notes/{f.name} is not in notes.js" for f in (HERE / "notes").glob("*.html") if f.stem not in names]
    for n in course["notes"]:
        if not (HERE / "notes" / f"{n['file']}.html").exists():
            wrong.append(f"notes/{n['file']}.html is missing")
        if n["module"] not in modules:
            wrong.append(f"{n['file']}: there is no module {n['module']}")
        now = {s: hashlib.sha256((CODE / s).read_bytes()).hexdigest()[:16] if (CODE / s).exists() else "gone" for s in n["sources"]}
        if n["file"] in accept:
            seen[n["file"]] = now
        old += [f"{n['file']}: {s}" for s in now if seen.get(n["file"], {}).get(s) != now[s]]
    password = json.loads(LOGIN.read_text())["password"] if LOGIN.exists() else None
    for f in HERE.rglob("*"):
        if f.is_file() and ".git" not in f.relative_to(HERE).parts and f.suffix in {".html", ".js", ".css", ".md", ".json", ".py", ".svg"}:
            text = f.read_text()
            if SECRETS.search(text) or (password and password in text):
                wrong.append(f"{f.relative_to(HERE)} contains a key, a password or a private email address")
    if accept and not wrong:
        kept.write_text(json.dumps(seen, indent=2, sort_keys=True) + "\n")
    print("\n".join([*(f"WRONG  {w}" for w in wrong), *(f"CHANGED  {o}" for o in old)]) or f"{len(names)} note(s), all in order")
    return 1 if wrong or old else 0


if __name__ == "__main__":
    sys.exit(main())
