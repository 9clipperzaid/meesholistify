// Shared by the popup and the page script.
// Maps a form field's label (as shown on the marketplace form) to a Listing Desk template field.
// If Meesho renames a label, add the new wording to the list here.
(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  if (root.LD_FIELDMAP) return;

  const clean = (s) =>
    String(s || "")
      .replace(/\s+/g, " ")
      .replace(/[*:]/g, "")
      .trim()
      .toLowerCase();

  // Website field → label wordings it may have on the form (lower case).
  const LABELS = {
    title: ["product name", "product title", "title", "name of the product", "catalog name"],
    price: ["meesho price", "selling price", "your price", "sale price", "price"],
    mrp: ["mrp", "product mrp", "maximum retail price", "mrp (₹)"],
    gst: ["gst", "gst %", "gst rate", "gst percentage", "gst (%)"],
    hsn: ["hsn", "hsn code", "hsn id"],
    weight: ["net weight", "net weight (gms)", "net weight (g)", "net weight (gm)", "product weight", "weight", "weight (gms)"],
    pack: ["net quantity", "net quantity (n)", "pack of", "pack size", "quantity per pack"],
    color: ["color", "colour", "product color", "product colour"],
    material: ["fabric", "material", "product material"],
    origin: ["country of origin", "origin"],
    mfr: ["manufacturer details", "manufacturer", "manufacturer name", "packer details"],
    desc: ["description", "product description", "about the product"],
  };

  // Labels containing these words are never matched loosely (e.g. "Wrong/Defective Returns Price").
  const AVOID = ["return", "defective", "shipping", "delivery", "inventory", "stock"];

  /** Returns the website field key for a form label, or null. */
  function matchKey(label) {
    const l = clean(label);
    if (!l) return null;
    for (const [key, words] of Object.entries(LABELS)) if (words.includes(l)) return key;
    if (AVOID.some((w) => l.includes(w))) return null;
    // Looser match: the label contains a multi-word wording, e.g. "net weight in grams".
    let best = null;
    let bestLen = 0;
    for (const [key, words] of Object.entries(LABELS)) {
      for (const w of words) {
        if (w.includes(" ") && l.includes(w) && w.length > bestLen) {
          best = key;
          bestLen = w.length;
        }
      }
    }
    return best;
  }

  /** Builds website fields { title, price, ... } from a captured form. */
  function deriveFields(captured) {
    const f = {};
    for (const c of captured || []) {
      if (typeof c.value !== "string" || !c.value) continue;
      const key = matchKey(c.key.replace(/ #\d+$/, ""));
      if (key && !f[key]) f[key] = c.value;
    }
    return f;
  }

  root.LD_FIELDMAP = { clean, matchKey, deriveFields, LABELS };
})();
