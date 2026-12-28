/* The "In the code" view of a note: one block of real code, the lines that do
   the work marked, and an explanation for each. The blocks come from
   code/<note>.js, which check.py copies from the project.

   A link to #code/<id> opens one block. */
(() => {
  const REPO = "https://github.com/yashprogrammer/support-platform-course/blob/main/src/support_platform/";
  const box = document.querySelector('[data-view="code"]');
  box.classList.add("code");
  box.innerHTML = `<div class="code-top"><label class="sr" for="code-pick">Code block</label><select id="code-pick"></select>
    <button class="plain" type="button" data-go="-1">Previous</button><button class="plain" type="button" data-go="1">Next</button><a target="_blank" rel="noopener"></a></div>
    <div class="code-body"><div class="code-lines" tabindex="0" role="group" aria-label="Code"></div><ol class="code-say"></ol></div>`;
  const pick = box.querySelector("select"), lines = box.querySelector(".code-lines"), say = box.querySelector(".code-say"), link = box.querySelector("a");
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

  function show(id) {
    const n = Math.max(0, CODE.findIndex(c => c.id === id)), c = CODE[n];
    pick.value = c.id;
    link.href = `${REPO}${c.file}#L${c.from}-L${c.to}`;
    link.innerHTML = `<code>${c.file}</code>, lines ${c.from} to ${c.to}`;
    const html = colour(c.code.map(l => l[1]).join("\n"), c.file.endsWith(".cedar") ? CEDAR : PY);
    let last = c.from - 1;
    lines.innerHTML = c.code.map(([no, text], i) => {
      const m = c.marks.findIndex(x => no >= x.lines[0] && no <= x.lines[1]), first = m >= 0 && no === c.marks[m].lines[0];
      const gap = no > last + 1 ? `<div class="gap">${no - last - 1} ${no - last - 1 === 1 ? "line" : "lines"} not shown</div>` : "";
      last = no;
      const indent = text.length - text.trimStart().length;
      return `${gap}<div class="line${m >= 0 ? " mark" : ""}" ${m >= 0 ? `data-m="${m}"` : ""}><b>${first ? m + 1 : ""}</b><span>${no}</span><code style="padding-left:${indent + 2}ch;text-indent:-${indent + 2}ch">${html[i] || " "}</code></div>`;
    }).join("");
    say.innerHTML = c.marks.map((m, i) => `<li><button type="button" data-m="${i}"><b>${i + 1}</b><span>${m.say}</span></button></li>`).join("");
    lines.scrollTop = 0;
    focus(null);
  }
  function focus(m) {
    box.classList.toggle("focus", m !== null);
    box.querySelectorAll("[data-m]").forEach(e => e.classList.toggle("on", e.dataset.m === m));
    say.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
  }
  box.querySelector(".code-body").addEventListener("click", e => {
    const hit = e.target.closest("[data-m]");
    if (hit) focus(hit.classList.contains("on") ? null : hit.dataset.m);
  });
  const open = id => { history.replaceState(null, "", "#code/" + id); show(id); };
  pick.onchange = () => open(pick.value);
  box.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => open(CODE[(pick.selectedIndex + +b.dataset.go + CODE.length) % CODE.length].id); });
  const read = () => { const [view, id] = location.hash.slice(1).split("/"); if (view === "code" && id) show(id); };
  addEventListener("hashchange", read);
  show(CODE[0].id);
  read();
})();
