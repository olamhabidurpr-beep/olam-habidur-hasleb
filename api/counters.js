/* מונה מרוכז של האתר — עולם הבידור של הסלב (30.12.2026, פתרון שורש).
   כל המספרים (עין, מדד חום, הכי מעניין עכשיו, הצבעות, לוח בקרה)
   עוברים דרך השרת שלנו בבקשה אחת מרוכזת, במקום מאות בקשות מהטלפון
   לשירות המונה החיצוני המוגבל (30 בקשות ל-10 שניות), שחסם אותנו
   שוב ושוב והמספרים נעלמו וחזרו והלוח נתקע.
   BASE: מספרים ידועים מהמונה הישן החסום, כדי שהעין בכתבה והרשימה
   למטה יגידו את אותו מספר (אופירה 50+, מלכת היופי 9+). */
const NS = "olam-habidur-hasleb";
const API = "https://abacus.jasoncameron.dev";
const KEY_RE = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,80}$/;
const BASE = {
  "article-25-views": 50,
  "article-4-views": 38,
  "article-27-views": 38,
  "article-31-views": 23,
  "article-49-views": 22,
  "article-119-views": 9
};
async function callOne(path, key) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const r = await fetch(API + path + NS + "/" + key, { signal: ctrl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    const v = Number(j && (j.value != null ? j.value : j.count));
    return Number.isFinite(v) ? v + (BASE[key] || 0) : null;
  } catch (e) { return null; } finally { clearTimeout(timer); }
}
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const hit = String((req.query && req.query.hit) || "").trim();
  if (hit && KEY_RE.test(hit)) {
    const value = await callOne("/hit/", hit);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ value: value == null ? (BASE[hit] || null) : value });
    return;
  }
  const raw = String((req.query && req.query.keys) || "");
  const keys = [...new Set(raw.split(",").map((k) => k.trim()).filter((k) => KEY_RE.test(k)))].slice(0, 600);
  const values = {};
  let idx = 0;
  async function worker() {
    while (idx < keys.length) {
      const key = keys[idx++];
      const v = await callOne("/get/", key);
      values[key] = v == null ? (BASE[key] != null ? BASE[key] : null) : v;
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(40, keys.length); i++) workers.push(worker());
  await Promise.all(workers);
  res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=60");
  res.status(200).json({ values });
};
