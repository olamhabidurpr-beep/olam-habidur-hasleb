/* מונה צופים חי + מהלך היום — עולם הבידור של הסלב.
   רוני ודניאל (מי שפתח את הקישור הפרטי) לא נספרים בכלל. הכפתור האדום למעלה
   נראה רק למי שפתח פעם אחת את הקישור הפרטי של רוני (?roni=hasleb-live).
   המספר בכפתור: מבקרים אמיתיים פעילים בחצי הדקה האחרונה או בזו שלפניה.
   לחיצה על הכפתור פותחת את "מהלך היום": כמה צופים אמיתיים נכנסו היום בסך הכול
   (כל מכשיר נספר פעם אחת ביום), גרף לפי שעות (כל מכשיר פעם אחת בכל שעה),
   שעת השיא ומגמה — עולה, יורד או יציב. שעות לפי שעון ישראל. */
(function () {
  "use strict";
  var NS = "olam-habidur-hasleb";
  var API = "https://abacus.jasoncameron.dev";
  var ADMIN_KEY = "ohs-live-admin";
  var BUCKET_KEY = "ohs-live-bucket";
  var DAY_HIT_KEY = "ohs-day-hit";
  var HOUR_HIT_KEY = "ohs-hour-hit";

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

  /* תאריך ושעה בשעון ישראל: {day:"20261230", hour:1} */
  function israelNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      var m = {};
      parts.forEach(function (p) { m[p.type] = p.value; });
      return { day: m.year + m.month + m.day, hour: parseInt(m.hour, 10) % 24 };
    } catch (e) {
      var d = new Date();
      function p2(n) { return (n < 10 ? "0" : "") + n; }
      return { day: "" + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()), hour: d.getHours() };
    }
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  var isAdmin = false;
  try { isAdmin = localStorage.getItem(ADMIN_KEY) === "1"; } catch (e) {}

  function hitOnce(storageKey, counterKey) {
    try {
      if (localStorage.getItem(storageKey) === counterKey) return;
      localStorage.setItem(storageKey, counterKey);
    } catch (e) {}
    fetch(API + "/hit/" + NS + "/" + counterKey, { keepalive: true }).catch(function () {});
  }

  function hit() {
    if (isAdmin) return; /* רוני ודניאל לא נספרים — רק צופים אמיתיים */
    if (document.visibilityState !== "visible") return;
    var b = bucket();
    try {
      if (sessionStorage.getItem(BUCKET_KEY) !== String(b)) {
        sessionStorage.setItem(BUCKET_KEY, String(b));
        fetch(API + "/hit/" + NS + "/live-" + b, { keepalive: true }).catch(function () {});
      }
    } catch (e) {}
    var now = israelNow();
    hitOnce(DAY_HIT_KEY, "day-" + now.day);
    hitOnce(HOUR_HIT_KEY, "hour-" + now.day + pad2(now.hour));
  }

  hit();
  setInterval(hit, 10000);
  document.addEventListener("visibilitychange", hit);

  if (!isAdmin) return;

  var pill = document.createElement("div");
  pill.setAttribute("dir", "rtl");
  pill.title = "לחץ למהלך היום";
  pill.style.cssText =
    "position:fixed;top:10px;left:10px;z-index:99999;display:flex;align-items:center;gap:.45rem;" +
    "background:#D90429;color:#fff;font-weight:900;font-size:.85rem;line-height:1;cursor:pointer;" +
    "padding:.55rem .8rem;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.45);" +
    "border:2px solid rgba(255,255,255,.85);font-family:inherit";
  pill.innerHTML =
    '<span style="width:.6rem;height:.6rem;border-radius:50%;background:#fff;' +
    'box-shadow:0 0 0 0 rgba(255,255,255,.7);animation:ohsLivePulse 1.6s infinite"></span>' +
    "<span>צופים אמיתיים עכשיו:</span>" +
    '<span id="ohs-live-count" style="font-size:1.05rem">…</span>' +
    '<span style="opacity:.85;font-size:.72rem">📈 מהלך היום</span>';
  var style = document.createElement("style");
  style.textContent =
    "@keyframes ohsLivePulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}" +
    "70%{box-shadow:0 0 0 8px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}";
  document.head.appendChild(style);
  document.body.appendChild(pill);

  var panel = document.createElement("div");
  panel.setAttribute("dir", "rtl");
  panel.style.cssText =
    "position:fixed;top:54px;left:10px;z-index:99999;display:none;width:min(92vw,350px);" +
    "background:rgba(20,3,12,.97);color:#fff;border:2px solid #F6C453;border-radius:1rem;" +
    "box-shadow:0 10px 30px rgba(0,0,0,.55);padding:.85rem .95rem;font-family:inherit";
  document.body.appendChild(panel);

  function getCount(key) {
    return fetch(API + "/get/" + NS + "/" + key)
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (j) { return (j && typeof j.value === "number") ? j.value : 0; })
      .catch(function () { return 0; });
  }

  function refresh() {
    var b = bucket();
    Promise.all([getCount("live-" + b), getCount("live-" + (b - 1))]).then(function (vals) {
      var el = document.getElementById("ohs-live-count");
      if (el) el.textContent = String(Math.max(vals[0], vals[1]));
    });
  }
  refresh();
  setInterval(refresh, 15000);

  function renderDay(total, hours, curHour) {
    var peak = 0, peakHour = 0, i;
    for (i = 0; i <= curHour; i++) {
      if (hours[i] > peak) { peak = hours[i]; peakHour = i; }
    }
    var trend = "יציב ➖";
    if (curHour >= 1) {
      if (hours[curHour] > hours[curHour - 1]) trend = "עולה 📈";
      else if (hours[curHour] < hours[curHour - 1]) trend = "יורד 📉";
    }
    var max = Math.max(peak, 1);
    var bars = "";
    for (i = 0; i <= curHour; i++) {
      var h = Math.max(4, Math.round((hours[i] / max) * 72));
      var label = (i % 3 === 0 || i === curHour) ? pad2(i) : "";
      bars +=
        '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0">' +
        '<span style="font-size:.62rem;font-weight:800;color:#FFE8A3">' + (hours[i] || "") + "</span>" +
        '<div style="width:72%;height:' + h + 'px;border-radius:4px 4px 0 0;' +
        "background:linear-gradient(180deg,#FF008C,#C40072);" +
        (i === peakHour && peak > 0 ? "outline:2px solid #F6C453;" : "") + '"></div>' +
        '<span style="font-size:.6rem;opacity:.75;margin-top:2px">' + label + "</span></div>";
    }
    panel.innerHTML =
      '<div style="font-weight:900;font-size:1rem;color:#F6C453">📈 מהלך היום</div>' +
      '<div style="margin-top:.45rem;font-weight:800">סך הכול היום: ' + total + " צופים אמיתיים</div>" +
      '<div style="margin-top:.2rem;font-weight:800">שיא היום: ' + peak + " צופים בשעה " + pad2(peakHour) + ":00</div>" +
      '<div style="margin-top:.2rem;font-weight:800">המגמה עכשיו: ' + trend + "</div>" +
      '<div style="display:flex;align-items:flex-end;gap:2px;height:104px;margin-top:.6rem;' +
      'border-bottom:2px solid rgba(255,255,255,.35);padding-bottom:2px">' + bars + "</div>" +
      '<div style="font-size:.72rem;opacity:.75;margin-top:.45rem">כל עמודה היא שעה ביום. רוני ודניאל לא נספרים.</div>';
  }

  function refreshDay() {
    var now = israelNow();
    var keys = ["day-" + now.day];
    for (var i = 0; i <= now.hour; i++) keys.push("hour-" + now.day + pad2(i));
    Promise.all(keys.map(getCount)).then(function (vals) {
      renderDay(vals[0], vals.slice(1), now.hour);
    });
  }

  var open = false, dayTimer = null;
  pill.addEventListener("click", function () {
    open = !open;
    panel.style.display = open ? "block" : "none";
    if (open) {
      panel.innerHTML = '<div style="font-weight:900">📈 מהלך היום — טוען…</div>';
      refreshDay();
      dayTimer = setInterval(refreshDay, 60000);
    } else if (dayTimer) {
      clearInterval(dayTimer);
      dayTimer = null;
    }
  });
})();
