/* Shared by every note: the top bar, the views and full screen.
   A note is one or more <section class="stage" data-view="id" data-name="Name">.
   The last one is always the code: data-view="code", filled by code.js. */
(() => {
  const me = location.pathname.split("/").pop().replace(".html", "");
  const note = COURSE.notes.find(n => n.file === me) || {title: me};
  document.title = `${note.title} · ${COURSE.title}`;
  const bar = document.createElement("header");
  bar.className = "topbar";
  bar.innerHTML = `<a class="home" href="../index.html" aria-label="All notes"><img src="../assets/logo.svg" alt=""></a><h1></h1><div class="pick" role="group" aria-label="Views"></div><button class="plain" type="button">Full screen</button>`;
  bar.querySelector("h1").textContent = note.title;
  document.body.prepend(bar);

  const views = [...document.querySelectorAll("[data-view]")], pick = bar.querySelector(".pick");
  const show = id => {
    const now = views.find(v => v.dataset.view === id.split("/")[0]) || views[0];
    views.forEach(v => { v.hidden = v !== now; });
    [...pick.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.to === now.dataset.view));
  };
  views.forEach(v => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.to = v.dataset.view; b.textContent = v.dataset.name;
    b.onclick = () => { history.replaceState(null, "", "#" + v.dataset.view); show(v.dataset.view); };
    pick.append(b);
  });
  pick.hidden = views.length < 2;
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));

  const full = bar.querySelector(".plain");
  full.hidden = !document.documentElement.requestFullscreen;
  full.onclick = () => document.documentElement.requestFullscreen();
})();
