/* Investment Tracker · Dashboard style helpers
   Adds a page title with breadcrumb on every tab, or a greeting on the
   overview when the glass look is on (html data-look="glass"). Text only, no data changes. */
(() => {
  const NAMES = ["ภาพรวม", "พอร์ต", "ขายแล้ว", "ภาษี", "รายได้", "ประวัติ", "เพิ่มรายการ"];
  const SUBS = ["สรุปพอร์ตการลงทุนของคุณ", "สินทรัพย์ที่ถืออยู่ทั้งหมด", "กำไรที่รับรู้แล้วจากการขาย", "กองทุนลดหย่อนและวันครบกำหนด", "ประมาณการภาษีเงินได้", "รายการซื้อขายย้อนหลัง", "บันทึกการซื้อหรือขาย"];
  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? "สวัสดีตอนเช้า," : h < 17 ? "สวัสดีตอนบ่าย," : "สวัสดีตอนเย็น,";
  };
  const today = () => new Date().toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const apply = () => {
    const on = document.querySelector(".tabbar .tab.on");
    const idx = on ? [...on.parentNode.children].indexOf(on) : 0;
    const screen = document.querySelector(".content > .screen");
    if (!screen || screen.getAttribute("aria-busy") === "true") return;

    if (idx === 0 && document.documentElement.dataset.look === "glass") {
      if (!screen.querySelector(":scope > .ta-welcome")) {
        const w = el("div", "ta-welcome");
        const t = el("div");
        const b = el("b", null, greet());
        b.append(el("strong", null, "ยินดีต้อนรับกลับ 👋"));
        t.append(b, el("small", null, "ลงทุนสม่ำเสมอ เติบโตทุกปี"));
        w.append(t, el("span", "ta-date", today()));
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

  };

  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; apply(); });
  }).observe(document.getElementById("root") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  apply();
})();
