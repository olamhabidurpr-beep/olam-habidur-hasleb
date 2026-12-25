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
    ".weekly-poll{margin:1.4rem 0;border:2px solid #C9A44C;border-radius:1.125rem;background:linear-gradient(135deg,#16264c,#0a1329);color:#fff;padding:1.3rem 1.1rem;box-shadow:0 6px 22px rgba(10,19,41,.25)}" +
    ".weekly-poll .wp-kicker{color:#f2d98c;font-weight:900;font-size:.85rem;margin:0}" +
    ".weekly-poll h2{margin:.25rem 0 0;font-size:1.45rem;font-weight:900;line-height:1.35}" +
    ".weekly-poll .wp-sub{color:#dbe3f2;margin:.4rem 0 0;line-height:1.6}" +
    ".weekly-poll .wp-opts{display:grid;gap:.7rem;margin-top:1rem}" +
    "@media(min-width:640px){.weekly-poll .wp-opts{grid-template-columns:1fr 1fr}}" +
    ".weekly-poll .wp-opt{position:relative;overflow:hidden;text-align:right;border:1px solid rgba(232,200,122,.7);background:rgba(255,255,255,.07);color:#fff;border-radius:.9rem;padding:.9rem 1rem;font:inherit;cursor:pointer;width:100%}" +
    ".weekly-poll .wp-opt:hover{background:rgba(255,255,255,.13)}" +
    ".weekly-poll .wp-opt[disabled]{cursor:default}" +
    ".weekly-poll .wp-bar{position:absolute;inset:0;background:rgba(212,164,55,.35);width:0;transition:width .6s ease}" +
    ".weekly-poll .wp-row{position:relative;display:flex;justify-content:space-between;align-items:center;gap:.6rem}" +
    ".weekly-poll .wp-name{font-weight:900;font-size:1.1rem}" +
    ".weekly-poll .wp-desc{display:block;color:#dbe3f2;font-size:.85rem;font-weight:400;margin-top:.15rem}" +
    ".weekly-poll .wp-pct{font-weight:900;color:#f2d98c;font-size:1.15rem;white-space:nowrap}" +
    ".weekly-poll .wp-foot{color:#dbe3f2;font-size:.85rem;margin:.8rem 0 0}" +
    ".weekly-poll .wp-mine{outline:2px solid #f2d98c}";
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
    var showResults = !!mine;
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
        : "הצבעה אחת לכל מכשיר. התוצאות יופיעו מיד אחרי ההצבעה.") + "</p>";
    if (!mine) {
      var btns = section.querySelectorAll("[data-poll-opt]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener("click", function () {
          var key = this.getAttribute("data-poll-opt");
          markVoted(key);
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
    if (votedFor()) load(section);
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
