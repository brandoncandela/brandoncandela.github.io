/* Investigator case: a short, three-decision walkthrough shared by every tool on this site.
   Usage: <script src="/assets/case/case.js" data-case="slug" data-after=".selector" defer></script>
   Progress is kept only in this browser. Nothing is sent anywhere. */
(() => {
  const me = document.currentScript, base = me.src.replace(/case\.js.*$/, ""), slug = me.dataset.case, KEY = "bc-cases";
  const h = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k === "class" ? n.className = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : v != null && n.setAttribute(k, v);
    n.append(...kids.filter((x) => x != null)); return n;
  };
  const log = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (id, hit, of) => { try { localStorage.setItem(KEY, JSON.stringify({ ...log(), [id]: { hit, of } })); } catch { /* storage is optional */ } };
  const css = h("link", { rel: "stylesheet", href: base + "case.css" });
  const styled = new Promise((r) => { css.onload = css.onerror = r; }); document.head.append(css);
  const data = h("script", { src: base + "cases.js" });
  data.onload = () => styled.then(() => (slug ? tool() : docket()));
  document.head.append(data);

  // Portfolio list: mark finished cases and show the count.
  function docket() {
    const done = log(), ids = Object.keys(window.BC_CASES), n = ids.filter((i) => done[i]).length;
    document.querySelectorAll("[data-docket]").forEach((a) => {
      const r = done[a.dataset.docket]; if (r) a.querySelector(".bc-status").textContent = `Closed \u00b7 ${r.hit} of ${r.of} matched`;
    });
    const c = document.querySelector("[data-docket-count]"); if (c && n) c.textContent = `${n} of ${ids.length} cases closed`;
  }

  function tool() {
    const C = window.BC_CASES[slug], anchor = me.dataset.after && document.querySelector(me.dataset.after); if (!C) return;
    const auto = me.dataset.theme === "auto" ? " bc-auto" : "";
    const note = h("span", { class: "bc-note" }), btn = h("button", { type: "button", class: "bc-btn", onclick: open }, "Open the case");
    const strip = h("aside", { class: "bc-strip" + (anchor ? " bc-in" : "") + auto, "aria-label": "Investigator case" },
      h("div", {}, h("strong", {}, C.title), h("p", {}, C.role + " Three decisions.")), h("div", { class: "bc-side" }, btn, note));
    anchor ? anchor.after(strip) : document.body.prepend(strip);
    const status = () => { const r = log()[slug]; note.textContent = r ? `Closed: ${r.hit} of ${r.of} matched` : ""; btn.textContent = r ? "Reopen the case" : "Open the case"; };
    status();
    const dlg = h("dialog", { class: "bc-dlg" + auto, "aria-labelledby": "bc-h" }); document.body.append(dlg);
    dlg.addEventListener("close", () => { status(); btn.focus({ preventScroll: true }); });
    let step, calls, opened;
    function open() { step = 0; calls = []; opened = C.d.map(() => new Set()); draw(); if (!dlg.open) dlg.showModal(); focus(); }
    const focus = () => { dlg.scrollTop = 0; dlg.querySelector("#bc-h").focus(); };
    const rail = () => h("ol", { class: "bc-rail", "aria-label": "Progress" }, ...C.d.map((d, i) => h("li", { "aria-current": i === step ? "step" : null },
      h("span", {}, `Decision ${i + 1}`), h("small", {}, calls[i] == null ? (i === step ? "Open" : "Pending") : calls[i] === d.a ? "Matches key" : "Differs from key"))));
    const top = () => h("div", { class: "bc-top" }, h("span", {}, C.name), h("button", { type: "button", class: "bc-x", onclick: () => dlg.close() }, "Close"));

    function draw() {
      if (step === C.d.length) return closing();
      const d = C.d[step], made = calls[step] != null;
      const facts = h("dl", { class: "bc-facts" }, ...d.f.map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v))));
      const exhibits = h("div", { class: "bc-ex" }, h("h3", {}, d.x.length > 1 ? "Evidence you can open" : "Evidence you can open first"), ...d.x.map(([t, b], i) => {
        const el = h("details", {}, h("summary", {}, t), h("p", {}, b)); el.open = opened[step].has(i) || made;
        el.addEventListener("toggle", () => { if (el.open && calls[step] == null) opened[step].add(i); }); return el;
      }));
      const opts = h("div", { class: "bc-opts", role: "group", "aria-label": "Your decision" }, ...d.o.map((t, i) => {
        const cls = made ? (i === d.a ? " bc-key" : i === calls[step] ? " bc-mine" : " bc-dim") : "";
        const tag = made ? (i === d.a ? (i === calls[step] ? "Your call, matches the key" : "Answer key") : i === calls[step] ? "Your call" : "") : "";
        return h("button", { type: "button", class: "bc-opt" + cls, disabled: made ? "" : null, onclick: () => { calls[step] = i; draw(); dlg.querySelector(".bc-why").focus(); } }, h("span", {}, t), tag ? h("small", {}, tag) : null);
      }));
      const why = made ? h("div", { class: "bc-why", tabindex: "-1", role: "status" },
        h("strong", {}, calls[step] === d.a ? "The evidence supports your call." : "The evidence points elsewhere."), h("p", {}, d.w),
        h("button", { type: "button", class: "bc-btn", onclick: () => { step++; draw(); focus(); } }, step + 1 < C.d.length ? "Next decision" : "Close the case")) : null;
      dlg.replaceChildren(top(), rail(), h("div", { class: "bc-body" }, h("h2", { id: "bc-h", tabindex: "-1" }, d.q), d.quote ? h("blockquote", {}, d.quote) : null, facts, exhibits, opts, why));
      if (why) why.scrollIntoView({ block: "nearest" });
    }

    function closing() {
      const hit = calls.filter((c, i) => c === C.d[i].a).length, of = C.d.length; save(slug, hit, of);
      const seen = opened.reduce((n, s) => n + s.size, 0), all = C.d.reduce((n, d) => n + d.x.length, 0);
      const done = log(), ids = Object.keys(window.BC_CASES), from = ids.indexOf(slug), nextId = [...ids.slice(from + 1), ...ids.slice(0, from)].find((i) => !done[i]);
      const next = nextId && window.BC_CASES[nextId];
      dlg.replaceChildren(top(), rail(), h("div", { class: "bc-body" }, h("h2", { id: "bc-h", tabindex: "-1" }, "Case closed"),
        h("p", { class: "bc-sum" }, `Your calls matched the answer key on ${hit} of ${of}. You opened ${seen} of ${all} pieces of evidence before deciding.`),
        h("ol", { class: "bc-memo" }, ...C.d.map((d, i) => h("li", {}, h("span", {}, d.q), h("b", {}, d.o[d.a]), calls[i] === d.a ? null : h("small", {}, "You chose: " + d.o[calls[i]])))),
        h("div", { class: "bc-end" }, next ? h("a", { class: "bc-btn", href: next.url + "?case=1" }, "Next case: " + next.title) : h("a", { class: "bc-btn", href: "/#cases" }, "All cases closed. Back to the list"),
          h("button", { type: "button", class: "bc-link", onclick: () => dlg.close() }, "Explore this tool"),
          h("a", { class: "bc-link", href: "mailto:Brandon.d.candela@gmail.com?subject=" + encodeURIComponent("Your portfolio: " + C.name) }, "Email Brandon")),
        h("p", { class: "bc-fine" }, "A training exercise, not compliance advice. Customers and cases are fictional unless marked as public data. Your progress stays in this browser.")));
    }
    if (new URLSearchParams(location.search).get("case")) open();
  }
})();
