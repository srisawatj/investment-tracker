/* Investment Tracker · Photo home
   Builds the home page from the data the app has already loaded: greeting,
   search, goal photos, shortcuts, profit graph and a photo card per asset.
   It reads the app's data and presses the app's own buttons; it never calls
   the API itself. Goal amounts and the hidden-amounts choice are kept in
   this browser only (localStorage: it-goals, it-hide). */
(() => {
  const TABS = ["overview", "holdings", "sold", "tax", "income", "history", "add"];
  const TITLES = {
    holdings: ["พอร์ต", "สินทรัพย์ที่ถืออยู่ทั้งหมด"], sold: ["ขายแล้ว", "กำไรที่ได้จริงจากการขาย"],
    tax: ["ภาษี", "กองทุนลดหย่อนและวันครบกำหนด"], income: ["รายได้", "ประมาณการภาษีเงินได้"],
    history: ["ประวัติ", "รายการซื้อขายย้อนหลัง"], add: ["เพิ่มรายการ", "บันทึกการซื้อหรือขาย"],
  };
  /* photo and one-line story per asset; anything else falls back by type */
  const KNOWN = {
    "SCBRMS&P500": ["หุ้นใหญ่สหรัฐฯ", "ny"], "NVDA": ["ชิป AI", "chip"],
    "K-TNZ-THAIESG": ["หุ้นไทยลดคาร์บอน", "wind"], "K-ESGSI-THAIESG": ["ตราสารหนี้ภาครัฐไทย", "rail"],
  };
  const TYPE_TH = { "Mutual Fund": "กองทุนรวม", Stock: "หุ้น", ETF: "ETF", Crypto: "คริปโต", Bond: "ตราสารหนี้", Other: "อื่น ๆ" };
  const TAG = { "Thai RMF": "RMF", "Thai ESG": "Thai ESG", "Thai SSF": "SSF", "Thai Provident Fund": "PVD" };
  const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const I = {
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    pie: '<path d="M12 3a9 9 0 1 0 9 9h-9Z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16Z"/>',
    tax: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="m9.5 13.500 5-5M9.500 8.500h.01M14.500 13.500h.01"/>',
    hist: '<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.500"/>',
    go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    find: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    ref: '<path d="M20 11a8 8 0 1 0-.8 4.500M20 5v6h-6"/>',
    eye: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    off: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
  };
  const root = document.documentElement, app = document.getElementById("root");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`);
  const fmt = (v, d = 0) => Math.abs(v || 0).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const sign = (v, d = 0) => (v < 0 ? "−" : v > 0 ? "+" : "") + fmt(v, d);
  const parse = (s) => {
    let m = String(s || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(+m[1], m[2] - 1, +m[3], 12);
    m = String(s || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    return m ? new Date(+m[3], m[2] - 1, +m[1], 12) : null;
  };
  const day = (s, year) => { const d = parse(s); return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}${year ? " " + d.getFullYear() : ""}` : String(s || ""); };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const openTab = (name) => document.querySelectorAll(".tabbar .tab")[TABS.indexOf(name)]?.click();

  /* The app has no public data hook, so read it from the live React tree. */
  const appData = (node) => {
    const key = Object.keys(node).find((k) => k.startsWith("__reactFiber$"));
    let f = key && node[key];
    if (!f) return null;
    while (f.return) f = f.return;
    const stack = [f.stateNode.current];
    while (stack.length) {
      const n = stack.pop();
      if (!n) continue;
      const d = n.memoizedProps?.data;
      if (d?.summary && Array.isArray(d.holdings)) return d;
      stack.push(n.sibling, n.child);
    }
    return null;
  };

  /* ---- hidden amounts ---- */
  let hidden = load("it-hide", false) === true;
  const showHidden = () => {
    root.classList.toggle("hide-money", hidden);
    document.querySelectorAll(".hm-eye, .hm-hide").forEach((b) => {
      const label = hidden ? "แสดงยอดเงิน" : "ซ่อนยอดเงิน";
      if (b.getAttribute("aria-label") === label) return;
      b.setAttribute("aria-label", label); b.innerHTML = ic(hidden ? "off" : "eye");
    });
  };
  const toggleHidden = () => { hidden = !hidden; save("it-hide", hidden); showHidden(); if (home?.isConnected) plot(); };

  /* ---- state for the home page ---- */
  let home = null, data = null, range = 30, picked = null, slide = 0, query = "";
  const $ = (s) => home.querySelector(s);

  const goalList = () => {
    const s = data.summary, saved = load("it-goals", {});
    const cost = s.totalCurrentValue - s.unrealizedPL;
    const own = (id, img, title) => {
      const t = +saved[id] || 0, pct = t ? s.totalCurrentValue / t * 100 : 0;
      return { img, title, go: t ? "แก้เป้าหมาย" : "ตั้งเป้าหมาย", act: () => askGoal(id, title),
        body: t ? `<p>พอร์ตตอนนี้คิดเป็น ${fmt(Math.floor(pct))}% ของเป้าหมาย</p><p class="big m">${fmt(t)} บาท</p><div class="hm-bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`
          : "<p>ยังไม่ได้ตั้งยอดเป้าหมาย</p>" };
    };
    const fund = data.holdings.filter((h) => h.taxCategory === "Thai RMF" || h.taxCategory === "Thai ESG").reduce((t, h) => t + (h.investedCost || 0), 0);
    return [
      { img: "retire", title: "ชีวิตหลังเกษียณ", go: "ดูพอร์ต", act: () => openTab("holdings"),
        body: `<p>พอร์ตตอนนี้</p><p class="big m">${fmt(s.totalCurrentValue)} บาท</p><p class="m">${s.unrealizedPL < 0 ? "ขาดทุน" : "กำไร"} ${fmt(s.unrealizedPL)} บาท (${sign(cost > 0 ? s.unrealizedPL / cost * 100 : 0, 2)}%)</p>` },
      own("travel", "travel", "ทริปในฝัน"),
      own("home", "home", "บ้านของเรา"),
      { img: "tax", title: "เงินคืนภาษี", go: "ดูหน้าภาษี", act: () => openTab("tax"),
        body: `<p>RMF และ Thai ESG ที่ถืออยู่</p><p class="big m">${fmt(fund)} บาท</p>` },
    ];
  };

  const askGoal = (id, title) => {
    const saved = load("it-goals", {}), dlg = document.createElement("dialog");
    dlg.className = "hm-dlg"; dlg.setAttribute("aria-label", "ตั้งเป้าหมาย " + title);
    dlg.innerHTML = `<form method="dialog"><h2>${title}</h2><p>เก็บไว้ในเครื่องนี้เท่านั้น เว้นว่างเพื่อลบเป้าหมาย</p>
      <label class="field"><span>ยอดเป้าหมาย (บาท)</span><input id="goal-amount" type="number" inputmode="decimal" min="0" step="any" value="${+saved[id] || ""}"></label>
      <div class="btn-row"><button class="btn primary" value="ok">บันทึก</button><button class="btn" value="no" formnovalidate>ยกเลิก</button></div></form>`;
    dlg.addEventListener("close", () => {
      if (dlg.returnValue === "ok") {
        const v = +dlg.querySelector("input").value;
        if (v > 0) saved[id] = v; else delete saved[id];
        save("it-goals", saved); if (home?.isConnected) goals();
      }
      dlg.remove();
    });
    document.body.append(dlg); dlg.showModal();
  };

  const goals = () => {
    const list = goalList(), box = $(".hm-hero"), at = slide;
    box.innerHTML = list.map((g, i) => `<div class="hm-goal"><img src="./motion/img/${g.img}.webp" alt="" ${i ? 'loading="lazy"' : ""}><h2>${g.title}</h2>${g.body}<button type="button">${g.go}${ic("go")}</button></div>`).join("");
    box.querySelectorAll("button").forEach((b, i) => (b.onclick = list[i].act));
    const dots = $(".hm-dots"), step = () => box.clientWidth + 10;
    const to = (i) => box.scrollTo({ left: i * step(), behavior: calm.matches ? "auto" : "smooth" });
    dots.innerHTML = list.map((g, i) => `<button type="button" aria-label="${g.title}" aria-current="${i === at}"></button>`).join("");
    [...dots.children].forEach((d, i) => (d.onclick = () => to(i)));
    box.onscroll = () => {
      const i = Math.round(box.scrollLeft / step());
      if (i === slide) return;
      slide = i; [...dots.children].forEach((d, n) => d.setAttribute("aria-current", n === i));
    };
    box.onkeydown = (e) => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (k && e.target === box) { e.preventDefault(); to(Math.max(0, Math.min(list.length - 1, slide + k))); }
    };
    if (at) box.scrollLeft = at * step();
  };

  const cards = () => {
    const q = query.trim().toLowerCase();
    const list = data.holdings.slice().sort((a, b) => b.currentValue - a.currentValue).map((h) => {
      const tax = TAG[h.taxCategory], type = TYPE_TH[h.assetType] || h.assetType || "สินทรัพย์";
      const known = KNOWN[String(h.symbol).toUpperCase()] || [type, tax === "RMF" ? "ny" : tax ? "wind" : "chip"];
      const lots = (data.transactions || []).filter((t) => t.symbol === h.symbol && t.type === "Buy").length;
      return { h, tag: tax || (h.assetType === "Stock" && !h.isThaiFund ? "หุ้น US" : type), story: known[0], img: known[1], lots };
    }).filter((x) => `${x.h.symbol} ${x.h.platform} ${x.tag} ${x.story}`.toLowerCase().includes(q));
    $(".hm-list").innerHTML = list.map(({ h, tag, story, img, lots }) => `<article class="hm-card"><div class="hm-pic"><img src="./motion/img/${img}.webp" alt="" loading="lazy"><span>${esc(tag)}</span></div>
      <div class="hm-info"><h3>${esc(h.symbol)}</h3><strong class="m">${fmt(h.currentValue)} บาท</strong>
      <p>${esc(story)}${h.platform ? " ผ่าน " + esc(h.platform) : ""}</p><p class="${h.pl < 0 ? "loss" : ""}"><span class="m">${sign(h.pl)}</span> (${sign(h.plPercent, 2)}%)</p>
      <dl><div><dt>จำนวนหน่วย</dt><dd class="m">${fmt(h.quantity, h.quantity < 100 ? 4 : 2)}</dd></div><div><dt>ต้นทุนเฉลี่ย</dt><dd class="m">${fmt(h.avgCost, 2)}</dd></div>
      <div><dt>${h.holdingPeriodEnd ? (h.taxCategory === "Thai ESG" && lots > 1 ? "ครบทุกล็อต" : "ครบ 5 ปี") : "ระยะถือ"}</dt><dd>${h.holdingPeriodEnd ? esc(day(h.holdingPeriodEnd, true)) : "ไม่มีกำหนด"}</dd></div></dl></div></article>`).join("")
      || `<p class="hm-none">${data.holdings.length ? "ไม่พบชื่อนี้ในพอร์ต ลองค้นด้วยชื่อย่อ เช่น NVDA" : "ยังไม่มีสินทรัพย์ กดเพิ่มรายการเพื่อบันทึกการซื้อแรก"}</p>`;
  };

  const plot = () => {
    const all = data.daily || [], box = $(".hm-plot"), W = box.clientWidth;
    if (all.length < 2) { box.innerHTML = '<p class="hm-none">ยังมีข้อมูลไม่ถึง 2 วัน</p>'; $(".hm-chg").textContent = ""; $(".hm-rows tbody").innerHTML = ""; return; }
    if (!W) return;
    [...$(".hm-range").children].forEach((b) => b.setAttribute("aria-pressed", +b.dataset.n === range));
    const d = range ? all.slice(-range - 1) : all, v = d.map((r) => +r.pl || 0), e = d.length - 1;
    const H = 190, T = 46, B = 26, hi = Math.max(0, ...v), lo = Math.min(0, ...v), span = hi - lo || 1;
    const x = (i) => 18 + i * (W - 26) / e, y = (n) => T + (hi - n) / span * (H - T - B);
    const money = (n) => (hidden ? "•••••" : sign(n)), diff = v[e] - v[0], s = picked === null ? e : Math.min(picked, e);
    $(".hm-chg").innerHTML = `${diff < 0 ? "ลดลง" : "ดีขึ้น"} <span class="m">${fmt(diff)} บาท</span> ตั้งแต่ ${esc(day(d[0].date))}`;
    const pts = v.map((n, i) => x(i).toFixed(1) + "," + y(n).toFixed(1)).join(" ");
    box.innerHTML = `<svg role="img" aria-label="กราฟกำไรขาดทุนสะสม ${esc(day(d[0].date))} ถึง ${esc(day(d[e].date))}">
      <polygon points="${x(0)},${y(0)} ${pts} ${x(e)},${y(0)}" fill="var(--v-green)" fill-opacity=".12" stroke="none"/>
      <text x="0" y="${y(0) + 4.5}">0</text><line x1="14" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--v-mute)" stroke-width="1" stroke-opacity=".5"/>
      <polyline points="${pts}" stroke="var(--v-green)" stroke-width="2.5"/>
      <line x1="${x(s)}" x2="${x(s)}" y1="${T - 4}" y2="${H - B}" stroke="var(--v-mute)" stroke-width="1"/>
      <circle cx="${x(s)}" cy="${y(v[s])}" r="5" fill="var(--v-green)" stroke="var(--v-card)" stroke-width="2"/>
      <text x="0" y="${H - 4}">${esc(day(d[0].date))}</text><text x="${W}" y="${H - 4}" text-anchor="end">${esc(day(d[e].date))}</text></svg><div class="hm-tip"></div>`;
    const tip = $(".hm-tip"); tip.textContent = `${day(d[s].date)}  ${money(v[s])} บาท`;
    const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, x(s) - w / 2)) + "px";
    box.onpointermove = box.onpointerdown = (ev) => {
      const i = Math.max(0, Math.min(e, Math.round((ev.clientX - box.getBoundingClientRect().left - 18) / ((W - 26) / e))));
      if (i !== picked) { picked = i; plot(); }
    };
    $(".hm-rows tbody").innerHTML = d.slice().reverse().map((r) => `<tr><td>${esc(day(r.date))}</td><td>${money(+r.pl || 0)}</td></tr>`).join("");
  };

  const fill = () => {
    const n = data.daily || [], last = n[n.length - 1], prev = n[n.length - 2], s = data.summary;
    const diff = last && prev ? last.pl - prev.pl : 0, isToday = last && parse(last.date)?.toDateString() === new Date().toDateString();
    $(".hm-day").innerHTML = !last || !prev ? "สรุปพอร์ตของคุณ"
      : `${isToday ? "วันนี้" : esc(day(last.date)) + " "}พอร์ต${Math.round(diff) ? `${diff < 0 ? "ลดลง" : "เพิ่มขึ้น"} <span class="m">${fmt(diff)} บาท</span>` : "เท่าเดิม"}`;
    $(".hm-now").textContent = sign(s.totalPL) + " บาท";
    /* with a month of history or less, "30 วัน" already shows everything */
    $('.hm-range [data-n="0"]').hidden = n.length <= 31;
    if (n.length <= 31 && !range) range = 30;
    const sold = home.parentNode.querySelector(".realized-link"), row = $(".hm-sold");
    row.hidden = !sold;
    if (sold) row.innerHTML = `<span class="m">${esc(sold.children[0].textContent)}</span><b class="m">${esc(sold.children[1].textContent)}</b>`;
    goals(); cards(); plot();
  };

  const build = (screen) => {
    home = document.createElement("div"); home.className = "hm";
    const demo = load("it-api-config", {})?.url === "demo";
    home.innerHTML = `<header class="hm-top"><button type="button" class="hm-round hm-hide"></button>
        <div><h1>สวัสดี Somjate 👋</h1><p class="hm-day"></p>${demo ? '<p>ข้อมูลตัวอย่าง</p>' : ""}</div>
        <button type="button" class="hm-round hm-ref" aria-label="อัปเดตราคาล่าสุด">${ic("ref")}</button></header>
      <label class="hm-find">${ic("find")}<input id="hm-q" type="search" placeholder="ค้นหากองทุนหรือหุ้น" aria-label="ค้นหากองทุนหรือหุ้น" autocomplete="off"></label>
      <section class="hm-goals" aria-label="เป้าหมาย"><div class="hm-hero" tabindex="0"></div><div class="hm-dots"></div></section>
      <div class="hm-quick">${[["plus", "เพิ่มรายการ", "add"], ["pie", "พอร์ต", "holdings"], ["tax", "ภาษี", "tax"], ["hist", "ประวัติ", "history"]].map(([i, t, k]) => `<button type="button" data-go="${k}">${ic(i)}${t}</button>`).join("")}</div>
      <section class="hm-trend" aria-label="กราฟกำไรขาดทุน"><h2>กำไรขาดทุนสะสม</h2><p>รวมหุ้นที่ขายไปแล้ว</p><p class="hm-now m"></p><p class="hm-chg"></p>
        <div class="hm-range"><button type="button" data-n="7">7 วัน</button><button type="button" data-n="30">30 วัน</button><button type="button" data-n="0">ทั้งหมด</button></div>
        <div class="hm-plot"></div>
        <details><summary>ดูตัวเลขรายวัน</summary><div class="hm-rows"><table><thead><tr><th>วันที่</th><th>กำไรขาดทุน (บาท)</th></tr></thead><tbody></tbody></table></div></details>
        <button type="button" class="hm-sold" data-go="sold"></button></section>
      <div class="hm-head"><h2>สินทรัพย์เด่น</h2><button type="button" data-go="holdings">ดูทั้งหมด${ic("go")}</button></div>
      <div class="hm-list"></div>`;
    screen.prepend(home);
    home.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => openTab(b.dataset.go)));
    $(".hm-hide").onclick = toggleHidden;
    $(".hm-ref").onclick = () => document.querySelector(".top .refresh")?.click();
    $(".hm-range").onclick = (e) => { const b = e.target.closest("button"); if (b) { range = +b.dataset.n; picked = null; plot(); } };
    const q = $("#hm-q"); q.value = query;
    q.oninput = () => { query = q.value; cards(); };
    q.onkeydown = (e) => { if (e.key === "Enter") { q.blur(); $(".hm-head").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); } };
    let w = 0;
    new ResizeObserver(() => { const n = $(".hm-plot")?.clientWidth; if (n && n !== w) { w = n; plot(); } }).observe($(".hm-plot"));
  };

  const apply = () => {
    const tabs = [...document.querySelectorAll(".tabbar .tab")];
    const tab = TABS[tabs.findIndex((t) => t.classList.contains("on"))] || "setup";
    if (root.dataset.tab !== tab) root.dataset.tab = tab;
    const first = tabs[0]?.querySelector("span");
    if (first && first.textContent !== "หน้าแรก") first.textContent = "หน้าแรก";
    const top = document.querySelector(".top");
    if (top && !top.querySelector(".hm-eye")) {
      const b = document.createElement("button"); b.type = "button"; b.className = "hm-eye"; b.onclick = toggleHidden; top.append(b);
    }
    const screen = document.querySelector(".content > .screen");
    if (screen && screen.getAttribute("aria-busy") !== "true") {
      if (tab === "overview" && screen.classList.contains("overview")) {
        const d = appData(screen);
        if (d) {
          const fresh = !home || home.parentNode !== screen;
          if (fresh) { slide = 0; picked = null; query = ""; }
          if (fresh || d !== data) { data = d; if (fresh) build(screen); fill(); }
        }
      } else if (TITLES[tab] && !screen.querySelector(":scope > .pg-title")) {
        const t = document.createElement("div"); t.className = "pg-title";
        t.innerHTML = `<h1>${TITLES[tab][0]}</h1><p>${TITLES[tab][1]}</p>`;
        screen.prepend(t);
      }
    }
    const busy = !!document.querySelector(".top .refresh")?.disabled, ref = home?.isConnected && $(".hm-ref");
    if (ref && ref.disabled !== busy) { ref.disabled = busy; ref.setAttribute("aria-busy", busy); }
    showHidden();
  };

  let queued = false;
  new MutationObserver((list) => {
    if (queued || (home && list.every((m) => home.contains(m.target)))) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; apply(); });
  }).observe(app, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "disabled"] });
  apply();
})();
