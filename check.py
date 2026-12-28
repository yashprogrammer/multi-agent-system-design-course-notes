# /// script
# dependencies = ["jedi==0.19.2"]
# ///
"""Check the notes before they are published, and copy the code they show.

    uv run check.py                       everything in order? which notes are out of date?
    uv run check.py --accept <note>       this note was compared with today's code

A note names the code files it explains (in notes.js). We keep a fingerprint of
each file in sources.json. When the code changes, the fingerprint no longer
fits, and the note is listed here as out of date.

The code a note shows is never typed by hand. code/<note>.json says which block
and which lines to explain, by their text. --accept copies them, with today's
line numbers, from the main branch of the project into code/<note>.js.

It also finds where the names in a block are defined. jedi, the tool many
editors use for "go to definition", reads the project for that.
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import textwrap

try:
    import jedi
except ImportError:
    sys.exit("Please run it like this: uv run check.py")

HERE = pathlib.Path(__file__).resolve().parent
CODE, PACKAGE = HERE.parent / "support-platform-course", "src/support_platform/"
SECRETS = re.compile(r"\bsk-[\w-]{16,}|\bgsk_\w{16,}|\bAKIA[A-Z0-9]{16}|\bre_\w{16,}|\bgh[pos]_\w{20,}|\bllx-\w{16,}|[\w.+-]+@(?:gmail|outlook|yahoo|icloud)\.\w+")
LOGIN = HERE.parent / "multi-agent-harness" / ".aws-login.json"


def path(file: str) -> str:
    """Where a shown file is in the project. Most are in the package, the AWS setup is not."""
    return file if file.startswith("infra/") else PACKAGE + file


def source(path: str) -> str | None:
    """A file as it is on the project's main branch, whatever is checked out."""
    r = subprocess.run(["git", "-C", str(CODE), "show", f"main:{path}"], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def checkout(folder: str) -> pathlib.Path:
    """The code of the main branch in a folder, so that jedi can read all of it."""
    tar = subprocess.run(["git", "-C", str(CODE), "archive", "main", PACKAGE], capture_output=True, check=True).stdout
    subprocess.run(["tar", "x", "-C", folder], input=tar, check=True)
    return pathlib.Path(folder).resolve() / PACKAGE


def definitions(package: pathlib.Path, block: dict) -> list[dict]:
    """Where the functions, classes and constants used in this block are defined.
    Left out: what the block defines itself, and names with more than one place."""
    if not block["file"].endswith(".py") or block["file"].startswith("infra/"):
        return []
    script = jedi.Script(path=package / block["file"], project=jedi.Project(package.parent.parent, sys_path=[str(package.parent)], smart_sys_path=False))
    shown, found = {no for no, _ in block["code"]}, {}
    for n in script.get_names(all_scopes=True, references=True, definitions=False):
        if n.line not in shown or n.name in found:
            continue
        places = {}
        for d in n.goto(follow_imports=True):
            constant = d.type == "statement" and d.name[0].isupper() and d.parent().type == "module"
            if d.module_path and package in d.module_path.parents and (d.type in ("function", "class", "property") or constant):
                places[d.module_path, d.line] = d
        if len(places) != 1:
            continue
        d, = places.values()
        file, (end, column) = str(d.module_path.relative_to(package)), d.get_definition_end_position()
        end -= column == 0                             # it ends before this line begins
        if file == block["file"] and block["from"] <= d.line <= block["to"]:
            continue
        found[n.name] = {"name": n.name, "file": file, "from": d.line, "to": end if end - d.line < 25 else d.line}
    return list(found.values())


def excerpt(x: dict) -> dict:
    """One block of real code with the lines to explain. Raises if a text is no longer there."""
    text = source(path(x["file"]))
    if text is None:
        raise ValueError(f"{x['file']} does not exist")
    lines = text.split("\n")

    def find(what: str, first: int, last: int, only: bool = False) -> int:
        hits = [i for i in range(first, last + 1) if what in lines[i]]
        if not hits or (only and len(hits) > 1):
            raise ValueError(f"{x['file']}, {x['id']}: {len(hits)} lines with {what!r}")
        return hits[0]

    def both(what, first: int, last: int) -> tuple[int, int]:
        if isinstance(what, str):
            what, _, nth = what.partition("|")         # "text|1" is the first line with this text
            i = find(what, first, last, only=not nth)
            return i, i
        a = find(what[0], first, last)
        return a, find(what[1], a, last)

    start = find(x["from"], 0, len(lines) - 1)
    end = find(x["to"], start, len(lines) - 1)
    skipped = {i for s in x.get("skip", []) for a, b in [both(s, start, end)] for i in range(a, b + 1)}
    marks = [{"lines": [a + 1, b + 1], "say": say} for what, say in x["explain"] for a, b in [both(what, start, end)]]
    if any(i - 1 in skipped for m in marks for i in range(m["lines"][0], m["lines"][1] + 1)):
        raise ValueError(f"{x['id']}: a line is both skipped and explained")
    plain = textwrap.dedent("\n".join(lines[start:end + 1])).split("\n")
    return {**{k: x[k] for k in ("id", "title", "file")}, "from": start + 1, "to": end + 1, "marks": marks,
            "code": [[start + 1 + n, line] for n, line in enumerate(plain) if start + n not in skipped]}


def concepts() -> dict[str, dict]:
    """The ideas in assets/concepts.js: where each one lives and which code it shows."""
    text = (HERE / "assets" / "concepts.js").read_text()
    return {m[1]: {"home": m[2], "code": m[3]} for m in
            re.finditer(r'^ "([\w-]+)": \{home: "([\w-]+)".*?code: "([\w-]+)"\}', text, re.S | re.M)}


def main(package: pathlib.Path) -> int:
    ideas = concepts()
    course = json.loads((HERE / "notes.js").read_text().removeprefix("window.COURSE = ").strip().rstrip(";"))
    kept = HERE / "sources.json"
    seen = json.loads(kept.read_text()) if kept.exists() else {}
    accept, wrong, old = sys.argv[2:] if sys.argv[1:2] == ["--accept"] else [], [], []
    names, modules = [n["file"] for n in course["notes"]], {m["id"] for m in course["modules"]}
    wrong += [f"there is no note called {a}" for a in accept if a not in names]
    wrong += [f"{n} is listed twice" for n in set(names) if names.count(n) > 1]
    wrong += [f"notes/{f.name} is not in notes.js" for f in (HERE / "notes").glob("*.html") if f.stem not in names]
    for n in course["notes"]:
        name = n["file"]
        page, spec, shown = HERE / "notes" / f"{name}.html", HERE / "code" / f"{name}.json", HERE / "code" / f"{name}.js"
        if not page.exists():
            wrong.append(f"notes/{name}.html is missing")
            continue
        if n["module"] not in modules:
            wrong.append(f"{name}: there is no module {n['module']}")
        if not spec.exists():
            wrong.append(f"{name} shows no code: code/{name}.json is missing")
            continue
        blocks = json.loads(spec.read_text())
        try:
            code = "window.CODE = " + json.dumps([{**b, "defs": definitions(package, b)} for b in map(excerpt, blocks)], indent=1, ensure_ascii=False) + ";\n"
        except ValueError as e:
            wrong.append(f"{name}: {e}")
            continue
        text, ids = page.read_text(), {x["id"] for x in blocks}
        links = set(re.findall(r"#code/([\w-]+)", text)) | {c["code"] for c in ideas.values() if c["home"] == name}
        wrong += [f"{name}: links to code/{i}, which does not exist" for i in links - ids]
        wrong += [f"{name}: {f} is shown but not listed in notes.js" for f in
                  sorted({path(x["file"]) for x in blocks} - set(n["sources"]))]
        now = {s: hashlib.sha256(t.encode()).hexdigest()[:16] if (t := source(s)) is not None else "gone" for s in n["sources"]}
        if name in accept:
            seen[name] = now
            shown.write_text(code)
        old += [f"{name}: {s}" for s in now if seen.get(name, {}).get(s) != now[s]]
        if not shown.exists() or shown.read_text() != code:
            old.append(f"{name}: the code it shows")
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
    with tempfile.TemporaryDirectory() as folder:
        sys.exit(main(checkout(folder)))
