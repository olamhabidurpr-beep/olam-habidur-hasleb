/* מונה מרוכז — עולם הבידור של הסלב (30.12.2026).
   מקור התקלות של היום: כל תכונה (עין, מדד חום, לוח בקרה, הצבעות)
   שלחה בנפרד עשרות עד מאות בקשות לשירות המונה החיצוני, שכל בקשה
   אליו לוקחת כחצי שנייה. הלוח לבדו הגיע ליותר מ-800 בקשות בפתיחה,
   ולכן נתקע, והמספרים נעלמו וחזרו לפי מי שהספיק לענות.
   מעכשיו: בקשה אחת מהטלפון לכאן, השרת שואל את המונה במקביל,
   והתשובה נשמרת במטמון קצר ב-CDN. */
const NS = "olam-habidur-hasleb";
const API = "https://abacus.jasoncameron.dev";
const KEY_RE = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,80}$/;

async function getOne(key) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const r = await fetch(API + "/get/" + NS + "/" + key, { signal: ctrl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    const v = Number(j && (j.value != null ? j.value : j.count));
    return Number.isFinite(v) ? v : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async (req, res) => {
  const raw = String((req.query && req.query.keys) || "");
  const keys = [...new Set(raw.split(",").map((k) => k.trim()).filter((k) => KEY_RE.test(k)))].slice(0, 600);
  const values = {};
  let idx = 0;
  async function worker() {
    while (idx < keys.length) {
      const key = keys[idx++];
      values[key] = await getOne(key);
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(40, keys.length); i++) workers.push(worker());
  await Promise.all(workers);
  res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=60");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).json({ values });
};
