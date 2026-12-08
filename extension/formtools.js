// Injected into the current tab together with fieldmap.js.
// Exposes window.__listingdesk with capture() and fill(captured, websiteFields).
(() => {
  if (window.__listingdesk) return;
  const { clean, matchKey } = window.LD_FIELDMAP;

  function labelFor(el) {
    if (el.id) {
      const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (l && clean(l.textContent)) return clean(l.textContent);
    }
    if (el.getAttribute("aria-label")) return clean(el.getAttribute("aria-label"));
    const lb = el.getAttribute("aria-labelledby");
    if (lb) {
      const t = lb
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent || "")
        .join(" ");
      if (clean(t)) return clean(t);
    }
    const wrap = el.closest("label");
    if (wrap && clean(wrap.textContent)) return clean(wrap.textContent);
    // Nearby text above the field (common in React form layouts).
    let node = el.parentElement;
    for (let i = 0; i < 4 && node; i++, node = node.parentElement) {
      const lab = node.querySelector("label, legend, [class*='label' i]");
      if (lab && !lab.contains(el) && clean(lab.textContent)) return clean(lab.textContent);
    }
    return clean(el.getAttribute("placeholder") || el.name || el.id);
  }

  function fields() {
    const els = [...document.querySelectorAll("input, textarea, select")].filter((el) => {
      const t = (el.type || "").toLowerCase();
      if (["hidden", "file", "submit", "button", "reset", "password", "image"].includes(t)) return false;
      return el.offsetParent !== null || el.getClientRects().length > 0;
    });
    const seen = {};
    return els.map((el) => {
      let key = labelFor(el) || "field";
      seen[key] = (seen[key] || 0) + 1;
      if (seen[key] > 1) key = `${key} #${seen[key]}`;
      return { el, key };
    });
  }

  // Sets a value so React/Angular forms notice the change.
  function setNative(el, value) {
    const proto =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : el instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    setter ? setter.call(el, value) : (el.value = value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  const norm = (s) => clean(s).replace(/%/g, "").replace(/\s/g, "");

  /** Puts one value into one element. Returns false if it could not. */
  function put(el, kind, value) {
    if (kind === "checkbox" || kind === "radio") {
      if (el.checked !== value) el.click();
      return true;
    }
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === value || norm(o.text) === norm(value) || norm(o.value) === norm(value));
      if (!opt) return false;
      setNative(el, opt.value);
      return true;
    }
    el.focus();
    setNative(el, String(value));
    return true;
  }

  window.__listingdesk = {
    /** Every filled field on the page, keyed by its label. */
    capture() {
      return fields()
        .map(({ el, key }) => {
          const t = (el.type || "").toLowerCase();
          if (t === "checkbox" || t === "radio") return { key, kind: t, value: el.checked };
          return { key, kind: el.tagName.toLowerCase(), value: el.value };
        })
        .filter((f) => f.value !== "" && f.value !== false);
    },

    /**
     * 1. Fills the exact form saved by the extension (matched by label).
     * 2. Fills website template fields (product name, price, MRP...) by matching labels; these win.
     */
    fill(captured, website) {
      const list = fields();
      const byKey = new Map(list.map((f) => [f.key, f.el]));
      const done = new Set();
      let filled = 0;
      const missed = [];

      for (const f of captured || []) {
        const el = byKey.get(f.key);
        if (!el) {
          missed.push(f.key);
          continue;
        }
        if (put(el, f.kind, f.value)) {
          filled++;
          done.add(el);
        } else missed.push(f.key);
      }

      const wanted = Object.entries(website || {}).filter(([, v]) => typeof v === "string" && v.trim());
      const used = new Set();
      for (const { el, key } of list) {
        const t = (el.type || "").toLowerCase();
        if (t === "checkbox" || t === "radio") continue;
        const wk = matchKey(key.replace(/ #\d+$/, ""));
        if (!wk || used.has(wk)) continue;
        const value = website?.[wk];
        if (typeof value !== "string" || !value.trim()) continue;
        if (put(el, el.tagName.toLowerCase(), value)) {
          used.add(wk);
          if (!done.has(el)) filled++;
          done.add(el);
        }
      }
      for (const [k] of wanted) if (!used.has(k) && !(captured || []).length) missed.push(k);

      return { filled, missed };
    },
  };
})();
