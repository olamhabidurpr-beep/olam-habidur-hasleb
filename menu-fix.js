(function () {
  "use strict";
  var btn = document.getElementById("menu-open");
  if (!btn || window.__menuFallbackReady) return;
  window.__menuFallbackReady = true;

  var links = [
    ["ראשי", "/"],
    ["תפסנו אותם בשטח", "interviews.html"],
    ["נועה שחר", "noa.html"],
    ["מדור ספרים", "books.html"],
    ["מהדורת חדשות בידור", "edition.html"],
    ["מצעד המוזיקה השבועי", "chart.html"],
    ["מדד החום של הסלב", "heat.html"],
    ["סקרים וכיף", "fun.html"],
    ["לוח שנה", "calendar.html"],
    ["קיר לאהובים והגדולים שלנו", "memorial.html"]
  ];

  function closeFallback() {
    var box = document.getElementById("menu-fallback");
    if (box) box.remove();
    document.body.style.overflow = "";
    btn.setAttribute("aria-expanded", "false");
  }

  function openFallback() {
    closeFallback();
    var box = document.createElement("div");
    box.id = "menu-fallback";
    box.className = "menu";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "תפריט האתר");
    box.style.zIndex = "9999";

    var inner = document.createElement("div");
    inner.className = "in";
    inner.style.paddingTop = "1rem";

    var close = document.createElement("button");
    close.type = "button";
    close.textContent = "✕ סגירת התפריט";
    close.setAttribute("aria-label", "סגירת התפריט");
    close.style.cssText = "display:block;margin:0 0 1rem;padding:.7rem 1rem;border:1px solid #F6C453;border-radius:999px;background:#3A0715;color:#FFE8A3;font:inherit;font-weight:800;cursor:pointer";
    close.addEventListener("click", closeFallback);
    inner.appendChild(close);

    var polls = document.createElement("section");
    polls.setAttribute("aria-label", "סקרים מובילים");
    polls.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem">' +
      '<div><h2 style="margin:0;font-size:1.55rem;font-weight:900;color:#fff">אתם קובעים</h2>' +
      '<p style="margin:.25rem 0 0;font-size:.92rem;color:rgba(255,243,214,.78)">מה הכי אהוב ומה הכי מסקרן אתכם?</p></div>' +
      '<span style="flex-shrink:0;padding:.32rem .8rem;border:1px solid rgba(0,229,233,.75);border-radius:999px;color:#00E5E9;font-size:.8rem;font-weight:900">סקרים מובילים</span></div>' +
      '<a href="heat.html" style="display:flex;align-items:center;gap:.95rem;margin-top:.85rem;padding:1rem 1.05rem;border:1px solid rgba(255,0,140,.7);border-radius:1rem;background:linear-gradient(90deg,rgba(255,0,140,.30),rgba(58,7,21,.72));color:#fff;text-decoration:none">' +
      '<span style="color:#FF008C;font-size:1.7rem;line-height:1">♥</span><span style="flex:1"><strong style="display:block;font-size:1.2rem">האהובים שלכם</strong>' +
      '<span style="display:block;margin-top:.15rem;font-size:.9rem;color:rgba(255,243,214,.8)">מי נכנס לכם ללב?</span></span><span style="color:#FF008C;font-size:1.7rem">›</span></a>' +
      '<a href="fun.html" style="display:flex;align-items:center;gap:.95rem;margin-top:.85rem;padding:1rem 1.05rem;border:1px solid rgba(0,229,233,.55);border-radius:1rem;background:linear-gradient(90deg,rgba(0,229,233,.18),rgba(9,3,7,.82));color:#fff;text-decoration:none">' +
      '<span style="color:#00E5E9;font-size:1.7rem;line-height:1">◉</span><span style="flex:1"><strong style="display:block;font-size:1.2rem">המסקרנים שלכם</strong>' +
      '<span style="display:block;margin-top:.15rem;font-size:.9rem;color:rgba(255,243,214,.8)">על מי תרצו לקרוא?</span></span><span style="color:#00E5E9;font-size:1.7rem">›</span></a>';
    inner.appendChild(polls);

    var title = document.createElement("h2");
    title.textContent = "מדורים";
    title.style.cssText = "margin:1.6rem 0 .4rem;font-size:.95rem;font-weight:900;color:#E6C87A";
    inner.appendChild(title);

    links.forEach(function (item) {
      var a = document.createElement("a");
      a.href = item[1];
      a.innerHTML = "<span></span><span style=\"color:#F6C453;font-size:1.45rem;line-height:1\">›</span>";
      a.firstChild.textContent = item[0];
      a.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:1.02rem .15rem;border-bottom:1px solid rgba(255,255,255,.13);color:#fff;text-decoration:none;font-size:1.22rem;font-weight:900";
      inner.appendChild(a);
    });

    var talk = document.createElement("a");
    talk.href = "feedback.html";
    talk.textContent = "דברו איתנו";
    talk.style.cssText = "display:block;margin:1.3rem 0 .35rem;padding:1.02rem;border-radius:999px;text-align:center;background:linear-gradient(90deg,#FF008C,#C40072);color:#fff;font-size:1.18rem;font-weight:900;text-decoration:none;box-shadow:0 0 22px rgba(255,0,140,.5)";
    inner.appendChild(talk);

    box.appendChild(inner);
    document.body.appendChild(box);
    document.body.style.overflow = "hidden";
    btn.setAttribute("aria-expanded", "true");
    close.focus();
  }

  btn.addEventListener("click", function (event) {
    if (window.__menuReady) return;
    event.preventDefault();
    openFallback();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeFallback();
  });
})();
