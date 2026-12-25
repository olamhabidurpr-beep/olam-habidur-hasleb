// Private real-time presence for site management (Roni + Daniel only).
// Anonymous temporary session id only. No names, no IP storage, no fingerprinting.
// Dashboard data requires PRESENCE_ADMIN_TOKEN env var (set in Vercel, never in code).
// Fails closed: without the env var, no data is served to anyone.
const crypto = require('crypto');

const ONLINE_MS = 50000; // heartbeat every 20s; offline after 50s of silence
const store = global.__ohPresence || (global.__ohPresence = {
  sessions: new Map(),
  events: [],
  totals: { entries: 0, exits: 0, pageviews: 0 },
  startedAt: Date.now(),
});

function clean(v, max) {
  return String(v == null ? '' : v).replace(/[<>\u0000-\u001f]/g, '').slice(0, max);
}
function deviceOf(ua) {
  if (/iPad|Tablet/i.test(ua)) return 'טאבלט';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'נייד';
  return 'מחשב';
}
function browserOf(ua) {
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'דפדפן אחר';
}
function geoOf(req) {
  const h = req.headers || {};
  let city = '';
  try { city = decodeURIComponent(h['x-vercel-ip-city'] || ''); } catch (e) { city = ''; }
  return { city: clean(city, 60), country: clean(h['x-vercel-ip-country'] || '', 8) };
}
function logEvent(type, s) {
  store.events.unshift({
    type, at: Date.now(), title: s.title, path: s.path,
    source: s.source, device: s.device, city: s.city, country: s.country,
    durationSec: Math.max(0, Math.round((Date.now() - s.firstSeen) / 1000)),
  });
  if (store.events.length > 80) store.events.length = 80;
}
function sweep() {
  const now = Date.now();
  for (const [sid, s] of store.sessions) {
    if (now - s.lastSeen > ONLINE_MS) {
      store.sessions.delete(sid);
      store.totals.exits++;
      logEvent('exit', s);
    }
  }
}
function authed(req) {
  const token = String(process.env.PRESENCE_ADMIN_TOKEN || '').trim();
  if (!token) return 'not_configured';
  if (token.length < 12) return 'token_too_short';
  const given = String((req.headers || {}).authorization || '').replace(/^Bearer\s+/i, '').trim();
  const a = Buffer.from(given), b = Buffer.from(token);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return 'unauthorized';
  return 'ok';
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  sweep();

  if (req.method === 'GET') {
    const state = authed(req);
    if (state === 'not_configured' || state === 'token_too_short')
      return res.status(503).end(JSON.stringify({ error: state }));
    if (state !== 'ok') return res.status(401).end(JSON.stringify({ error: 'unauthorized' }));
    const now = Date.now();
    const online = [...store.sessions.values()]
      .sort((x, y) => y.lastSeen - x.lastSeen)
      .map(s => ({
        title: s.title, path: s.path, source: s.source, device: s.device,
        browser: s.browser, city: s.city, country: s.country,
        enteredAt: s.firstSeen, durationSec: Math.round((now - s.firstSeen) / 1000),
        pages: s.pages,
      }));
    return res.status(200).end(JSON.stringify({
      now, online, events: store.events.slice(0, 60),
      totals: store.totals, serverStartedAt: store.startedAt,
    }));
  }

  if (req.method !== 'POST') return res.status(405).end(JSON.stringify({ error: 'method' }));

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const sid = clean(body.sid, 64);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(sid)) return res.status(400).end(JSON.stringify({ error: 'sid' }));

  if (body.type === 'leave') {
    const s = store.sessions.get(sid);
    if (s) { store.sessions.delete(sid); store.totals.exits++; logEvent('exit', s); }
    return res.status(200).end(JSON.stringify({ ok: true }));
  }

  const path = clean(body.path, 200) || '/';
  const title = clean(body.title, 160);
  const now = Date.now();
  let s = store.sessions.get(sid);
  if (!s) {
    const ua = String((req.headers || {})['user-agent'] || '');
    const geo = geoOf(req);
    s = {
      firstSeen: now, lastSeen: now, path, title, pages: 1,
      source: clean(body.source, 80) || 'כניסה ישירה',
      device: deviceOf(ua), browser: browserOf(ua),
      city: geo.city, country: geo.country,
    };
    store.sessions.set(sid, s);
    store.totals.entries++; store.totals.pageviews++;
    logEvent('enter', s);
  } else {
    s.lastSeen = now;
    if (body.pageview && (path !== s.path || title !== s.title)) {
      s.path = path; s.title = title; s.pages++;
      store.totals.pageviews++;
      logEvent('page', s);
    } else { s.path = path; if (title) s.title = title; }
  }
  return res.status(200).end(JSON.stringify({ ok: true }));
};
