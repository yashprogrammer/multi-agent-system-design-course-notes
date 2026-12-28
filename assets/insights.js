/* The "Insights" view of a note: the ideas from concepts.js that have their home
   here. A link to #insights/<id> opens one. named(id) gives a page the short line
   "The idea behind it: ..." with a link, also to an idea that lives in another note. */
(() => {
  const me = location.pathname.split("/").pop().replace(".html", "");
  const mine = Object.entries(CONCEPTS).filter(([, c]) => c.home === me);
  window.named = id => {
    const c = CONCEPTS[id];
    return c ? `<span class="named">The idea behind it: <a href="${c.home === me ? "" : c.home + ".html"}#insights/${id}">${c.name}</a>. <q>${c.line}</q></span>` : "";
  };
  const box = document.querySelector('[data-view="insights"]');
  box.classList.add("insights");
  box.innerHTML = `<nav aria-label="Ideas">${mine.map(([id, c]) => `<button type="button" data-i="${id}">${c.name}</button>`).join("")}</nav>
    <article aria-live="polite"></article>`;
  const page = box.querySelector("article");
  let at = 0;
  function show(id) {
    at = Math.max(0, mine.findIndex(([k]) => k === id));
    const c = mine[at][1];
    box.querySelectorAll("[data-i]").forEach((b, i) => b.setAttribute("aria-pressed", i === at));
    page.innerHTML = `<h2>${c.name}</h2><p class="motto"><mark>${c.line}</mark></p>
      <div class="facts"><section class="bad"><h3>Without it</h3><p>${c.without}</p></section>
      <section class="ours"><h3>In our project</h3><p>${c.ours}</p><p><a href="#code/${c.code}">See the code</a></p></section>
      <section class="picture"><h3>Picture this</h3><p>${c.picture}</p></section></div>
      <p class="turn"><button class="plain" type="button" data-turn="-1">Previous</button><button class="plain" type="button" data-turn="1">Next</button><span class="soft">${at + 1} of ${mine.length}</span></p>`;
  }
  const open = id => { history.replaceState(null, "", "#insights/" + id); show(id); };
  box.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.i) return open(b.dataset.i);
    open(mine[(at + +b.dataset.turn + mine.length) % mine.length][0]);
    page.querySelector(`[data-turn="${b.dataset.turn}"]`).focus();
  };
  const read = () => { const [view, id] = location.hash.slice(1).split("/"); if (view === "insights" && id) show(id); };
  addEventListener("hashchange", read);
  show();
  read();
})();
