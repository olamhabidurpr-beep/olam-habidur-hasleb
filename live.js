/* מונה צופים חי + מהלך היום — עולם הבידור של הסלב.
   רוני ודניאל (מי שפתח את הקישור הפרטי) לא נספרים בכלל. הכפתור האדום למעלה
   נראה רק למי שפתח פעם אחת את הקישור הפרטי של רוני (?roni=hasleb-live).
   המספר בכפתור: מבקרים אמיתיים פעילים בחצי הדקה האחרונה או בזו שלפניה.
   לחיצה על הכפתור פותחת את "מהלך היום": כמה צופים אמיתיים נכנסו היום בסך הכול
   (כל מכשיר נספר פעם אחת ביום), גרף לפי שעות (כל מכשיר פעם אחת בכל שעה),
   שעת השיא ומגמה — עולה, יורד או יציב. שעות לפי שעון ישראל.
   בנוסף הפאנל מראה איפה הצופים האמיתיים נמצאים: איזו כתבה, איזו פינה
   או איזה משחק — עכשיו, בשעה הזו והיום (כל מכשיר פעם אחת בשעה/ביום). */
(function () {
  "use strict";
  var NS = "olam-habidur-hasleb";
  var API = "https://abacus.jasoncameron.dev";
  var ADMIN_KEY = "ohs-live-admin";
  var BUCKET_KEY = "ohs-live-bucket";
  var DAY_HIT_KEY = "ohs-day-hit";
  var HOUR_HIT_KEY = "ohs-hour-hit";
  var WHERE_BUCKET_KEY = "ohs-where-bucket";
  var PLACE_DAY_KEY = "ohs-place-day";
  var PLACE_HOUR_KEY = "ohs-place-hour";

  /* פינות ומשחקים: נתיב -> מפתח + שם לתצוגה בפאנל */
  var PAGES = {
    "/": ["home", "🏠 עמוד הבית"],
    "/index.html": ["home", "🏠 עמוד הבית"],
    "/fun.html": ["fun", "🎲 משחק: עולם הכיף"],
    "/takiru.html": ["takiru", "🕵️ משחק: תכירו את הסלב"],
    "/heat.html": ["heat", "🔥 מדד החום"],
    "/cinema.html": ["cinema", "🎬 עולם הקולנוע"],
    "/disney.html": ["disney", "🏰 עולם דיסני"],
    "/maya.html": ["maya", "🏆 מאיה שחר — טופ 10"],
    "/noa.html": ["noa", "🎤 נועה שחר"],
    "/chart.html": ["chart", "🎵 מצעד המוזיקה"],
    "/edition.html": ["edition", "📰 מהדורת החדשות"],
    "/interviews.html": ["interviews", "🎙️ ראיונות שטח"],
    "/calendar.html": ["calendar", "📅 לוח הופעות"],
    "/feedback.html": ["feedback", "💬 הקו הפתוח"],
    "/books.html": ["books", "📚 מדור ספרים"],
    "/book2.html": ["books", "📚 מדור ספרים"],
    "/book3.html": ["books", "📚 מדור ספרים"]
  };
  var PAGE_KEYS = ["home", "fun", "takiru", "heat", "cinema", "disney", "maya",
    "noa", "chart", "edition", "interviews", "calendar", "feedback", "books", "other"];
  var PAGE_LABELS = {};
  Object.keys(PAGES).forEach(function (p) { PAGE_LABELS[PAGES[p][0]] = PAGES[p][1]; });
  PAGE_LABELS.other = "📄 עמוד אחר";
  PAGE_LABELS.article = "📰 כתבות";

  /* איפה הצופה נמצא עכשיו: כתבה מסוימת / פינה / משחק / בית */
  function currentPlace() {
    var m = /[?&]article=(\d+)/.exec(location.search) ||
            /article-(\d+)/.exec(location.hash) ||
            /\/articles\/(\d+)\.html/.exec(location.pathname);
    if (m) return { key: "art" + m[1], agg: "article" };
    var page = PAGES[location.pathname];
    if (page) return { key: page[0], agg: null };
    return { key: "other", agg: null };
  }

  try {
    var params = new URLSearchParams(location.search);
    if (params.get("roni") === "hasleb-live" || params.get("roni") === "team") {
      localStorage.setItem(ADMIN_KEY, "1");
      params.delete("roni");
      var qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    }
    if (params.get("roni") === "off") localStorage.removeItem(ADMIN_KEY);
  } catch (e) {}


  /* בוטים וסורקים לא נספרים: מנועי חיפוש, תצוגות מקדימות, בדיקות אוטומטיות */
  var BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|pingdom|uptime|monitor|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|embedly|preview|prerender|phantom|selenium|puppeteer|playwright|python-requests|curl|wget|axios|node-fetch|go-http|java\/|okhttp|scrapy|semrush|ahrefs|mj12|dotbot|bingpreview|googleother|adsbot|mediapartners/i;
  function isBot() {
    try {
      if (navigator.webdriver) return true;
      if (BOT_RE.test(navigator.userAgent || "")) return true;
      if (document.visibilityState === "prerender") return true;
      var h = location.hostname;
      if (h === "localhost" || h === "127.0.0.1" || /-git-|-preview|vercel\.app$/.test(h) && h !== "olam-habidur-hasleb.vercel.app") return true;
    } catch (e) {}
    return false;
  }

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
    if (isAdmin || isBot()) return; /* צוות ובוטים לא נספרים — רק צופים אמיתיים */
    if (document.visibilityState !== "visible") return;
    var b = bucket();
    try {
      if (localStorage.getItem(BUCKET_KEY) !== String(b)) {
        localStorage.setItem(BUCKET_KEY, String(b));
        fetch(API + "/hit/" + NS + "/live-" + b, { keepalive: true }).catch(function () {});
      }
    } catch (e) {}
    var now = israelNow();
    hitOnce(DAY_HIT_KEY, "day-" + now.day);
    hitOnce(HOUR_HIT_KEY, "hour-" + now.day + pad2(now.hour));
    hitWhere(b, now);
  }

  function rawHit(counterKey) {
    fetch(API + "/hit/" + NS + "/" + counterKey, { keepalive: true }).catch(function () {});
  }

  /* רישום מיקום: עכשיו (לפי חצי דקה), בשעה הזו והיום — פעם אחת למכשיר */
  function hitWhere(b, now) {
    var place = currentPlace();
    var keys = [place.key];
    if (place.agg) keys.push(place.agg);
    try {
      var guard = b + ":" + place.key;
      if (localStorage.getItem(WHERE_BUCKET_KEY) !== guard) {
        localStorage.setItem(WHERE_BUCKET_KEY, guard);
        keys.forEach(function (k) { rawHit("where-" + b + "-" + k); });
      }
    } catch (e) {}
    var dayStamp = now.day + ":" + place.key;
    var hourStamp = now.day + pad2(now.hour) + ":" + place.key;
    try {
      var daySet = (localStorage.getItem(PLACE_DAY_KEY) || "").split(",");
      if (daySet.indexOf(dayStamp) < 0) {
        daySet = daySet.filter(function (x) { return x.indexOf(now.day + ":") === 0; });
        daySet.push(dayStamp);
        localStorage.setItem(PLACE_DAY_KEY, daySet.join(","));
        keys.forEach(function (k) { rawHit("pd-" + now.day + "-" + k); });
      }
      var hourSet = (localStorage.getItem(PLACE_HOUR_KEY) || "").split(",");
      if (hourSet.indexOf(hourStamp) < 0) {
        hourSet = hourSet.filter(function (x) { return x.indexOf(now.day + pad2(now.hour) + ":") === 0; });
        hourSet.push(hourStamp);
        localStorage.setItem(PLACE_HOUR_KEY, hourSet.join(","));
        keys.forEach(function (k) { rawHit("ph-" + now.day + pad2(now.hour) + "-" + k); });
      }
    } catch (e) {}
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
    "box-shadow:0 10px 30px rgba(0,0,0,.55);padding:.85rem .95rem;font-family:inherit;" +
    "max-height:82vh;overflow-y:auto";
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

  function articleLabel(id) {
    try {
      var list = window.ARTICLES || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          var t = String(list[i].title || "");
          return "📰 כתבה " + id + ": " + (t.length > 44 ? t.slice(0, 44) + "…" : t);
        }
      }
    } catch (e) {}
    return "📰 כתבה " + id;
  }

  function whereListHtml(title, rows) {
    var html = '<div style="font-weight:900;color:#F6C453;margin-top:.7rem">' + title + "</div>";
    if (!rows.length) {
      return html + '<div style="opacity:.75;font-weight:700;margin-top:.2rem">אין צופים אמיתיים כרגע</div>';
    }
    rows.forEach(function (r) {
      html += '<div style="display:flex;justify-content:space-between;gap:.6rem;margin-top:.25rem;font-weight:700">' +
        "<span>" + r.label + '</span><span style="color:#FFE8A3;font-weight:900">' + r.count + "</span></div>";
    });
    return html;
  }

  /* מיקומים לטווח אחד: prefixFn(key) בונה מפתח מונה. סורק כתבות רק אם יש מישהו בכתבה */
  function fetchWhere(prefixFn) {
    var keys = PAGE_KEYS.concat(["article"]);
    return Promise.all(keys.map(function (k) { return getCount(prefixFn(k)); }))
      .then(function (vals) {
        var rows = [], articleTotal = 0;
        keys.forEach(function (k, i) {
          if (k === "article") articleTotal = vals[i];
          else if (vals[i] > 0) rows.push({ label: PAGE_LABELS[k], count: vals[i] });
        });
        if (!articleTotal) return rows;
        var ids = [];
        try {
          (window.ARTICLES || []).forEach(function (a) { ids.push(a.id); });
        } catch (e) {}
        if (!ids.length) for (var n = 1; n <= 130; n++) ids.push(n);
        return Promise.all(ids.map(function (id) { return getCount(prefixFn("art" + id)); }))
          .then(function (avals) {
            var found = false;
            ids.forEach(function (id, i) {
              if (avals[i] > 0) { rows.push({ label: articleLabel(id), count: avals[i] }); found = true; }
            });
            if (!found) rows.push({ label: PAGE_LABELS.article, count: articleTotal });
            return rows;
          });
      })
      .then(function (rows) {
        return rows.sort(function (a, b) { return b.count - a.count; }).slice(0, 8);
      });
  }

  function renderDay(total, hours, curHour, where) {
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
      var label = (i % 3 === 0 || i === curHour) ? pad2(i) + ":00" : "";
      bars +=
        '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0">' +
        '<span style="font-size:.62rem;font-weight:800;color:#FFE8A3">' + (hours[i] || "") + "</span>" +
        '<div style="width:72%;height:' + h + 'px;border-radius:4px 4px 0 0;' +
        "background:linear-gradient(180deg,#FF008C,#C40072);" +
        (i === peakHour && peak > 0 ? "outline:2px solid #F6C453;" : "") + '"></div>' +
        '<span dir="ltr" style="font-size:.58rem;opacity:.85;margin-top:2px;white-space:nowrap">' + label + "</span></div>";
    }
    var liveEl = document.getElementById("ohs-live-count");
    var liveNow = liveEl ? liveEl.textContent : "…";
    panel.innerHTML =
      '<div style="font-weight:900;font-size:1rem;color:#F6C453">📈 מהלך היום</div>' +
      '<div style="display:flex;gap:.5rem;margin-top:.5rem">' +
      '<div style="flex:1;background:rgba(217,4,41,.28);border:1px solid rgba(255,255,255,.35);border-radius:.7rem;padding:.45rem;text-align:center">' +
      '<div style="font-size:.72rem;font-weight:800">🔴 עכשיו באתר</div>' +
      '<div style="font-size:1.35rem;font-weight:900">' + liveNow + " צופים</div></div>" +
      '<div style="flex:1;background:rgba(246,196,83,.16);border:1px solid rgba(246,196,83,.55);border-radius:.7rem;padding:.45rem;text-align:center">' +
      '<div style="font-size:.72rem;font-weight:800">📅 סך הכול היום</div>' +
      '<div style="font-size:1.35rem;font-weight:900">' + total + " צופים</div></div></div>" +
      '<div style="margin-top:.2rem;font-weight:800">שיא היום: ' + peak + " צופים בשעה " + pad2(peakHour) + ":00</div>" +
      '<div style="margin-top:.2rem;font-weight:800">המגמה עכשיו: ' + trend + "</div>" +
      '<div style="font-weight:900;color:#F6C453;margin-top:.7rem">🕐 צופים לפי שעה</div>' +
      '<div style="display:flex;align-items:flex-end;gap:2px;height:104px;margin-top:.35rem;' +
      'border-bottom:2px solid rgba(255,255,255,.35);padding-bottom:2px">' + bars + "</div>" +
      '<div style="font-size:.72rem;opacity:.85;margin-top:.45rem;line-height:1.45">בגרף: המספר <b>מעל</b> העמודה הוא מספר הצופים, והמספר <b>מתחת</b> לעמודה הוא השעה — למשל <span dir="ltr">02:00</span> זו השעה שתיים בלילה, לא עוד מונה. רוני ודניאל לא נספרים.</div>' +
      (where ? whereListHtml("👁️ איפה הם עכשיו", where.now) +
               whereListHtml("🕐 איפה היו בשעה הזו (<span dir=\"ltr\">" + pad2(curHour) + ":00–" + pad2(curHour) + ":59</span>)", where.hour) +
               whereListHtml("📅 איפה היו היום", where.day) : "");
  }

  function refreshDay() {
    var now = israelNow();
    var b = bucket();
    var keys = ["day-" + now.day];
    for (var i = 0; i <= now.hour; i++) keys.push("hour-" + now.day + pad2(i));
    var dayP = Promise.all(keys.map(getCount));
    /* עכשיו: החצי דקה הזו או הקודמת, הגבוה מביניהן */
    var nowP = Promise.all([
      fetchWhere(function (k) { return "where-" + b + "-" + k; }),
      fetchWhere(function (k) { return "where-" + (b - 1) + "-" + k; })
    ]).then(function (both) {
      var merged = {};
      both.forEach(function (rows) {
        rows.forEach(function (r) {
          merged[r.label] = Math.max(merged[r.label] || 0, r.count);
        });
      });
      return Object.keys(merged).map(function (label) {
        return { label: label, count: merged[label] };
      }).sort(function (a, b2) { return b2.count - a.count; }).slice(0, 8);
    });
    var hourP = fetchWhere(function (k) { return "ph-" + now.day + pad2(now.hour) + "-" + k; });
    var todayP = fetchWhere(function (k) { return "pd-" + now.day + "-" + k; });
    Promise.all([dayP, nowP, hourP, todayP]).then(function (res) {
      renderDay(res[0][0], res[0].slice(1), now.hour,
        { now: res[1], hour: res[2], day: res[3] });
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
