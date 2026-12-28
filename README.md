# Multi-agent system design: course notes

Interactive visuals for the course, made for the AgentScale project ([code](https://github.com/yashprogrammer/support-platform-course)).

**Open them here: https://yashprogrammer.github.io/multi-agent-system-design-course-notes/**

They also work without internet: download this repository and open `index.html`.

## How it is organised

| File | What it does |
|---|---|
| `notes.js` | The list of notes: title, module, order, and the code files each one explains |
| `notes/` | One HTML file per note. File names stay the same, so links keep working |
| `assets/` | The shared look, the top bar and the font |
| `assets/concepts.js` | The system design ideas behind the project: name, one line to remember, and the code that does it. Each note shows its own under **Insights** |
| `code/` | The code each note shows. `<note>.json` says which lines to explain; `<note>.js` is copied from the project by `check.py`, never typed |
| `check.py` | Finds broken entries, notes that no longer match the code, and secrets. `uv run check.py --accept <note>` copies the code again, with the place where each name is defined |

To change the order or the module of a note, edit only `notes.js`. `"draft": true` shows a Draft label.

A link can open one view of a note directly, for example `notes/who-may-do-what.html#refund`, or one block of code: `notes/big-picture.html#code/gate`.

The font is Figtree, under the SIL Open Font License (`assets/font-license.txt`). The icons are from [Lucide](https://lucide.dev), under the ISC License (`assets/icons-license.txt`). The editor in the code view is [StackBlitz](https://stackblitz.com); its SDK is under the MIT License (`assets/stackblitz-license.txt`).
