/* Investment Tracker · Café bento helpers
   Gives each tile a colour tone (data-tone), adds the outlined drawings
   (a day/night shopfront on the overview, small icons in tiles), a page
   title on the other tabs, and plays a short roll-in on numbers.
   Text and decoration only: no data is read or changed. */
(() => {
  const NAMES = ["ภาพรวม", "พอร์ต", "ขายแล้ว", "ภาษี", "รายได้", "ประวัติ", "เพิ่มรายการ"];
  const SUBS = ["สรุปพอร์ตการลงทุนของคุณ", "สินทรัพย์ที่ถืออยู่ทั้งหมด", "กำไรที่รับรู้แล้วจากการขาย", "กองทุนลดหย่อนและวันครบกำหนด", "ประมาณการภาษีเงินได้", "รายการซื้อขายย้อนหลัง", "บันทึกการซื้อหรือขาย"];
  const TONES = [
    ["ink", "yellow", "sky", "coral", "mint", "board", "cream", "sky", "coral"],
    ["cream", "mint", "sky"],
    ["ink", "yellow", "mint", "sky", "cream", "coral", "mint"],
    ["board", "yellow", "cream", "sky", "coral"],
    ["yellow", "mint", "sky", "coral", "cream", "mint", "sky", "cream", "coral"],
    ["cream", "mint", "sky", "yellow", "coral"],
    ["cream"],
  ];
  /* which drawing goes on which tile, by tile position */
  const ICONS = [
    { 1: "coins", 2: "plant", 3: "receipt", 5: "clock" },
    { 0: "plant" },
    { 1: "receipt", 2: "coins", 3: "plant" },
    { 0: "plant", 1: "coins" },
    { 1: "coins", 2: "receipt", 3: "plant" },
    { 0: "receipt" },
    { 0: "cup" },
  ];
  const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? "สวัสดีตอนเช้า" : h < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
  };
  const today = () => new Date().toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const svg = (markup, cls, vb) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}" aria-hidden="true">${markup}</svg>`;
    return t.content.firstChild;
  };
  const O = 'stroke="#2b1d18" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  /* ---- shopfront scene, 480 x 220 ---- */
  const bulbs = Array.from({ length: 11 }, (_, i) => {
    const x = 14 + i * 45, y = 26 + Math.sin((i / 10) * Math.PI) * 16;
    return `<circle class="bulb" cx="${x}" cy="${y + 7}" r="5.5" ${O.replace('3"', '2"')}/>`;
  }).join("");
  const stripes = Array.from({ length: 8 }, (_, i) =>
    `<rect x="${118 + i * 30.5}" y="92" width="30.5" height="24" fill="${i % 2 ? "#fff" : "#e8452c"}"/>` +
    `<path d="M${118 + i * 30.5} 116 a15.25 13 0 0 0 30.5 0z" fill="${i % 2 ? "#fff" : "#e8452c"}" ${O}/>`).join("");
  const SCENE = `
    <rect class="sky" width="480" height="220"/>
    <circle class="sun" cx="420" cy="46" r="20" ${O}/>
    <g class="moon"><circle cx="420" cy="46" r="18" fill="#f3ead2" ${O}/><circle cx="428" cy="40" r="15" fill="#26335c"/></g>
    <circle class="star" cx="60" cy="58" r="2"/><circle class="star" cx="250" cy="20" r="1.8" style="animation-delay:-1s"/>
    <circle class="star" cx="350" cy="64" r="2.2" style="animation-delay:-2s"/><circle class="star" cx="160" cy="48" r="1.6" style="animation-delay:-.5s"/>
    <path class="cloud" d="M40 70 h56 a14 14 0 0 0 -16 -18 a18 18 0 0 0 -32 4 a12 12 0 0 0 -8 14z" fill="#fff" ${O.replace('3"', '2.5"')}/>
    <rect x="14" y="98" width="86" height="122" fill="#e6d3bf" ${O}/>
    <rect class="bg-win" x="28" y="114" width="18" height="18" ${O.replace('3"', '2"')}/><rect class="bg-win" x="66" y="114" width="18" height="18" ${O.replace('3"', '2"')}/>
    <rect class="bg-win" x="28" y="148" width="18" height="18" ${O.replace('3"', '2"')}/><rect class="bg-win" x="66" y="148" width="18" height="18" ${O.replace('3"', '2"')}/>
    <rect x="394" y="88" width="76" height="132" fill="#d9c4ae" ${O}/>
    <rect class="bg-win" x="408" y="104" width="18" height="22" ${O.replace('3"', '2"')}/><rect class="bg-win" x="440" y="104" width="18" height="22" ${O.replace('3"', '2"')}/>
    <rect class="bg-win" x="408" y="142" width="18" height="22" ${O.replace('3"', '2"')}/>
    <path d="M0 28 Q240 64 480 28" fill="none" ${O.replace('3"', '2"')}/>${bulbs}
    <rect x="114" y="76" width="252" height="138" fill="#2f6b4a" ${O}/>
    <rect x="134" y="50" width="212" height="38" rx="8" fill="#f7c64a" ${O}/>
    <text x="240" y="76" text-anchor="middle" font-family="Anuphan, DM Sans, sans-serif" font-weight="700" font-size="21" fill="#2b1d18">พอร์ตของฉัน</text>
    <rect x="118" y="92" width="244" height="24" fill="none" ${O}/>${stripes}
    <rect class="win-lit" x="132" y="128" width="132" height="70" rx="4" ${O}/>
    <path d="M170 140 h22 M210 150 h40" stroke="#2b1d18" stroke-width="2.5"/>
    <rect x="214" y="160" width="12" height="14" rx="2" fill="#a9d6ef" ${O.replace('3"', '2"')}/><rect x="230" y="156" width="12" height="18" rx="2" fill="#f7c64a" ${O.replace('3"', '2"')}/>
    <path d="M206 174 h44" ${O}/>
    <g class="cat">
      <path class="tail" d="M184 192 q22 -2 18 -22" fill="none" stroke="#2b1d18" stroke-width="7" stroke-linecap="round"/>
      <path class="tail" d="M184 192 q22 -2 18 -22" fill="none" stroke="#f2a24a" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="168" cy="182" rx="17" ry="16" fill="#f2a24a" ${O}/>
      <path d="M152 152 l4 -14 l9 9 z M184 152 l-4 -14 l-9 9 z" fill="#f2a24a" ${O}/>
      <circle cx="168" cy="160" r="15" fill="#f2a24a" ${O}/>
      <ellipse cx="168" cy="166" rx="7" ry="5" fill="#fff"/>
      <ellipse class="eye" cx="162" cy="158" rx="2.2" ry="3" fill="#2b1d18"/><ellipse class="eye" cx="174" cy="158" rx="2.2" ry="3" fill="#2b1d18"/>
      <path d="M166 164 h4 l-2 2z" fill="#2b1d18"/>
    </g>
    <path d="M128 198 h140" ${O}/>
    <rect x="282" y="128" width="62" height="86" fill="#e8452c" ${O}/>
    <circle cx="334" cy="172" r="3" fill="#2b1d18"/>
    <path d="M298 128 l15 -0 M313 128 v6" stroke="#2b1d18" stroke-width="2"/>
    <g class="day-only"><rect x="290" y="134" width="46" height="20" rx="5" fill="#fff" ${O.replace('3"', '2.5"')}/>
      <text x="313" y="149" text-anchor="middle" font-family="Anuphan, sans-serif" font-weight="700" font-size="13" fill="#1d7a4a">เปิด</text></g>
    <g class="night-only"><rect x="290" y="134" width="46" height="20" rx="5" fill="#fff" ${O.replace('3"', '2.5"')}/>
      <text x="313" y="149" text-anchor="middle" font-family="Anuphan, sans-serif" font-weight="700" font-size="13" fill="#e8452c">ปิด</text></g>
    <path d="M366 196 h22 l-4 20 h-14z" fill="#e8452c" ${O}/>
    <path d="M377 196 v-20" ${O}/>
    <circle cx="377" cy="166" r="14" fill="#5fb37f" ${O}/>
    <circle class="coin" cx="371" cy="162" r="4" fill="#f7c64a" stroke="#2b1d18" stroke-width="2"/><circle cx="383" cy="168" r="4" fill="#f7c64a" stroke="#2b1d18" stroke-width="2"/>
    <rect x="0" y="212" width="480" height="8" fill="#e9dcc8" ${O}/>`;

  /* ---- small drawings, 48 x 48 ---- */
  const S = 'stroke="#2b1d18" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  const ICON = {
    coins: `<rect x="11" y="12" width="26" height="31" rx="7" fill="#e9f5fb" ${S}/><rect x="14" y="6" width="20" height="7" rx="2" fill="#6fb8e2" ${S}/>
      <circle class="coin" cx="19" cy="34" r="5" fill="#f7c64a" ${S}/><circle class="coin" cx="29" cy="35" r="5" fill="#f7c64a" ${S} style="animation-delay:.08s"/><circle class="coin" cx="24" cy="26" r="5" fill="#f7c64a" ${S} style="animation-delay:.16s"/>`,
    plant: `<path class="drop" d="M37 4 q3 4 0 6 q-3 -2 0 -6z" fill="#6fb8e2" ${S}/>
      <path d="M24 30 v-12" ${S}/><path d="M24 22 q-12 -2 -13 -12 q11 0 13 12z" fill="#5fb37f" ${S}/><path d="M24 18 q10 -4 13 -12 q-12 1 -13 12z" fill="#7cc79a" ${S}/>
      <path d="M13 30 h22 l-3 14 h-16z" fill="#e8452c" ${S}/>`,
    receipt: `<path d="M12 5 h24 v38 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3z" fill="#fff" ${S}/>
      <path d="M17 13 h14 M17 19 h10 M17 25 h14" stroke="#2b1d18" stroke-width="2" stroke-linecap="round"/>
      <g transform="rotate(-14 26 33)"><rect x="17" y="28" width="18" height="9" rx="2" fill="none" stroke="#e8452c" stroke-width="2"/>
      <text x="26" y="35" text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="800" font-size="6.5" fill="#e8452c">PAID</text></g>`,
    clock: `<circle cx="24" cy="24" r="19" fill="#fff" ${S}/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M24 7.5 v3" stroke="#2b1d18" stroke-width="${i % 3 ? 1.5 : 2.5}" transform="rotate(${i * 30} 24 24)"/>`).join("")}
      <path class="hand h" d="M24 24 v-9" stroke="#2b1d18" stroke-width="3" stroke-linecap="round"/>
      <path class="hand m" d="M24 24 v-14" stroke="#e8452c" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="2.2" fill="#2b1d18"/>`,
    cup: `<path class="steam" d="M18 4 q-3 4 0 7 q3 3 0 7 M27 4 q-3 4 0 7 q3 3 0 7" fill="none" stroke="#2b1d18" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 22 h28 v8 a12 12 0 0 1 -12 12 h-4 a12 12 0 0 1 -12 -12z" fill="#fff" ${S}/><path d="M36 25 h3 a5 5 0 0 1 0 10 h-4" fill="none" ${S}/>
      <ellipse cx="22" cy="24" rx="10" ry="2" fill="#8a5a3c"/>`,
  };

  const setClock = (root) => {
    const d = new Date(), m = d.getMinutes(), h = (d.getHours() % 12) + m / 60;
    root.querySelectorAll(".cf-ico .hand.h").forEach((p) => (p.style.transform = `rotate(${h * 30}deg)`));
    root.querySelectorAll(".cf-ico .hand.m").forEach((p) => (p.style.transform = `rotate(${m * 6}deg)`));
  };
  const setNight = () => document.querySelectorAll(".cf-shop").forEach((s) => s.classList.toggle("night", isNight()));
  const pop = (node) => { node.classList.remove("pop"); void node.getBoundingClientRect(); node.classList.add("pop"); setTimeout(() => node.classList.remove("pop"), 800); };

  const tilesOf = (screen) => {
    const out = [];
    for (const c of screen.children) {
      if (c.matches(".ta-crumb, .cf-shop, .toolbar")) continue;
      if (c.matches(".organiser, .cols")) out.push(...c.children); else out.push(c);
    }
    return out.filter((t) => t.matches(".panel, .label-card, .worth, .cell, .tax-due, .setup-card"));
  };

  const rolled = new WeakSet();
  const apply = () => {
    const on = document.querySelector(".tabbar .tab.on");
    const idx = on ? [...on.parentNode.children].indexOf(on) : 0;
    const screen = document.querySelector(".content > .screen");
    if (!screen || screen.getAttribute("aria-busy") === "true") return;

    if (idx === 0) {
      if (!screen.querySelector(":scope > .cf-shop")) {
        const w = el("div", "cf-shop");
        const scene = svg(SCENE, "cf-scene", "0 0 480 220");
        scene.setAttribute("preserveAspectRatio", "xMidYMax slice");
        const cat = scene.querySelector(".cat");
        cat.addEventListener("click", () => pop(cat));
        const hi = el("div", "cf-hi");
        const t = el("div");
        t.append(el("b", null, greet() + " 👋"), el("small", null, "ลงทุนสม่ำเสมอ เติบโตทุกปี"));
        hi.append(t, el("span", "cf-date", today()));
        w.append(scene, hi);
        screen.prepend(w);
        setNight();
      }
    } else if (!screen.querySelector(":scope > .ta-crumb")) {
      const c = el("div", "ta-crumb");
      const left = el("div");
      left.append(el("h1", null, NAMES[idx] || ""));
      if (SUBS[idx]) left.append(el("span", null, SUBS[idx]));
      c.append(left, el("span", null, NAMES[idx] || ""));
      screen.prepend(c);
    }

    const tones = TONES[idx] || TONES[5], icons = ICONS[idx] || {};
    tilesOf(screen).forEach((t, i) => {
      const tone = t.matches(".label-card") ? "board" : tones[i % tones.length];
      if (t.dataset.tone !== tone) t.dataset.tone = tone;
      const name = icons[i];
      if (name && !t.querySelector(":scope > .cf-ico")) {
        const box = el("span", "cf-ico");
        box.append(svg(ICON[name], "", "0 0 48 48"));
        box.addEventListener("click", (e) => { e.stopPropagation(); pop(box); });
        t.append(box);
        t.classList.add("has-ico");
        if (name === "clock") setClock(t);
      }
    });

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      screen.querySelectorAll(".worth-value, .hero-value, .cell-v, .cat-v").forEach((n, i) => {
        if (rolled.has(n)) return;
        rolled.add(n);
        n.style.animationDelay = Math.min(i * 70, 420) + "ms";
        n.classList.add("cf-roll");
      });
    }
  };

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; apply(); });
  }).observe(document.getElementById("root") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  setInterval(() => { setNight(); setClock(document); }, 30000);
  apply();
})();
