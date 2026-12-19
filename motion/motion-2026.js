/* Investment Tracker · Motion 2026 layer
   Tags the current tab, marks bento tiles and list items for the
   scroll-driven CSS, adds the parallax sky, progress bar and the
   marquee on the "ขายแล้ว" tab. Falls back to IntersectionObserver
   where CSS scroll timelines are not supported. */
(() => {
  const TABS = ["overview", "holdings", "sold", "tax", "income", "history", "add"];
  const ITEM_SEL = [
    ".holdings > *", ".funds > *", ".tx-list > li", ".sale-list > li",
    ".save-list > li", ".plat > li", ".cat-grid > *", ".ded-group",
    ".steps > .step", ".grid2 > .field", ".strip > *", ".tbl tbody tr",
    ".label-card .facts > div", ".it-row"
  ].join(",");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const native = CSS.supports && CSS.supports("animation-timeline: view()");
  const root = document.documentElement;

  // sky + progress bar
  const sky = document.createElement("div");
  sky.className = "mo-sky"; sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = "<i></i><i></i><i></i>";
  const bar = document.createElement("div");
  bar.className = "mo-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.prepend(sky, bar);

  if (!native) {
    root.classList.add("mo-io");
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = scrollY, max = Math.max(1, root.scrollHeight - innerHeight);
        sky.style.setProperty("--mo-y", y);
        bar.style.setProperty("--mo-p", Math.min(1, y / max));
        ticking = false;
      });
    }, { passive: true });
  }

  const io = native || reduce ? null : new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("mo-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  const mark = (el, cls, i) => {
    if (el.classList.contains(cls)) return;
    el.classList.add(cls);
    el.style.setProperty("--mo-i", i % 6);
    if (io) io.observe(el);
  };

  const marquee = (screen) => {
    if (screen.querySelector(".mo-marquee")) return;
    const v = screen.querySelector(".worth-value");
    const pl = screen.querySelector(".worth-pl");
    if (!v) return;
    const words = [
      "ขายแล้ว " + v.textContent.trim(),
      ...(pl ? [...pl.childNodes].map((c) => c.textContent.trim()) : []),
      "กำไรที่รับรู้แล้ว", "Realized P/L"
    ].filter(Boolean);
    const m = document.createElement("div");
    m.className = "mo-marquee"; m.setAttribute("aria-hidden", "true");
    const row = document.createElement("div");
    for (let k = 0; k < 2; k++) words.forEach((w) => { const s = document.createElement("span"); s.textContent = w; row.append(s); });
    m.append(row);
    screen.querySelector(":scope > .worth")?.after(m);
  };

  const NAMES = ["ภาพรวม", "พอร์ต", "ขายแล้ว", "ภาษี", "รายได้", "ประวัติ", "เพิ่ม"];
  const title = (screen, idx) => {
    if (screen.querySelector(":scope > .th-title")) return;
    const t = document.createElement("div");
    t.className = "th-title"; t.setAttribute("aria-hidden", "true");
    const b = document.createElement("b"); b.textContent = NAMES[idx] || NAMES[0];
    const meta = document.createElement("span");
    const em = document.createElement("em"); em.textContent = String(idx + 1).padStart(2, "0") + " / 07";
    meta.append(em, new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" }));
    t.append(b, meta);
    screen.prepend(t);
  };

  const ticker = (screen) => {
    if (screen.querySelector(".mo-marquee")) return;
    const rows = [...screen.querySelectorAll(".funds > *")];
    if (!rows.length) return;
    const words = rows.map((r) => {
      const name = r.querySelector("b, strong, .name, .sym")?.textContent || r.textContent.split(/\s{2,}|\n/)[0];
      const chip = r.querySelector(".chip")?.textContent || "";
      return (name.trim().slice(0, 24) + " " + chip.trim()).trim();
    }).filter(Boolean);
    if (!words.length) return;
    const m = document.createElement("div");
    m.className = "mo-marquee alt"; m.setAttribute("aria-hidden", "true");
    const row = document.createElement("div");
    for (let k = 0; k < 3; k++) words.forEach((w) => { const s = document.createElement("span"); s.textContent = w; row.append(s); });
    m.append(row);
    (screen.querySelector(":scope > .organiser") || screen.querySelector(":scope > .worth"))?.after(m);
  };

  const scan = () => {
    const on = document.querySelector(".tabbar .tab.on");
    const idx = on ? [...on.parentNode.children].indexOf(on) : -1;
    const tab = TABS[idx] || "overview";
    if (root.dataset.tab !== tab) root.dataset.tab = tab;
    const screen = document.querySelector(".content > .screen");
    if (!screen || screen.getAttribute("aria-busy") === "true") return;
    title(screen, Math.max(0, idx));
    if (tab === "overview") ticker(screen);
    if (reduce) return;
    let n = 0;
    [...screen.children].forEach((c) => {
      if (c.classList.contains("cols") || c.classList.contains("organiser")) {
        [...c.children].forEach((g) => mark(g, "mo-tile", n++));
      } else if (!c.classList.contains("mo-marquee") && !c.classList.contains("th-title")) {
        mark(c, "mo-tile", n++);
      }
    });
    screen.querySelectorAll(ITEM_SEL).forEach((el, i) => mark(el, "mo-item", i));
    if (tab === "sold") marquee(screen);
  };

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }).observe(document.getElementById("root") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  scan();
})();
