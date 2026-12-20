/* Investment Tracker · Dashboard style helpers
   Adds the welcome banner (overview), a page title with breadcrumb
   (other tabs) and icons on the stat tiles. Text only, no data changes. */
(() => {
  const NAMES = ["ภาพรวม", "พอร์ต", "ขายแล้ว", "ภาษี", "รายได้", "ประวัติ", "เพิ่มรายการ"];
  const SUBS = ["", "สินทรัพย์ที่ถืออยู่ทั้งหมด", "กำไรที่รับรู้แล้วจากการขาย", "กองทุนลดหย่อนและวันครบกำหนด", "ประมาณการภาษีเงินได้", "รายการซื้อขายย้อนหลัง", "บันทึกการซื้อหรือขาย"];
  const ICONS = {
    0: ["💰", "📦", "🧾"],
    2: ["💵", "🏷️", "🔁"],
    4: ["💼", "🧮", "✅"]
  };

  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? "สวัสดีตอนเช้า" : h < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
  };
  const today = () => new Date().toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const apply = () => {
    const on = document.querySelector(".tabbar .tab.on");
    const idx = on ? [...on.parentNode.children].indexOf(on) : 0;
    const screen = document.querySelector(".content > .screen");
    if (!screen || screen.getAttribute("aria-busy") === "true") return;

    if (idx === 0) {
      if (!screen.querySelector(":scope > .ta-welcome")) {
        const w = el("div", "ta-welcome");
        const av = el("span", "ta-av", "📈"); av.setAttribute("aria-hidden", "true");
        const t = el("div");
        t.append(el("b", null, greet() + " 👋"), el("small", null, today() + " · ดูภาพรวมพอร์ตของคุณ"));
        w.append(av, t);
        screen.prepend(w);
      }
    } else if (!screen.querySelector(":scope > .ta-crumb")) {
      const c = el("div", "ta-crumb");
      const left = el("div");
      left.append(el("h1", null, NAMES[idx] || ""));
      if (SUBS[idx]) left.append(el("span", null, SUBS[idx]));
      const crumb = el("span");
      crumb.append("หน้าหลัก / ", el("i", null, NAMES[idx] || ""));
      c.append(left, crumb);
      screen.prepend(c);
    }

    const icons = ICONS[idx];
    if (icons) {
      screen.querySelectorAll(":scope > .organiser > .cell").forEach((cell, i) => {
        if (cell.querySelector(".ta-ico")) return;
        const ic = el("span", "ta-ico", icons[i] || "•"); ic.setAttribute("aria-hidden", "true");
        cell.prepend(ic);
      });
    }
  };

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; apply(); });
  }).observe(document.getElementById("root") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  apply();
})();
