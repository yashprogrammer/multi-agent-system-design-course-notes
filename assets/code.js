/* The "In the code" view of a note: one block of real code, the lines that do
   the work marked, and an explanation for each. The blocks come from
   code/<note>.js, which check.py copies from the project.

   Two ways to see it:
   Editor       the whole project in StackBlitz, an editor like VS Code that runs
                in the browser. It is somebody else's site and needs internet
   Simple view  only this block, from our own files. Always works

   A link to #code/<id> opens one block. */
(() => {
  const REPO = "yashprogrammer/support-platform-course", PATH = f => (f.file.startsWith("infra/") ? "" : "src/support_platform/") + f.file;
  const github = f => `https://github.com/${REPO}/blob/main/${PATH(f)}#L${f.from}-L${f.to}`;
  const spot = f => `${PATH(f)}:L${f.from}-L${f.to}`;
  const box = document.querySelector('[data-view="code"]');
  box.classList.add("code");
  box.innerHTML = `<div class="code-top"><label class="sr" for="code-pick">Code block</label><select id="code-pick"></select>
    <button class="plain" type="button" data-go="-1">Previous</button><button class="plain" type="button" data-go="1">Next</button>
    <div class="pick code-how" role="group" aria-label="How to show the code"><button type="button" data-how="editor">Editor</button><button type="button" data-how="simple">Simple view</button></div><a target="_blank" rel="noopener"></a></div>
    <p class="code-note" role="status" hidden></p>
    <div class="code-body"><div class="code-lines" tabindex="0" role="group" aria-label="Code"></div>
      <div class="code-vs" hidden><div class="code-frame"><div></div><p class="code-wait" role="status"></p></div>
        <p class="code-credit">The real project, shown by <a href="https://stackblitz.com" target="_blank" rel="noopener">StackBlitz</a>. If you type in it, only your own temporary copy changes. Refresh the page to undo it.</p></div>
      <div class="code-side"><ol class="code-say"></ol><div class="code-defs"><h3>Go to definition</h3><div></div></div></div></div>`;
  const pick = box.querySelector("select"), lines = box.querySelector(".code-lines"), say = box.querySelector(".code-say"), link = box.querySelector(".code-top a");
  CODE.forEach((c, i) => pick.add(new Option(`${i + 1}. ${c.title}`, c.id)));

  const esc = t => t.replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
  const PY = /("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#.*)|\b(def|class|return|if|elif|else|for|in|not|and|or|is|None|True|False|raise|try|except|finally|with|as|while|import|from|continue|break|pass|lambda|async|await|yield)\b/g;
  const CEDAR = /("(?:\\.|[^"\\\n])*")|(\/\/.*)|\b(permit|forbid|when|unless|has|in|principal|action|resource|context)\b/g;
  const colour = (text, rule) => {
    let out = "", at = 0;
    for (const m of text.matchAll(rule)) {
      const kind = m[1] ? "s" : m[2] ? "c" : "k";
      out += esc(text.slice(at, m.index)) + m[0].split("\n").map(t => `<i class="${kind}">${esc(t)}</i>`).join("\n");
      at = m.index + m[0].length;
    }
    return (out + esc(text.slice(at))).split("\n");
  };

  const small = matchMedia("(max-width:900px)"), keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
  const vs = box.querySelector(".code-vs"), frame = box.querySelector(".code-frame"), wait = box.querySelector(".code-wait"), note = box.querySelector(".code-note");
  const defs = box.querySelector(".code-defs");
  let how = keep("code-how") === "simple" ? "simple" : "editor", block = null, place = null, editor = null, shown = "";
  const inEditor = () => how === "editor" && !small.matches;

  /* The editor is loaded once, the first time it is needed. After that it only
     opens another file or other lines, without loading again. */
  function load() {
    wait.hidden = false;
    wait.textContent = "Opening the project. This takes a few seconds.";
    const late = new Promise((_, no) => setTimeout(() => no(new Error("too slow")), 30000));
    const opened = StackBlitzSDK.embedGithubProject(frame.firstElementChild, `${REPO}/tree/main`,
      {openFile: spot(place), view: "editor", theme: "light", height: "100%"});
    shown = spot(place);
    return Promise.race([opened, late]).then(async vm => {
      frame.querySelector("iframe").title = "The project in an editor";
      // It says it is ready a moment too early and scrolls to the wrong place, so ask once more.
      await new Promise(go => setTimeout(go, 1500));
      await vm.editor.openFile(shown = spot(place));
      wait.hidden = true;
      return vm;
    });
  }
  async function openInEditor() {
    if (!navigator.onLine && !editor) return simple();
    try {
      const vm = await (editor ??= load()), want = spot(place);
      if (want === shown) return;
      shown = want;
      await vm.editor.openFile(want);
    } catch {
      editor = null;
      frame.firstElementChild.replaceWith(document.createElement("div"));
      if (inEditor()) simple();
    }
  }
  function simple() {
    how = "simple"; draw();
    note.textContent = "The editor did not open, so this is the simple view. The editor needs internet."; note.hidden = false;
  }

  function draw() {
    const on = inEditor();
    box.classList.toggle("vs", on);
    note.hidden = true;
    lines.hidden = on; vs.hidden = !on;
    box.querySelectorAll("[data-how]").forEach(b => b.setAttribute("aria-pressed", b.dataset.how === how));
    link.href = github(place);
    link.innerHTML = `<code>${place.file}</code>, ${place.from === place.to ? `line ${place.from}` : `lines ${place.from} to ${place.to}`}`;
    defs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.d !== "" && block.defs[b.dataset.d] === place));
    defs.querySelector(".back").hidden = !on || !block.defs.includes(place);
    if (on && !box.hidden) openInEditor();
  }

  function show(id) {
    const n = Math.max(0, CODE.findIndex(c => c.id === id)), c = CODE[n];
    pick.value = c.id;
    block = place = c;
    const html = colour(c.code.map(l => l[1]).join("\n"), c.file.endsWith(".cedar") ? CEDAR : PY);
    let last = c.from - 1;
    lines.innerHTML = c.code.map(([no, text], i) => {
      const m = c.marks.findIndex(x => no >= x.lines[0] && no <= x.lines[1]), first = m >= 0 && no === c.marks[m].lines[0];
      const gap = no > last + 1 ? `<div class="gap">${no - last - 1} ${no - last - 1 === 1 ? "line" : "lines"} not shown</div>` : "";
      last = no;
      const indent = text.length - text.trimStart().length;
      return `${gap}<div class="line${m >= 0 ? " mark" : ""}" ${m >= 0 ? `data-m="${m}"` : ""}><b>${first ? m + 1 : ""}</b><span>${no}</span><code style="padding-left:${indent + 2}ch;text-indent:-${indent + 2}ch">${html[i] || " "}</code></div>`;
    }).join("");
    say.innerHTML = c.marks.map((m, i) => `<li><button type="button" data-m="${i}"><b>${i + 1}</b><span>${m.say} <small>${m.lines[0] === m.lines[1] ? `Line ${m.lines[0]}` : `Lines ${m.lines[0]} to ${m.lines[1]}`}</small></span></button></li>`).join("");
    defs.hidden = !c.defs.length;
    defs.lastElementChild.innerHTML = c.defs.map((d, i) => `<button type="button" data-d="${i}" title="${d.file}, line ${d.from}"><code>${d.name}</code></button>`).join("") + `<button type="button" class="back" data-d="">Back to this block</button>`;
    lines.scrollTop = 0;
    focus(null);
    draw();
  }
  function focus(m) {
    box.classList.toggle("focus", m !== null);
    box.querySelectorAll("[data-m]").forEach(e => e.classList.toggle("on", e.dataset.m === m));
    say.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
  }
  box.querySelector(".code-body").addEventListener("click", e => {
    const hit = e.target.closest("[data-m]");
    if (hit) {
      const m = hit.classList.contains("on") ? null : hit.dataset.m, [from, to] = m === null ? [block.from, block.to] : block.marks[m].lines;
      focus(m);
      place = m === null ? block : {file: block.file, from, to};
      return draw();
    }
    const d = e.target.closest("[data-d]");
    if (!d) return;
    if (!inEditor()) return void window.open(github(block.defs[d.dataset.d]), "_blank", "noopener");
    focus(null);
    place = block.defs[d.dataset.d] || block;
    draw();
  });
  box.querySelectorAll("[data-how]").forEach(b => { b.onclick = () => { how = b.dataset.how; keep("code-how", how); draw(); }; });
  small.addEventListener("change", draw);
  new MutationObserver(() => { if (!box.hidden) draw(); }).observe(box, {attributeFilter: ["hidden"]});
  const open = id => { history.replaceState(null, "", "#code/" + id); show(id); };
  pick.onchange = () => open(pick.value);
  box.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => open(CODE[(pick.selectedIndex + +b.dataset.go + CODE.length) % CODE.length].id); });
  const read = () => { const [view, id] = location.hash.slice(1).split("/"); if (view === "code" && id) show(id); };
  addEventListener("hashchange", read);
  show(CODE[0].id);
  read();
})();
