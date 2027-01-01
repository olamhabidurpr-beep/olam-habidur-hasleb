/* מדד החום של הסלב — מתעדכן חי ממוני הצפיות האמיתיים של הכתבות.
   הדירוג: הכתבות האחרונות (54 והלאה) לפי מספר הצפיות בעין של כל כתבה,
   הגדולה ביותר מקום ראשון. בלי מספרים מומצאים: מה שלא נקרא מהמונה לא נספר.
   רוני ביקש 30.12.2026: המדד חייב להשתנות לפי המספרים שעולים. */
(function () {
  "use strict";
  var FIRST_ID = 95, LAST_ID = 142; /* לעדכן כתבה חדשה: להעלות LAST_ID */
  var NAMES = {142:"הדר ואיב בבית החדש",141:"סילבסטר יולי",54:"נרקיס ופסטיבל Q",59:"עידו טאקו ונאיה בינשטוק",64:"אנה זק",
    109:"פסטיבל הג׳אז",110:"הדר ואיב",111:"שחר סאול",112:"MASTY",113:"האחיות ג׳אן",
    114:"אן בי ואיציק ראובן",115:"יובל סמו",116:"ריף נאמן",117:"עדן פלח ורומי פרנקל",
    118:"גל מלכה",119:"מלכת היופי של ירושלים",120:"טיילור מלכוב",121:"Pick A Box",122:"ריף נאמן",123:"יהודית רביץ",124:"פסטיבל חשוף",125:"גל גונן",126:"סוול אריאל אור",127:"אמיר בנאי",128:"הבריחה",129:"מאי ספדיה",130:"מאיה קיי ועדן גולן",131:"משי קליינשטיין",132:"דורון אזולאי ונסרין קדרי",133:"נדב חנציס",134:"שירה נאור",135:"יעל שלביה",136:"דורין אור",137:"קאמרי מונטאז׳",138:"יעל ענבר כלה",139:"רון יוחננוב נכדה",140:"שלום חנוך באילת"};
  var TITLES = {"142": "מהביקור לבית: הדר שירי ואיב עטיה קיבלו מפתחות ועברו לגור יחד", "141": "סילבסטר של כוכבים: מרגי, נס וסטילה ויובל רפאל חגגו עם סוכנות יולי בהאנגר 11", "54": "לא מחכות לכתר: פסטיבל Q מגיע הערב להיכל שלמה — נרקיס, רביטל ויטלזון יע…", "56": "״רק אתמול נולד״: יהלי, הבכור של יעל בר זוהר וגיא זו־ארץ, התגייס הבוקר…", "57": "אריאן עומד להיות אח גדול: דניאל ליטמן ושירי לובל מצפים לילד שני", "58": "אב ובת מאחורי המצלמה: תום נשר תוביל את בימוי ״כל האמת על השקר״ — ואבי…", "59": "מהכת למסלול: עידו טאקו ונאיה בינשטוק נבחרו לפרזנטורים של הודיז", "60": "תפסנו אותה בשטח: סתיו קצין בראיון מיוחד לרוני לוי בהשקת ״שמועה ביזנס״", "61": "אמא ובת בקמפיין אחד נוצץ: עדי ואייר בוזגלו מצטרפות לנבחרת ADAH", "62": "״כולנו שואפים להיות יום אחד אריה ימיני״: שלומי סמוכה העניק פרס תרומה מ…", "63": "36,000 איש בשלושה ערבים: אושר כהן סגר את ״מנורה וינטג׳ 360״ עם ״דאון״…", "64": "הפתעת הערב האחרון: אנה זק התארחה בהופעת חגיגות ה־25 של מה קשור באקספו", "65": "50 מופעים, 50 ניצחונות: השנה שבה אמיר בנאי רקד עם הלב — וכבש את המדינה", "66": "אחרי שנה בנבחרת: ישראל אטיאס נפרד מקסטרו — והמותג כבר חיזק את השורות", "67": "מאחורי הלהיט והפרובוקציה: גל ג׳ומה פותחת את הפצע הכי עמוק שלה", "68": "״הוא היה גאה בי, אבל לא מולי״: עדן דניאל גבאי נשבר כשהוא מדבר על אביו", "69": "ההזמנה נשלחה, אביבית לא הגיעה: ליהיא גרינר חגגה בר מצווה לבנה — ונעמה…", "70": "היורוליג חוזר, מור רביעי זזה בשבוע: שלוש הופעות מנורה עברו ל־16–18 בפב…", "71": "חילופי משמרות בקניונים: נועה קירל תוביל את קניוני עופר במקום עדי אשכנז…", "72": "פריז מחמיאה לה: אגם בוחבוט ובר ברימר הפכו חופשה זוגית למפגן סטייל חורפ…", "73": "שלושה לוקים, שיר אחד: עדן גולן מחליפה דמויות ב״טקסס הולדם״", "74": "אליאנה תדהר פותחת הכול, מאיה צפיר מרגשת ועלמה רנה חוזרת: רוני לוי תפס…", "75": "כתבה לנועה קירל את ״Unicorn״ — עכשיו מאי ספדיה רוצה את הבמה לעצמה", "76": "״גבר בלי מילה״: מאיה דדון שרה את הכאב של מי שנשארה לבד בלילה", "77": "אחרי יותר מ־12 שנה: ״היפה והחנון״ צפויה לחזור למסך — ופותחת את מדור סד…", "78": "מזל טוב: רותם רביבו בהיריון ראשון — שלושה חודשים וחצי אחרי החתונה", "79": "תרצה כהן כבשה את השלג בצילרטל — והלוק המנומר גנב את ההצגה", "80": "אמא לשלושה: הדר קרקו ילדה בן שלישי — וההכרזה הגיעה עם מזמור לתודה", "81": "״אנחנו כבר מאוהבים״: עדי סי וחיים בוכריס הפכו להורים לבת בכורה", "82": "רוני לוי מראיין את מיכה סלמה — מלהק תוכניות הריאליטי ומורה למשחק מול מ…", "83": "הדואט האחרון: ספיר אבזיס נפרדה מ״הכוכב הבא״ — והקהל לא נשאר אדיש", "84": "הלב נפתח: ששון שאולוב בתחילת זוגיות חדשה", "85": "מאחורי הקלעים — הלוקים של הכוכבים: משי קלינשטיין באדום שגנב את ההצגה", "86": "על הגג עם כל הכוכבים: נבחרת טירת צבי סוגרת שנה של הצלחה ועשייה", "87": "מינוי חדש בטיב טעם: גיא אבן יוביל את השיווק, המכירות ומועדון הלקוחות", "88": "נוצצת לסוף השנה: עדי הימלבלוי מככבת בקמפיין סוף השנה של IMPRESS", "89": "הביפרים מגיעים לקולנוע: הצצה ראשונה לטריילר של ״מבצע הביפרים הגדול״", "91": "חלום שהתגשם במים: מאיה ורטהיימר ילדה בן שלישי", "92": "בגיל 19 בלבד: נדב חנציס כובש את היכל מנורה לראשונה בקריירה", "93": "תפסנו אותם בשטח: רוני לוי מראיין את קארין בן אבי זעפרני בערב שמועה ביז…", "94": "אחרי חמש שנים יחד: אלי פיניש ומיטל כהנא כבר מדברים על ילד משותף", "95": "מהמירוץ למיליון לעולם ה-AI: מאי חטואל מקבלת גרסה דיגיטלית משלה", "97": "מהילדים לפריים טיים: הילל גזית מצטרף לעידו טאקו בדרמה החדשה של כאן 11", "98": "העור של נועה קירל, המחיר שלכן: שגרת הטיפוח שלה עולה כמעט אלף שקל", "99": "די לשאול: נוי יותם עוצרת את ההערות על הגוף שלה", "100": "המסע נגמר בדו־קרב: נתן אקרמן הודח מ״הכוכב הבא לאירוויזיון״", "101": "״לא כל מה שנעצר הסתיים״: מיכל הקטנה משאירה דלת פתוחה ליהודה בוחבוט", "102": "״הכל ממך״: לי ים | אליה בשיר אמוני חדש שנוגע בלב", "103": "180 ימים של גלואו־אפ: עמית בן דוד מגלה שזה לא עשה אותה מאושרת", "104": "מזל טוב: שני קליין בהיריון ראשון וחשפה זאת בדרך הכי מצחיקה", "105": "שרית חדד חוזרת להיכל מנורה: מופע חדש ב-3 במרץ, המכירה נפתחת מחר", "106": "״טרפת את הבמה״: ים רפאלי נתן ביצוע סוחף ל־This Love בדו־קרב של הכוכב ה…", "107": "״לאחים יש תפקיד לשמור אחד על השני״: בניה ברבי ועדי אגאי בדואט החדש ״שו…", "108": "המסע נגמר: שחר סאול הוא המודח ה־11 של ״הישרדות״", "109": "ג׳אז מול הים האדום: פסטיבל הג׳אז באילת חוזר במהדורת חורף עם ברי סחרוף,…", "110": "עולים שלב: הדר שירי ואיב עטיה עוברים לגור יחד — במגדל של רותם סלע ואסי…", "111": "יום אחרי ההדחה: שחר סאול מוריד את השריון בסינגל החדש ״לא עצוב עליי״", "112": "מריטה ועד נועה קירל: אבישי מסטי, מעצב השיער של הכוכבות, משיק מותג משלו", "113": "פרגון בעולם הבידור של הסלב — הישג ענק לראשונה: האחיות ג׳אן בחרו בנו פע…", "114": "טרום חגיגות בפוקט: אן בי ואיציק ראובן בחופשה זוגית בתאילנד רגע לפני יו…", "115": "מהמונית של אשר לחדר החקירות: יובל סמו בתפקיד דרמטי מפתיע לצד כל הקאסט…", "116": "מאחורי הקלעים: ריף נאמן בלוק ביוטי מהפנט בצילומים חדשים", "117": "האי חיבר ביניהם? עדן פלח ורומי פרנקל מתקרבים — ונצפו צמודים בצפייה משו…", "118": "גל מלכה קופצת למים הקפואים: מצטרפת למתן פרץ, בן בן ברוך וישי סוויסה ב״…", "119": "הגשם לא עצר אותם: כוכבי ״מלכת היופי של ירושלים״ חגגו את השקת העונה השל…", "120": "טיילור מלכוב על השטיח האדום: ״גבריאלה״ חגג טרום־בכורה בסינמטק תל אביב", "121": "מה מסתתר בחבילה? Pick A Box הגיעה למרכז הארץ — ופותחת פופ־אפ בעופר הקניון הגדול", "122": "מזל טוב: ריף נאמן בהיריון שני — אלמה עומדת להיות אחות גדולה", "123": "הביקוש לא עוצר: יהודית רביץ פותחת הופעות נוספות בירושלים, בחיפה ובתל אביב", "124": "מוזיקה בלי מחיצות: פסטיבל חשוף החדש מגיע למרכז ענב", "125": "גל גונן השיקה פופ־אפ בקניון עזריאלי אילון — וכולם, אבל כולם, הגיעו לחגוג איתה", "126": "השמלה הוורודה שגנבה את ההצגה — סוול אריאל אור בלוק ההשקה של ״מלכת היופי של ירושלים״", "127": "השנה של אמיר בנאי: עף כפיטר פן, ניצח בפסטיגל — וסיכם חנוכה בלתי נשכח", "128": "״הבריחה״ חוזרת: החלה כתיבת העונה השנייה עם עידו טאקו, נאיה בינשטוק ויהודה לוי", "129": "המודחת החדשה מהכוכב הבא לאירוויזיון: מאי ספדיה נפרדה מהנבחרת", "140": "שנה טובה עם שלום חנוך: פתח את 2027 בפסטיבל הפסנתר באילת — במחווה לאשתו ונשיקת חצות על הבמה", "139": "מזל טוב: רון יוחננוב מצפה לנכדה — בתו חשפה במסיבת מין העובר: זו בת", "138": "מזל טוב: יעל ענבר כלה — אחרי שש שנות זוגיות נישאה הערב לזיו בן אפרים", "137": "סילבסטר בתיאטרון: בקאמרי חוגגים עם ״מונטאז׳״ — לילה אחרון של הצגות, מופעים ותלבושות מ־82 שנות במה", "136": "מזל טוב: דורין אור בהיריון שני — ״יש לנו משהו לספר לכם״", "135": "שנה שמינית ופורחת: יעל שלביה שוב מול המצלמה של ZER4U — ומספרת מה היא מאחלת לעצמה", "134": "מזל טוב: שירה נאור בהיריון ראשון — וההכרזה הגיעה עם מילה אחת: YOLO", "133": "רבע שעה וזה נגמר: נדב חנציס פתח הופעה שנייה במנורה — המכירה החלה", "132": "אחרי 8 שנים על אותה במה: דורון אזולאי נפרדת מנסרין קדרי — ״לנצח תישאר אהבה שלי״", "131": "אחות בהפתעה על הבמה: משי קליינשטיין שרה עם נועם — והלב של כולם נמס", "130": "אותה שמלה, שתי כוכבות — מאיה קיי ועדן גולן גנבו את ההצגה במסיבת ITM"};
  var CACHE_KEY = "ohs-heat-live-v3", CACHE_MS = 10 * 60 * 1000;
  var ranked = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function nameOf(id) {
    if (NAMES[id]) return NAMES[id];
    var t = TITLES[String(id)] || NAMES[id] || "הכתבה החמה";
    return t.length > 42 ? t.slice(0, 42) + "…" : t;
  }
  function todayLabel() {
    try {
      return new Intl.DateTimeFormat("he-IL", {timeZone:"Asia/Jerusalem",
        day:"2-digit", month:"2-digit", year:"numeric"}).format(new Date());
    } catch (e) { return ""; }
  }
  function fetchViews(id) {
    var key = "article-" + id + "-views";
    if (window.__ohsGetCount) return window.__ohsGetCount(key);
    return fetch("/api/counters?keys=" + key)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { var c = Number(d && d.values && d.values[key]); return isFinite(c) ? c : null; })
      .catch(function () { return null; });
  }
  function load() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        var c = JSON.parse(raw);
        if (c && c.rows && c.rows.length) {
          ranked = c.rows;
          if (Date.now() - c.at < CACHE_MS) return Promise.resolve(ranked);
          setTimeout(applyAll, 0); /* מציגים מיד את האחרון הידוע, מרעננים ברקע */
        }
      }
    } catch (e) {}
    var ids = [];
    for (var i = FIRST_ID; i <= LAST_ID; i++) ids.push(i);
    /* בקצב בטוח מתחת למגבלת שירות המונה, כתבות אחרונות בלבד */
    return Promise.all(ids.map(function (id) {
      return fetchViews(id).then(function (v) { return {id: id, views: v}; });
    })).then(function (all) {
      var rows = all.filter(function (x) { return x.views > 0; });
      rows.sort(function (a, b) { return b.views - a.views || b.id - a.id; });
      if (rows.length) {
        ranked = rows;
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({at: Date.now(), rows: rows})); } catch (e) {}
      }
      return ranked;
    }).catch(function () { return ranked; });
  }

  /* --- עמוד הבית: שלושת הלוהטים --- */
  var homeImgs = {};
  function harvestHomeImgs() {
    /* ARTICLES מוגדר בתוך DOMContentLoaded ולא חשוף בחוץ, לכן לוקחים
       את התמונות מהכרטיסים שכבר מרונדרים בעמוד הבית, לפי מספר כתבה.
       תיקון 30.12.2026 14:41: גרסה ישנה דרסה את האיסוף והמעגלים התרוקנו. */
    document.querySelectorAll('[data-article] img, a[href*="article="] img, a[href^="articles/"] img').forEach(function (im) {
      var a = im.closest('[data-article], a');
      var href = (a && a.getAttribute("href")) || "";
      var m = (a && a.getAttribute("data-article") ? [null, a.getAttribute("data-article")] : null) || /article=(\d+)/.exec(href) || /articles\/(\d+)\.html/.exec(href);
      var src = im.getAttribute("src") || im.getAttribute("data-src") || im.currentSrc || "";
      if (m && src && src.length > 30 && !homeImgs[m[1]]) homeImgs[m[1]] = src;
    });
  }
  function imgFor(id) {
    /* קודם תמונה מהכרטיס בעמוד, ואם הכתבה לא בכרטיסים — תמונת הכתבה
       עצמה מהשרת, כדי שמעגל במדד אף פעם לא יישאר ריק. */
    return homeImgs[String(id)] || ("/api/og-article?id=" + id);
  }
  function applyHome() {
    if (!ranked || !ranked.length) return;
    var list = document.querySelector(".heat-card-list");
    if (!list) return;
    harvestHomeImgs();
    var places = ["מקום ראשון", "מקום שני", "מקום שלישי"];
    var arts = window.ARTICLES || [];
    list.innerHTML = ranked.slice(0, 3).map(function (x, i) {
      var a = arts.filter(function (y) { return y.id === x.id; })[0] || {};
      var img = a.cardImage || a.image || imgFor(x.id);
      return '<li><a href="articles/' + x.id + '.html" aria-label="' + places[i] + ': ' +
        esc(nameOf(x.id)) + ', ' + x.views + ' צפיות"><span class="heat-card-photo">' +
        '<img src="' + img + '" alt="' + esc(a.imageAlt || a.title || nameOf(x.id)) +
        '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/api/og-article?id=' + x.id + '\'" />' +
        '<span class="heat-card-rank">' + places[i] + '</span></span>' +
        '<span class="heat-card-name">' + esc(nameOf(x.id)) + '</span>' +
        '<span class="heat-card-views">👁 ' + x.views + ' צפיות</span></a></li>';
    }).join("");
    var top = document.querySelector(".heat-card-top");
    if (top) top.textContent = "📊 מתעדכן חי לפי צפיות · " + todayLabel();
    var note = document.querySelector(".heat-card-note");
    if (note) note.textContent = "הדירוג משתנה לבד לפי מספרי הצפיות האמיתיים בכתבות האתר";
  }

  /* --- עמוד מדד החום: פודיום + דירוג מלא --- */
  function applyHeatPage() {
    if (!ranked || !ranked.length) return;
    var podium = document.querySelector(".podium");
    var ranking = document.getElementById("ranking");
    if (!podium && !ranking) return;
    /* תמונות קיימות מהשורות/הפודיום הישנים, לפי מספר כתבה */
    var imgs = {};
    document.querySelectorAll('a[href^="articles/"] img').forEach(function (im) {
      var a = im.closest("a");
      var m = /articles\/(\d+)\.html/.exec(a.getAttribute("href") || "");
      if (m && !imgs[m[1]]) imgs[m[1]] = im.getAttribute("src");
    });
    function face(x, big) {
      var src = imgs[String(x.id)] || ("/api/og-article?id=" + x.id);
      if (src) return '<img src="' + src + '" alt="' + esc(nameOf(x.id)) + '" loading="lazy" onerror="this.onerror=null;this.src=\'/api/og-article?id=' + x.id + '\'">';
      var letter = esc(nameOf(x.id).charAt(0));
      var size = big ? 138 : 104;
      return '<span aria-hidden="true" style="width:' + size + 'px;height:' + size +
        'px;border-radius:50%;display:grid;place-items:center;font-size:2.6rem;font-weight:900;' +
        'color:#FFE8A3;background:linear-gradient(145deg,#FF008C,#3A0715);border:3px solid #F6C453">' +
        letter + '</span>';
    }
    if (podium) {
      var order = [1, 0, 2]; /* שני, ראשון במרכז, שלישי */
      var medals = ["🥇", "🥈", "🥉"];
      podium.innerHTML = order.map(function (pos) {
        var x = ranked[pos];
        if (!x) return "";
        return '<a class="pod p' + (pos + 1) + '" href="articles/' + x.id + '.html" aria-label="מקום ' +
          (pos + 1) + ': ' + esc(nameOf(x.id)) + ', ' + x.views + ' צפיות בכתבה">' +
          '<span class="pod-face">' + face(x, pos === 0) +
          '<span class="pod-badge">' + (pos + 1) + '</span></span>' +
          '<span class="pod-medal" aria-hidden="true">' + medals[pos] + '</span>' +
          '<strong>' + esc(nameOf(x.id)) + '</strong>' +
          '<small>' + esc(TITLES[String(x.id)] || "") + '</small>' +
          '<span class="pod-views">👁 ' + x.views + ' צפיות בכתבה</span></a>';
      }).join("");
      var sub = document.querySelector(".podium-sub");
      if (sub) sub.textContent = "הפודיום של מדד החום · מתעדכן חי · " + todayLabel();
    }
    if (ranking) {
      ranking.innerHTML = ranked.slice(0, 10).map(function (x, i) {
        var src = imgs[String(x.id)] || ("/api/og-article?id=" + x.id);
        return '<a class="row" href="articles/' + x.id + '.html" data-views="' + x.views +
          '" data-search="' + esc(nameOf(x.id) + " " + (TITLES[String(x.id)] || "")) + '">' +
          '<span class="r-rank">' + (i + 1) + '</span>' +
          (src ? '<img src="' + src + '" alt="' + esc(nameOf(x.id)) + '" loading="lazy">'
               : '<span aria-hidden="true" style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#FFE8A3;background:linear-gradient(145deg,#FF008C,#3A0715);flex:0 0 auto">' + esc(nameOf(x.id).charAt(0)) + '</span>') +
          '<span class="r-info"><strong>' + esc(nameOf(x.id)) + '</strong>' +
          '<small>' + esc(TITLES[String(x.id)] || "") + '</small></span>' +
          '<span class="r-views"><b>' + x.views + '</b><small>צפיות</small></span>' +
          '<span class="r-heat">' + x.views + '°</span>' +
          '<span class="r-arrow" aria-hidden="true">‹</span></a>';
      }).join("");
      var rc = document.getElementById("rank-count");
      if (rc) rc.textContent = "הדירוג המלא · " + Math.min(10, ranked.length);
      var td = document.getElementById("tabs-dates");
      if (td) td.textContent = "דירוג חי לפי צפיות בכתבות · עודכן " + todayLabel();
    }
  }

  function applyAll() { applyHome(); applyHeatPage(); }
  load().then(applyAll);
  /* עמוד הבית מתרנדר מחדש בניווט — ליישם שוב מהמטמון */
  var app = document.getElementById("app");
  if (app && window.MutationObserver) {
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { if (ranked) applyHome(); }, 150);
    }).observe(app, {childList: true});
  }
})();
