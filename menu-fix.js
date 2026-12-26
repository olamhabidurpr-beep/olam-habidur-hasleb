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
    ["עולם הכיף", "fun.html"],
    ["הקו הפתוח: פניות הציבור", "feedback.html"],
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

    var title = document.createElement("h2");
    title.textContent = "תפריט האתר";
    title.style.cssText = "margin:.5rem 0 1rem;color:#FFE8A3";
    inner.appendChild(title);

    links.forEach(function (item) {
      var a = document.createElement("a");
      a.href = item[1];
      a.textContent = item[0];
      a.style.cssText = "display:block;padding:.9rem 1rem;margin:.55rem 0;border:1px solid rgba(246,196,83,.55);border-radius:1rem;background:linear-gradient(160deg,rgba(196,0,114,.3),rgba(9,3,7,.96));color:#FFF3D6;text-decoration:none;font-weight:800";
      inner.appendChild(a);
    });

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
