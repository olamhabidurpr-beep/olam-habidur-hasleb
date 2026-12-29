/* מונה צופים חי — עולם הבידור של הסלב.
   רוני ודניאל (מי שפתח את הקישור הפרטי) לא נספרים בכלל. כל צופה אמיתי נספר פעם אחת בכל חצי דקה (דלי זמן), והכפתור האדום למעלה
   נראה רק למי שפתח פעם אחת את הקישור הפרטי של רוני (?roni=hasleb-live).
   המספר הוא כמות המבקרים הפעילים בחצי הדקה האחרונה או בזו שלפניה —
   הגבוה מביניהם — כדי לא לספור אותו אדם פעמיים. */
(function () {
  "use strict";
  var NS = "olam-habidur-hasleb";
  var API = "https://abacus.jasoncameron.dev";
  var ADMIN_KEY = "ohs-live-admin";
  var BUCKET_KEY = "ohs-live-bucket";

  try {
    var params = new URLSearchParams(location.search);
    if (params.get("roni") === "hasleb-live") {
      localStorage.setItem(ADMIN_KEY, "1");
      params.delete("roni");
      var qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    }
    if (params.get("roni") === "off") localStorage.removeItem(ADMIN_KEY);
  } catch (e) {}

  function bucket() { return Math.floor(Date.now() / 30000); }

  var isAdmin = false;
  try { isAdmin = localStorage.getItem(ADMIN_KEY) === "1"; } catch (e) {}

  function hit() {
    if (isAdmin) return; /* רוני ודניאל לא נספרים — רק צופים אמיתיים */
    if (document.visibilityState !== "visible") return;
    var b = bucket();
    try {
      if (sessionStorage.getItem(BUCKET_KEY) === String(b)) return;
      sessionStorage.setItem(BUCKET_KEY, String(b));
    } catch (e) {}
    fetch(API + "/hit/" + NS + "/live-" + b, { keepalive: true }).catch(function () {});
  }

  hit();
  setInterval(hit, 10000);
  document.addEventListener("visibilitychange", hit);

  if (!isAdmin) return;

  var pill = document.createElement("div");
  pill.setAttribute("dir", "rtl");
  pill.style.cssText =
    "position:fixed;top:10px;left:10px;z-index:99999;display:flex;align-items:center;gap:.45rem;" +
    "background:#D90429;color:#fff;font-weight:900;font-size:.85rem;line-height:1;" +
    "padding:.55rem .8rem;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.45);" +
    "border:2px solid rgba(255,255,255,.85);font-family:inherit";
  pill.innerHTML =
    '<span style="width:.6rem;height:.6rem;border-radius:50%;background:#fff;' +
    'box-shadow:0 0 0 0 rgba(255,255,255,.7);animation:ohsLivePulse 1.6s infinite"></span>' +
    "<span>צופים אמיתיים עכשיו:</span>" +
    '<span id="ohs-live-count" style="font-size:1.05rem">…</span>';
  var style = document.createElement("style");
  style.textContent =
    "@keyframes ohsLivePulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}" +
    "70%{box-shadow:0 0 0 8px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}";
  document.head.appendChild(style);
  document.body.appendChild(pill);

  function getCount(b) {
    return fetch(API + "/get/" + NS + "/live-" + b)
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (j) { return (j && typeof j.value === "number") ? j.value : 0; })
      .catch(function () { return 0; });
  }

  function refresh() {
    var b = bucket();
    Promise.all([getCount(b), getCount(b - 1)]).then(function (vals) {
      var el = document.getElementById("ohs-live-count");
      if (el) el.textContent = String(Math.max(vals[0], vals[1]));
    });
  }
  refresh();
  setInterval(refresh, 15000);
})();
