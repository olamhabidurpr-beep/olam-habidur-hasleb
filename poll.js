/* רישום הצבעות ללוח הבקרה — עולם הבידור של הסלב.
   כל הצבעה אמיתית נרשמת עם שעה (שעון ישראל) וכתבה/סקר, כדי שרוני יראה
   בלוח הבקרה מי הצביע, מתי ובאיזו כתבה. מכשירי צוות (מי שפתח את הקישור
   הפרטי) ובוטים לא נספרים בכלל — לא בלוח ולא במד עצמו. */
(function () {
  "use strict";
  var NS = "olam-habidur-hasleb";
  var BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|pingdom|uptime|monitor|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|embedly|preview|prerender|phantom|selenium|puppeteer|playwright|python-requests|curl|wget|axios|node-fetch|go-http|java\/|okhttp|scrapy|semrush|ahrefs|mj12|dotbot|bingpreview|googleother|adsbot|mediapartners/i;
  function isTeamOrBot() {
    try {
      if (localStorage.getItem("ohs-live-admin") === "1") return true;
      if (navigator.webdriver) return true;
      if (BOT_RE.test(navigator.userAgent || "")) return true;
    } catch (e) {}
    return false;
  }
  function israelStamp() {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit",
        day: "2-digit", hour: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      var m = {};
      parts.forEach(function (x) { m[x.type] = x.value; });
      return { day: m.year + m.month + m.day, hour: m.hour };
    } catch (e) {
      var d = new Date();
      function p2(n) { return (n < 10 ? "0" : "") + n; }
      return { day: "" + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()), hour: p2(d.getHours()) };
    }
  }
  /* kindKey: art120-yes / weekly-kirel / music-noa. מחזיר false אם צוות/בוט. */
  window.ohsVoteLog = function (kindKey) {
    if (isTeamOrBot()) return false;
    var s = israelStamp();
    ["vote-" + s.day + s.hour + "-all",
     "vote-" + s.day + s.hour + "-" + kindKey,
     "voteday-" + s.day + "-" + kindKey].forEach(function (key) {
      fetch("https://abacus.jasoncameron.dev/hit/" + NS + "/" + key, { keepalive: true })
        .catch(function () {});
    });
    return true;
  };
})();

/* סקר שבועי — עולם הבידור של הסלב. הצבעה פעם אחת במכשיר, תוצאות באחוזים. */
(function () {
  "use strict";
  var POLL_ID = "poll-20261225-kirel-ashkenazi";
  var NS = "olam-habidur-hasleb";
  var OPTIONS = [
    { key: "kirel", label: "נועה קירל", sub: "הפרזנטורית החדשה" },
    { key: "ashkenazi", label: "עדי אשכנזי", sub: "ארבע שנים בתפקיד" }
  ];
  var LS_KEY = "ohs-" + POLL_ID;

  var css = document.createElement("style");
  css.textContent =
    ".weekly-poll{margin:1.4rem 0;border:2px solid #F6C453;border-radius:1.125rem;background:linear-gradient(135deg,#3A0715,#090307);color:#fff;padding:1.3rem 1.1rem;box-shadow:0 6px 22px rgba(255,0,140,.25)}" +
    ".weekly-poll .wp-kicker{color:#FFE8A3;font-weight:900;font-size:.85rem;margin:0}" +
    ".weekly-poll h2{margin:.25rem 0 0;font-size:1.45rem;font-weight:900;line-height:1.35}" +
    ".weekly-poll .wp-sub{color:#FFE8A3;margin:.4rem 0 0;line-height:1.6}" +
    ".weekly-poll .wp-opts{display:grid;gap:.7rem;margin-top:1rem}" +
    "@media(min-width:640px){.weekly-poll .wp-opts{grid-template-columns:1fr 1fr}}" +
    ".weekly-poll .wp-opt{position:relative;overflow:hidden;text-align:right;border:1px solid rgba(0,229,233,.7);background:rgba(255,255,255,.07);color:#fff;border-radius:.9rem;padding:.9rem 1rem;font:inherit;cursor:pointer;width:100%}" +
    ".weekly-poll .wp-opt:hover{background:rgba(255,255,255,.13)}" +
    ".weekly-poll .wp-opt[disabled]{cursor:default}" +
    ".weekly-poll .wp-bar{position:absolute;inset:0;background:rgba(255,0,140,.35);width:0;transition:width .6s ease}" +
    ".weekly-poll .wp-row{position:relative;display:flex;justify-content:space-between;align-items:center;gap:.6rem}" +
    ".weekly-poll .wp-name{font-weight:900;font-size:1.1rem}" +
    ".weekly-poll .wp-desc{display:block;color:#FFE8A3;font-size:.85rem;font-weight:400;margin-top:.15rem}" +
    ".weekly-poll .wp-pct{font-weight:900;color:#00E5E9;font-size:1.15rem;white-space:nowrap}" +
    ".weekly-poll .wp-foot{color:#FFE8A3;font-size:.85rem;margin:.8rem 0 0}" +
    ".weekly-poll .wp-mine{outline:2px solid #FF008C}";
  document.head.appendChild(css);

  function votedFor() {
    try { return localStorage.getItem(LS_KEY) || ""; } catch (e) { return ""; }
  }
  function markVoted(key) {
    try { localStorage.setItem(LS_KEY, key); } catch (e) {}
  }
  function api(path, key) {
    return fetch("https://abacus.jasoncameron.dev/" + path + "/" + NS + "/" + POLL_ID + "-" + key)
      .then(function (r) { if (!r.ok) throw new Error(path); return r.json(); })
      .then(function (d) { return Number(d && d.value) || 0; });
  }

  function render(section, counts, mine) {
    var total = counts[0] + counts[1];
    var pcts = counts.map(function (c) { return total ? Math.round((c / total) * 100) : 0; });
    if (total && pcts[0] + pcts[1] !== 100) pcts[counts[0] >= counts[1] ? 0 : 1] += 100 - (pcts[0] + pcts[1]);
    var showResults = true;
    section.innerHTML =
      '<p class="wp-kicker">🗳️ הסקר השבועי של עולם הבידור של הסלב</p>' +
      "<h2>קירל או אשכנזי — מי הבחירה הנכונה לקניוני עופר?</h2>" +
      '<p class="wp-sub">נועה קירל נכנסת לתפקיד הפרזנטורית במקום עדי אשכנזי. מה אתם חושבים?</p>' +
      '<div class="wp-opts">' + OPTIONS.map(function (o, i) {
        return '<button type="button" class="wp-opt' + (mine === o.key ? " wp-mine" : "") + '" data-poll-opt="' + o.key + '"' +
          (mine ? " disabled" : "") + ' aria-label="הצבעה ל' + o.label + '">' +
          '<span class="wp-bar" style="width:' + (showResults ? pcts[i] : 0) + '%"></span>' +
          '<span class="wp-row"><span class="wp-name">' + o.label +
          '<span class="wp-desc">' + o.sub + (mine === o.key ? " · ההצבעה שלכם ✓" : "") + "</span></span>" +
          (showResults ? '<span class="wp-pct">' + pcts[i] + "%</span>" : "") +
          "</span></button>";
      }).join("") + "</div>" +
      '<p class="wp-foot">' + (mine
        ? (total ? "סך הכול " + total.toLocaleString("he-IL") + " הצבעות עד עכשיו. תודה שהצבעתם!" : "תודה שהצבעתם!")
        : "הצבעה אחת לכל מכשיר. התוצאות של כולם גלויות ומתעדכנות מיד.") + "</p>";
    if (!mine) {
      var btns = section.querySelectorAll("[data-poll-opt]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener("click", function () {
          var key = this.getAttribute("data-poll-opt");
          markVoted(key);
          var counted = window.ohsVoteLog ? window.ohsVoteLog("weekly-" + key) : true;
          if (!counted) { load(section); return; }
          api("hit", key).then(function () { return load(section); })
            .catch(function () { render(section, [key === "kirel" ? 1 : 0, key === "ashkenazi" ? 1 : 0], key); });
        });
      }
    }
  }

  function load(section) {
    return Promise.all(OPTIONS.map(function (o) {
      return api("get", o.key).catch(function () { return 0; });
    })).then(function (counts) { render(section, counts, votedFor()); });
  }

  function isHome(app) {
    return !!app.querySelector(".cards-grid") && !app.querySelector(".article-body, .author-head");
  }
  function ensurePoll() {
    var app = document.getElementById("app");
    if (!app || !isHome(app) || app.querySelector(".weekly-poll")) return;
    var section = document.createElement("section");
    section.className = "weekly-poll";
    section.setAttribute("aria-label", "הסקר השבועי");
    var heads = app.querySelectorAll(".section-head");
    var anchor = heads.length > 1 ? heads[1] : null;
    if (anchor && anchor.parentNode === app) app.insertBefore(section, anchor);
    else {
      var contact = app.querySelector(".contact-box");
      if (contact) app.insertBefore(section, contact); else app.appendChild(section);
    }
    render(section, [0, 0], votedFor());
    load(section);
  }

  function start() {
    ensurePoll();
    var app = document.getElementById("app");
    if (app && window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t); t = setTimeout(ensurePoll, 120);
      }).observe(app, { childList: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

/* תיקון לחיצות 29.12.2026 — סקרים משותפים שכולם רואים + מדידת לחיצות.
   ממד מוזיקה — שיר השבוע בעמוד הבית (החליף את סקר הישרדות ב־31.12.2026), סקר עניין בכתבה משותף, וספירת לחיצות מרכזיות.
   הספירה משותפת לכל הגולשים (Abacus), ההצבעה אחת למכשיר (localStorage). */
(function () {
  "use strict";
  var NS = "olam-habidur-hasleb";
  function get(key) {
    return fetch("https://abacus.jasoncameron.dev/get/" + NS + "/" + key)
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (d) { return Number(d && d.value) || 0; })
      .catch(function () { return 0; });
  }
  function hit(key) {
    return fetch("https://abacus.jasoncameron.dev/hit/" + NS + "/" + key, { keepalive: true })
      .then(function (r) { return r.ok ? r.json() : { value: 0 }; })
      .then(function (d) { return Number(d && d.value) || 0; })
      .catch(function () { return 0; });
  }
  function track(name, data) {
    try {
      window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
      window.va("event", { name: name, data: data || {} });
    } catch (e) {}
    hit("click-" + name);
  }
  window.ohsTrack = track;

  /* ---- ממד מוזיקה — שיר השבוע (31.12.2026, במקום סקר הישרדות) ----
     כל שבוע שלושה שירים: זמרת, זמר ולהקה/הרכב, ומגוונים כל פעם.
     ההצבעות משותפות לכל הגולשים, הצבעה אחת למכשיר. */
  var SONGS = [
    ["noa", "נועה קירל", "תמות מפחד", "זמרת · הסינגל החדש"],
    ["eyal", "אייל לוי", "גולולו", "זמר · עם גל ג׳ומה"],
    ["hatikva", "התקווה 6", "זה הכל בשבילך", "להקה · עם דני סנדרסון"]
  ];
  var MD_ID = "music-dim-w1";
  var MD_LS = "ohs-" + MD_ID;
  function mdMine() { try { return localStorage.getItem(MD_LS) || ""; } catch (e) { return ""; } }

  /* תיבת תגובות לממד מוזיקה — אותו GraphComment של הכתבות, שרשור נפרד לשיר השבוע. */
  function initMusicComments(box) {
    if (!box || box.getAttribute("data-gc-init")) return;
    box.setAttribute("data-gc-init", "1");
    window.__semio__params = { graphcommentId: "vlm-hbydvr-shl-hslb", behaviour: { uid: "music-dim-w1" } };
    window.__semio__onload = function () {
      try { window.__semio__gc_graphlogin(window.__semio__params); } catch (e) {}
    };
    if (window.__semio__gc_graphlogin) { window.__semio__onload(); return; }
    var gc = document.createElement("script");
    gc.type = "text/javascript"; gc.async = true; gc.defer = true;
    gc.onload = window.__semio__onload;
    gc.src = "https://integration.graphcomment.com/gc_graphlogin.js?" + Date.now();
    (document.getElementsByTagName("head")[0] || document.getElementsByTagName("body")[0]).appendChild(gc);
  }

  function renderMusic(section, counts) {
    var oldBox = section.querySelector(".md-comment-box");
    var mine = mdMine();
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    var lead = total ? counts.indexOf(Math.max.apply(null, counts)) : -1;
    section.innerHTML =
      '<p class="wp-kicker">🎵 ממד מוזיקה — שיר השבוע</p>' +
      "<h2>שלושת השירים של השבוע הם:</h2>" +
      '<p class="wp-sub">זמרת, זמר ולהקה ראש בראש. לחצו על השיר שלכם, והתוצאות של כולם מתעדכנות מיד.</p>' +
      '<div class="md-grid">' + SONGS.map(function (s, i) {
        var pct = total ? Math.round((counts[i] / total) * 100) : 0;
        return '<button type="button" class="wp-opt md-opt' + (mine === s[0] ? " wp-mine" : "") +
          '" data-md="' + s[0] + '"' + (mine ? " disabled" : "") + ' aria-label="הצבעה לשיר ' + s[2] + ' של ' + s[1] + '">' +
          '<span class="wp-bar" style="width:' + pct + '%"></span>' +
          '<span class="wp-row"><span class="wp-name">' + (i === lead && total ? "👑 " : "") + s[1] + " — " + s[2] +
          '<span class="wp-desc">' + s[3] + (mine === s[0] ? " · ההצבעה שלכם ✓" : "") + "</span></span>" +
          '<span class="wp-pct">' + pct + "%</span></span>" +
          '<span class="md-count">' + counts[i].toLocaleString("he-IL") + " הצבעות</span></button>";
      }).join("") + "</div>" +
      '<p class="wp-foot">' + (total
        ? "סך הכול " + total.toLocaleString("he-IL") + " הצבעות עד עכשיו." + (mine ? " תודה שהצבעתם!" : " הצבעה אחת לכל מכשיר.")
        : "עדיין אין הצבעות — היו הראשונים! הצבעה אחת לכל מכשיר.") +
      "</p>" +
      '<p class="md-comments">תצביעו על איזה שיר הכי אהבתם משלושתם ותספרו לנו בתגובות באתר 💬</p>' +
      '<div class="md-comment-slot"></div>';
    var slot = section.querySelector(".md-comment-slot");
    if (slot) {
      if (oldBox) slot.appendChild(oldBox);
      else {
        var box = document.createElement("div");
        box.className = "md-comment-box";
        box.innerHTML = '<h3>✍️ כתבו לנו כאן — איזה שיר הכי אהבתם?</h3><div id="graphcomment"></div>';
        slot.appendChild(box);
        initMusicComments(box);
      }
    }
    if (!mine) {
      var btns = section.querySelectorAll("[data-md]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener("click", function () {
          var key = this.getAttribute("data-md");
          try { localStorage.setItem(MD_LS, key); } catch (e) {}
          var counted = window.ohsVoteLog ? window.ohsVoteLog("music-" + key) : true;
          if (!counted) { loadMusic(section); return; }
          track("music_dim_vote", { song: key });
          hit(MD_ID + "-" + key).then(function () { loadMusic(section); });
        });
      }
    }
  }
  function loadMusic(section) {
    return Promise.all(SONGS.map(function (s) { return get(MD_ID + "-" + s[0]); }))
      .then(function (counts) { renderMusic(section, counts); });
  }
  function ensureMusic() {
    var app = document.getElementById("app");
    if (!app || !app.querySelector(".cards-grid") || app.querySelector(".article-body, .author-head")) return;
    var slot = app.querySelector("#music-dim-slot");
    if (slot) {
      if (slot.getAttribute("data-md-ready")) return;
      slot.setAttribute("data-md-ready", "1");
      renderMusic(slot, SONGS.map(function () { return 0; }));
      loadMusic(slot);
      return;
    }
    if (app.querySelector(".music-dim")) return;
    var section = document.createElement("section");
    section.className = "weekly-poll music-dim";
    section.setAttribute("aria-label", "ממד מוזיקה — הצבעה לשיר השבוע");
    var weekly = app.querySelector(".weekly-poll:not(.music-dim)");
    if (weekly && weekly.parentNode === app) app.insertBefore(section, weekly);
    else {
      var heatCard = app.querySelector(".heat-card");
      if (heatCard && heatCard.parentNode) heatCard.parentNode.insertBefore(section, heatCard.nextSibling);
      else app.appendChild(section);
    }
    renderMusic(section, SONGS.map(function () { return 0; }));
    loadMusic(section);
  }

  /* ---- סקר עניין בכתבה — משותף ---- */
  function articleIdFromUrl() {
    var m = /[?&]article=(\d+)/.exec(location.search);
    if (m) return m[1];
    m = /articles\/(\d+)\.html/.exec(location.pathname);
    return m ? m[1] : "";
  }
  function enhanceArticlePoll() {
    var root = document.querySelector(".article-poll:not([data-shared])");
    if (!root) return;
    var id = articleIdFromUrl();
    if (!id) return;
    root.setAttribute("data-shared", "1");
    var sub = root.querySelector(".poll-sub");
    if (sub) sub.textContent = "הצביעו בלחיצה — התוצאות של כל הקוראים מתעדכנות מיד.";
    var h2 = root.querySelector("h2");
    if (h2) h2.textContent = "🔥 מד העניין של עולם הבידור של הסלב";
    if (!root.querySelector(".neon-meter")) {
      var meter = document.createElement("div");
      meter.className = "neon-meter";
      meter.setAttribute("role", "img");
      meter.innerHTML = '<div class="nm-top"><span class="nm-label">עדיין אין הצבעות</span><span class="nm-pct">0%</span></div>' +
        '<div class="nm-track"><div class="nm-fill"></div><div class="nm-needle"></div></div>' +
        '<div class="nm-scale"><span>קר</span><span>מתחמם</span><span>חם</span><span>לוהט 🔥</span></div>';
      var circles = root.querySelector(".poll-circles");
      if (circles) root.insertBefore(meter, circles); else root.appendChild(meter);
    }
    var lsKey = "ohs-article-interest-" + id;
    var mine = "";
    try { mine = localStorage.getItem(lsKey) || ""; } catch (e) {}
    var counts = { yes: 0, no: 0 };
    function paint() {
      var total = counts.yes + counts.no;
      ["yes", "no"].forEach(function (side) {
        var btn = root.querySelector('[data-poll="' + side + '"]');
        if (!btn) return;
        var pct = total ? Math.round((counts[side] / total) * 100) : 0;
        var badge = btn.querySelector("[data-poll-badge]");
        var pctEl = btn.querySelector("[data-poll-pct]");
        if (badge) { badge.hidden = false; badge.textContent = counts[side].toLocaleString("he-IL"); }
        if (pctEl) { pctEl.hidden = false; pctEl.textContent = pct + "%"; }
        btn.classList.toggle("selected", mine === side);
        btn.setAttribute("aria-pressed", mine === side ? "true" : "false");
        btn.disabled = !!mine;
      });
      var status = root.querySelector("[data-poll-status]");
      if (status) status.textContent = total
        ? "סך הכול " + total.toLocaleString("he-IL") + " הצבעות של הקוראים." + (mine ? " תודה שהצבעתם!" : "")
        : "עדיין אין הצבעות — היו הראשונים!";
      var yesPct = total ? Math.round((counts.yes / total) * 100) : 0;
      var label = !total ? "עדיין אין הצבעות" : yesPct >= 85 ? "לוהט 🔥" : yesPct >= 65 ? "חם" : yesPct >= 40 ? "מתחמם" : "קר";
      var fill = root.querySelector(".nm-fill"), needle = root.querySelector(".nm-needle");
      var nmPct = root.querySelector(".nm-pct"), nmLabel = root.querySelector(".nm-label");
      var meterEl = root.querySelector(".neon-meter");
      if (fill) fill.style.width = yesPct + "%";
      if (needle) needle.style.insetInlineStart = "calc(" + yesPct + "% - 2px)";
      if (nmPct) nmPct.textContent = yesPct + "% אמרו כן";
      if (nmLabel) nmLabel.textContent = label;
      if (meterEl) meterEl.setAttribute("aria-label", "מד העניין: " + yesPct + " אחוז אמרו כן, " + label);
    }
    ["yes", "no"].forEach(function (side) {
      var btn = root.querySelector('[data-poll="' + side + '"]');
      if (!btn) return;
      var clone = btn.cloneNode(true);
      btn.parentNode.replaceChild(clone, btn);
      clone.addEventListener("click", function () {
        if (mine) return;
        mine = side;
        try { localStorage.setItem(lsKey, side); } catch (e) {}
        var counted = window.ohsVoteLog ? window.ohsVoteLog("art" + id + "-" + side) : true;
        if (!counted) {
          paint();
          Promise.all([get("article-interest-" + id + "-yes"), get("article-interest-" + id + "-no")])
            .then(function (vals) { counts.yes = vals[0]; counts.no = vals[1]; paint(); });
          return;
        }
        counts[side] += 1;
        paint();
        track("article_interest", { article: id, answer: side });
        hit("article-interest-" + id + "-" + side).then(function (v) {
          if (v) { counts[side] = v; paint(); }
        });
      });
    });
    Promise.all([get("article-interest-" + id + "-yes"), get("article-interest-" + id + "-no")])
      .then(function (vals) { counts.yes = vals[0]; counts.no = vals[1]; paint(); });
    paint();
  }

  /* ---- מדידת לחיצות מרכזיות ---- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest("[data-article], .card, .cards-grid a")) track("article_open");
    else if (t.closest(".nextprev a, .nextprev button, .related a, .related button")) track("next_article");
    else if (t.closest('a[href*="book"], a[href*="books"]')) track("book_open");
    else if (t.closest('a[href*="disney"]')) track("disney_open");
    else if (t.closest('a[href*="heat.html"]')) track("heat_open");
    else if (t.closest('a[href*="fun.html"]')) track("fun_open");
  }, true);

  var css = document.createElement("style");
  css.textContent =
    ".music-dim .md-grid{display:grid;grid-template-columns:1fr;gap:.7rem;margin-top:1rem}" +
    "@media(min-width:640px){.music-dim .md-grid{grid-template-columns:repeat(3,1fr)}}" +
    ".music-dim .md-count{position:relative;display:block;color:#FFE8A3;font-size:.85rem;font-weight:700;margin-top:.35rem}" +
    ".music-dim .wp-opt{min-height:5.2rem}" +
    ".music-dim .md-comments{margin:.9rem 0 0;font-weight:900;color:#FFE8A3;line-height:1.6;text-align:center}" +
    ".music-dim .md-comment-box{margin-top:1rem;background:#fff;border:2px solid #F6C453;border-radius:1rem;padding:.8rem .7rem .4rem;text-align:right}" +
    ".music-dim .md-comment-box h3{margin:0 0 .4rem;color:#3A0715;font-size:1.05rem;font-weight:900;line-height:1.4}" +
    ".music-dim .md-comment-box #graphcomment{min-height:300px}" +
    ".neon-meter{max-width:30rem;margin:1.3rem auto .2rem;padding:1rem 1rem .8rem;border:2px solid #FF008C;border-radius:1.1rem;background:radial-gradient(120% 160% at 50% 0%,rgba(255,0,140,.35),rgba(9,3,7,.9) 65%);box-shadow:0 0 22px rgba(255,0,140,.55),inset 0 0 18px rgba(246,196,83,.25)}" +
    ".nm-top{display:flex;justify-content:space-between;align-items:center;gap:.6rem;color:#FFE8A3;font-weight:900}" +
    ".nm-label{font-size:1.25rem;text-shadow:0 0 12px #FF008C}.nm-pct{color:#fff;text-shadow:0 0 10px #F6C453;white-space:nowrap}" +
    ".nm-track{position:relative;height:1.35rem;margin-top:.75rem;border:2px solid #F6C453;border-radius:999px;background:rgba(255,255,255,.12);overflow:visible;box-shadow:inset 0 0 12px rgba(0,0,0,.7)}" +
    ".nm-fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#C40072,#FF008C 55%,#F6C453);box-shadow:0 0 18px #FF008C;transition:width .7s ease}" +
    ".nm-needle{position:absolute;top:-.45rem;width:4px;height:2.2rem;border-radius:4px;background:#fff;box-shadow:0 0 12px #fff,0 0 18px #FF008C;transition:inset-inline-start .7s ease}" +
    ".nm-scale{display:flex;justify-content:space-between;margin-top:.55rem;color:#FFE8A3;font-size:.85rem;font-weight:800}" +
    ".article-poll h2{font-size:clamp(.95rem,4.8vw,1.25rem);white-space:nowrap;line-height:1.25}" +
    ".article-poll .poll-sub{font-size:clamp(.68rem,3.4vw,.85rem);white-space:nowrap;max-width:none;line-height:1.35;margin-top:.3rem}";
  document.head.appendChild(css);

  function ensureAll() { ensureMusic(); enhanceArticlePoll(); }
  function start() {
    ensureAll();
    var app = document.getElementById("app");
    if (app && window.MutationObserver) {
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t); t = setTimeout(ensureAll, 150);
      }).observe(app, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
