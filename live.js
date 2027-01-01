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
  PAGE_LABELS.article = "📰 נמצא בכתבה באתר";

  /* כותרות כתבות לתצוגה בפאנל — עובד גם בעמודי פינות בלי רשימת כתבות. לעדכן בכל כתבה חדשה. */
  var ARTICLE_TITLES = {"142": "מהביקור לבית: הדר שירי ואיב עטיה קיבלו מפתחות ועברו לגור יחד", "141": "סילבסטר של כוכבים: מרגי, נס וסטילה ויובל רפאל חגגו עם סוכנות יולי בהאנגר 11", "1": "הסדרה החדשה של אסי עזר: אלה הליהוקים שכולם ידברו עליהם", "2": "נחשף: זו הסדרה החדשה של רותם סלע — ״בנבג׳י״", "3": "פרק ב׳: ספיר נרקיס בזוגיות חדשה", "4": "״האמא הייתה הדמות הגדולה מכולן״: עולם התרבות נפרד מלירית בלבן ז״ל", "5": "מהבארבי באהבה: הלוק הרטרו של נטע ברזילי שאי אפשר לשכוח", "6": "הערב האחרון של היסטריה: אגם בוחבוט חתמה בלוק שחור דרמטי", "7": "השם נחשף: כך קוראים לבתה השנייה של רוני דלומי", "8": "הישג מרגש: רותם סלע וצוות ״ראיון מיוחד״ זכו בפרס מצוינות", "9": "כבוד גדול: שלמה ארצי יקבל את אות יצחק נבון ללכידות חברתית", "10": "את זה לא ראינו מגיע: ליאם גולן ורומי יוסיפוף במשבר?", "11": "דניאל חוזר? תומר קאפון במגעים לעונה השלישית של ״תאג״ד״", "12": "מור בדרך לתביעה? האזהרה החריגה של נוי אלוש על השיר החדש", "13": "״שיחות עם הירח״: דניאלה גלבוע משחררת סינגל שלישי", "14": "אחרי ״הבריחה״: נאיה בינשטוק נבחרה לפנים המובילות של סקארה", "15": "הצעד הבא: תומר הכהן ומיה מינץ עוברים לגור יחד", "16": "אהבה מאחורי הקלעים: אייל לוי בזוגיות חדשה עם תמר מעוז", "17": "אחרי שנתיים של זוגיות: מאור ברוכמן ואמיר מנור התארסו", "18": "מהריאליטי למשחק: תקוה גדעון מצטרפת לעונה החדשה של ״חברות״", "19": "בשעה טובה: ליאל אלי ושי עמר מצפים לילד שני", "20": "ליהוק מסקרן: אריאל סיטבון מצטרפת לעונה החדשה של ״חזי ובניו״", "21": "זה רשמי: שחר סאול ולרה גרינסס ביחד — וגם גרים יחד", "22": "בגיל 26 בלבד: הגר יפת הפכה לאם לשניים", "23": "עשרה חודשים אחרי הגירושים: רינת בר בזוגיות חדשה", "24": "אייל גולן ואגם בוחבוט נפגשו באולפן — בדרך לדואט?", "25": "בית המשפט קבע: נאור ציון ישלם לאופירה אסייג 230 אלף שקל — והסרטונים יו…", "26": "הפנים החדשות של גלי: ירדן הראל מובילה את קמפיין החורף", "27": "כ־125 אלף שקל של נתינה: טיב טעם פותחת שנה למען חלאסרטן", "29": "הגביע הוא שלהם: כוכבי הבידור חגגו שנה ל־GO", "30": "אהבה חדשה ללירן דנינו: זו בת הזוג שנכנסה לחייו", "31": "האחיות ג׳אן יוצאות מהצללים: סינגל בכורה שמכוון לפסגת הפופ", "32": "אחרי הפרידה: עדן חסון עובר לפנטהאוז על הים", "33": "נרקיס על הזוגיות החדשה: ״זה סיכון, אבל זה דבר מדהים״", "34": "מהמקום ה־11 לפסגה: עדן בן זקן כובשת את מצעד ההיטליסט", "35": "ארבעה חודשים אחרי סערת החתונה: אור לוזון עוברת לקדמת הבמה", "36": "שלוש שנים אחרי: הרגע שבו אגם בוחבוט עצרה את ״הכוכב הבא״ עם ״לראות את ה…", "37": "בלעדי: עידן אלתרמן הדליק את פסטיבל האורות בחי פארק קריית מוצקין", "38": "שנה אחרי הפרידה: אלין גולן שחררה את ״דצמבר״ — וגנבה את ההצגה עם הדלמטי…", "39": "מהמשחק למסך הגדול: הטריילר הראשון של ״האגדה של זלדה״ כבר כאן", "40": "״מטוטלת״: מותחן האימה בהפקת דארן ארונופסקי מגיע לקולנוע", "41": "נרניה נולדת מחדש: גרטה גרוויג, מריל סטריפ ודניאל קרייג בטריילר החדש", "42": "רוברט פטינסון צד טורפים בפריים־טיים: הדרמה שכל העולם מדבר עליה", "43": "״הכייס האחרון בניו יורק״: ג׳ון טורטורו גונב את ההצגה", "44": "100 אלף כרטיסים עוד לפני היציאה: ״הנוקמים: עלייתו של ד״ר דום״ שבר שיא…", "45": "הומר כקפטן אמריקה, בארט כטור: הסימפסונים חוזרים לקולנוע וצוחקים על הנו…", "46": "מיילס מוראלס חוזר לקרב האחרון: הטריילר של ״ספיידרמן: מעבר לממדי העכביש…", "47": "מהמגרש למטבח: ליאם גולן וארז איסקוב פותחים מסעדה ב־12 מיליון שקל", "48": "״אשת חלומותיי״: שלומית מלכה ובן הזוג דילן שטרית כבר לא מסתירים", "49": "מהמסך למדים: אמילי מדואל התגייסה — וההורים מהטלוויזיה נפרדו ממנה בלשכת…", "50": "חמש בחוץ, ישראל בפנים: אירוויזיון 2027 גדל ל־36 מדינות", "51": "יד ביד בדיזנגוף: דודו פארוק ואזיליה בנקס כבר לא מסתירים", "52": "הלב של יואל תפוס: עידו טאקו בזוגיות חדשה עם מאיה פנחסי", "53": "אובר, אמילי: העונה האחרונה של ״אמילי בפריז״ עלתה היום — מיוון ומונקו ו…", "54": "לא מחכות לכתר: פסטיבל Q מגיע הערב להיכל שלמה — נרקיס, רביטל ויטלזון יע…", "56": "״רק אתמול נולד״: יהלי, הבכור של יעל בר זוהר וגיא זו־ארץ, התגייס הבוקר…", "57": "אריאן עומד להיות אח גדול: דניאל ליטמן ושירי לובל מצפים לילד שני", "58": "אב ובת מאחורי המצלמה: תום נשר תוביל את בימוי ״כל האמת על השקר״ — ואבי…", "59": "מהכת למסלול: עידו טאקו ונאיה בינשטוק נבחרו לפרזנטורים של הודיז", "60": "תפסנו אותה בשטח: סתיו קצין בראיון מיוחד לרוני לוי בהשקת ״שמועה ביזנס״", "61": "אמא ובת בקמפיין אחד נוצץ: עדי ואייר בוזגלו מצטרפות לנבחרת ADAH", "62": "״כולנו שואפים להיות יום אחד אריה ימיני״: שלומי סמוכה העניק פרס תרומה מ…", "63": "36,000 איש בשלושה ערבים: אושר כהן סגר את ״מנורה וינטג׳ 360״ עם ״דאון״…", "64": "הפתעת הערב האחרון: אנה זק התארחה בהופעת חגיגות ה־25 של מה קשור באקספו", "65": "50 מופעים, 50 ניצחונות: השנה שבה אמיר בנאי רקד עם הלב — וכבש את המדינה", "66": "אחרי שנה בנבחרת: ישראל אטיאס נפרד מקסטרו — והמותג כבר חיזק את השורות", "67": "מאחורי הלהיט והפרובוקציה: גל ג׳ומה פותחת את הפצע הכי עמוק שלה", "68": "״הוא היה גאה בי, אבל לא מולי״: עדן דניאל גבאי נשבר כשהוא מדבר על אביו", "69": "ההזמנה נשלחה, אביבית לא הגיעה: ליהיא גרינר חגגה בר מצווה לבנה — ונעמה…", "70": "היורוליג חוזר, מור רביעי זזה בשבוע: שלוש הופעות מנורה עברו ל־16–18 בפב…", "71": "חילופי משמרות בקניונים: נועה קירל תוביל את קניוני עופר במקום עדי אשכנז…", "72": "פריז מחמיאה לה: אגם בוחבוט ובר ברימר הפכו חופשה זוגית למפגן סטייל חורפ…", "73": "שלושה לוקים, שיר אחד: עדן גולן מחליפה דמויות ב״טקסס הולדם״", "74": "אליאנה תדהר פותחת הכול, מאיה צפיר מרגשת ועלמה רנה חוזרת: רוני לוי תפס…", "75": "כתבה לנועה קירל את ״Unicorn״ — עכשיו מאי ספדיה רוצה את הבמה לעצמה", "76": "״גבר בלי מילה״: מאיה דדון שרה את הכאב של מי שנשארה לבד בלילה", "77": "אחרי יותר מ־12 שנה: ״היפה והחנון״ צפויה לחזור למסך — ופותחת את מדור סד…", "78": "מזל טוב: רותם רביבו בהיריון ראשון — שלושה חודשים וחצי אחרי החתונה", "79": "תרצה כהן כבשה את השלג בצילרטל — והלוק המנומר גנב את ההצגה", "80": "אמא לשלושה: הדר קרקו ילדה בן שלישי — וההכרזה הגיעה עם מזמור לתודה", "81": "״אנחנו כבר מאוהבים״: עדי סי וחיים בוכריס הפכו להורים לבת בכורה", "82": "רוני לוי מראיין את מיכה סלמה — מלהק תוכניות הריאליטי ומורה למשחק מול מ…", "83": "הדואט האחרון: ספיר אבזיס נפרדה מ״הכוכב הבא״ — והקהל לא נשאר אדיש", "84": "הלב נפתח: ששון שאולוב בתחילת זוגיות חדשה", "85": "מאחורי הקלעים — הלוקים של הכוכבים: משי קלינשטיין באדום שגנב את ההצגה", "86": "על הגג עם כל הכוכבים: נבחרת טירת צבי סוגרת שנה של הצלחה ועשייה", "87": "מינוי חדש בטיב טעם: גיא אבן יוביל את השיווק, המכירות ומועדון הלקוחות", "88": "נוצצת לסוף השנה: עדי הימלבלוי מככבת בקמפיין סוף השנה של IMPRESS", "89": "הביפרים מגיעים לקולנוע: הצצה ראשונה לטריילר של ״מבצע הביפרים הגדול״", "91": "חלום שהתגשם במים: מאיה ורטהיימר ילדה בן שלישי", "92": "בגיל 19 בלבד: נדב חנציס כובש את היכל מנורה לראשונה בקריירה", "93": "תפסנו אותם בשטח: רוני לוי מראיין את קארין בן אבי זעפרני בערב שמועה ביז…", "94": "אחרי חמש שנים יחד: אלי פיניש ומיטל כהנא כבר מדברים על ילד משותף", "95": "מהמירוץ למיליון לעולם ה-AI: מאי חטואל מקבלת גרסה דיגיטלית משלה", "97": "מהילדים לפריים טיים: הילל גזית מצטרף לעידו טאקו בדרמה החדשה של כאן 11", "98": "העור של נועה קירל, המחיר שלכן: שגרת הטיפוח שלה עולה כמעט אלף שקל", "99": "די לשאול: נוי יותם עוצרת את ההערות על הגוף שלה", "100": "המסע נגמר בדו־קרב: נתן אקרמן הודח מ״הכוכב הבא לאירוויזיון״", "101": "״לא כל מה שנעצר הסתיים״: מיכל הקטנה משאירה דלת פתוחה ליהודה בוחבוט", "102": "״הכל ממך״: לי ים | אליה בשיר אמוני חדש שנוגע בלב", "103": "180 ימים של גלואו־אפ: עמית בן דוד מגלה שזה לא עשה אותה מאושרת", "104": "מזל טוב: שני קליין בהיריון ראשון וחשפה זאת בדרך הכי מצחיקה", "105": "שרית חדד חוזרת להיכל מנורה: מופע חדש ב-3 במרץ, המכירה נפתחת מחר", "106": "״טרפת את הבמה״: ים רפאלי נתן ביצוע סוחף ל־This Love בדו־קרב של הכוכב ה…", "107": "״לאחים יש תפקיד לשמור אחד על השני״: בניה ברבי ועדי אגאי בדואט החדש ״שו…", "108": "המסע נגמר: שחר סאול הוא המודח ה־11 של ״הישרדות״", "109": "ג׳אז מול הים האדום: פסטיבל הג׳אז באילת חוזר במהדורת חורף עם ברי סחרוף,…", "110": "עולים שלב: הדר שירי ואיב עטיה עוברים לגור יחד — במגדל של רותם סלע ואסי…", "111": "יום אחרי ההדחה: שחר סאול מוריד את השריון בסינגל החדש ״לא עצוב עליי״", "112": "מריטה ועד נועה קירל: אבישי מסטי, מעצב השיער של הכוכבות, משיק מותג משלו", "113": "פרגון בעולם הבידור של הסלב — הישג ענק לראשונה: האחיות ג׳אן בחרו בנו פע…", "114": "טרום חגיגות בפוקט: אן בי ואיציק ראובן בחופשה זוגית בתאילנד רגע לפני יו…", "115": "מהמונית של אשר לחדר החקירות: יובל סמו בתפקיד דרמטי מפתיע לצד כל הקאסט…", "116": "מאחורי הקלעים: ריף נאמן בלוק ביוטי מהפנט בצילומים חדשים", "117": "האי חיבר ביניהם? עדן פלח ורומי פרנקל מתקרבים — ונצפו צמודים בצפייה משו…", "118": "גל מלכה קופצת למים הקפואים: מצטרפת למתן פרץ, בן בן ברוך וישי סוויסה ב״…", "119": "הגשם לא עצר אותם: כוכבי ״מלכת היופי של ירושלים״ חגגו את השקת העונה השל…", "120": "טיילור מלכוב על השטיח האדום: ״גבריאלה״ חגג טרום־בכורה בסינמטק תל אביב", "121": "מה מסתתר בחבילה? Pick A Box הגיעה למרכז הארץ — ופותחת פופ־אפ בעופר הקניון הגדול", "122": "מזל טוב: ריף נאמן בהיריון שני — אלמה עומדת להיות אחות גדולה", "123": "הביקוש לא עוצר: יהודית רביץ פותחת הופעות נוספות בירושלים, בחיפה ובתל אביב", "124": "מוזיקה בלי מחיצות: פסטיבל ״חשוף״ החדש מגיע למרכז ענב — נינט, רונה קינן ושאנן סטריט בפנים", "125": "גל גונן השיקה פופ־אפ בקניון עזריאלי אילון — וכולם, אבל כולם, הגיעו לחגוג איתה", "126": "השמלה הוורודה שגנבה את ההצגה: סוול אריאל אור בלוק ההשקה של ״מלכת היופי של ירושלים״", "127": "השנה של אמיר בנאי: עף כפיטר פן, ניצח בפסטיגל — וסיכם חנוכה בלתי נשכח", "128": "החלה הכתיבה של העונה ה־2 של ״הבריחה״ — והגעגועים של הקהל כבר מורגשים", "129": "המודחת החדשה מהכוכב הבא לאירוויזיון: מאי ספדיה נפרדה מהנבחרת", "140": "שנה טובה עם שלום חנוך: פתח את 2027 בפסטיבל הפסנתר באילת — במחווה לאשתו ונשיקת חצות על הבמה", "139": "מזל טוב: רון יוחננוב מצפה לנכדה — בתו חשפה במסיבת מין העובר: זו בת", "138": "מזל טוב: יעל ענבר כלה — אחרי שש שנות זוגיות נישאה הערב לזיו בן אפרים", "137": "סילבסטר בתיאטרון: בקאמרי חוגגים עם ״מונטאז׳״ — לילה אחרון של הצגות, מופעים ותלבושות מ־82 שנות במה", "136": "מזל טוב: דורין אור בהיריון שני — ״יש לנו משהו לספר לכם״", "135": "שנה שמינית ופורחת: יעל שלביה שוב מול המצלמה של ZER4U — ומספרת מה היא מאחלת לעצמה", "134": "מזל טוב: שירה נאור בהיריון ראשון — וההכרזה הגיעה עם מילה אחת: YOLO", "133": "רבע שעה וזה נגמר: נדב חנציס פתח הופעה שנייה במנורה — המכירה החלה", "132": "אחרי 8 שנים על אותה במה: דורון אזולאי נפרדת מנסרין קדרי — ״לנצח תישאר אהבה שלי״", "131": "אחות בהפתעה על הבמה: משי קליינשטיין שרה עם נועם — והלב של כולם נמס", "130": "אותה שמלה, שתי כוכבות: מאיה קיי ועדן גולן גנבו את ההצגה במסיבת ITM"};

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
    fetch("/api/counters?hit=" + counterKey, { keepalive: true }).catch(function () {});
  }

  function hit() {
    if (isAdmin || isBot()) return; /* צוות ובוטים לא נספרים — רק צופים אמיתיים */
    if (document.visibilityState !== "visible") return;
    var b = bucket();
    try {
      if (localStorage.getItem(BUCKET_KEY) !== String(b)) {
        localStorage.setItem(BUCKET_KEY, String(b));
        fetch("/api/counters?hit=live-" + b, { keepalive: true }).catch(function () {});
      }
    } catch (e) {}
    var now = israelNow();
    hitOnce(DAY_HIT_KEY, "day-" + now.day);
    hitOnce(HOUR_HIT_KEY, "hour-" + now.day + pad2(now.hour));
    hitWhere(b, now);
  }

  function rawHit(counterKey) {
    fetch("/api/counters?hit=" + counterKey, { keepalive: true }).catch(function () {});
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
  pill.title = "לוח בקרה צפיות בזמן אמת";
  pill.style.cssText =
    "position:fixed;bottom:14px;right:10px;left:auto;top:auto;z-index:99999;display:flex;align-items:center;gap:.45rem;touch-action:manipulation;user-select:none;-webkit-user-select:none;max-width:calc(100vw - 20px);white-space:nowrap;" +
    "background:#D90429;color:#fff;font-weight:900;font-size:.9rem;line-height:1;cursor:pointer;" +
    "padding:.7rem .95rem;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.45);" +
    "border:2px solid rgba(255,255,255,.85);font-family:inherit";
  pill.innerHTML =
    '<span style="width:.6rem;height:.6rem;border-radius:50%;background:#fff;' +
    'box-shadow:0 0 0 0 rgba(255,255,255,.7);animation:ohsLivePulse 1.6s infinite"></span>' +
    "<span>לוח בקרה צפיות בזמן אמת:</span>" +
    '<span id="ohs-live-count" style="font-size:1.05rem">…</span>' +
    '<span style="opacity:.85;font-size:.72rem">👁️ צופים עכשיו</span>';
  var style = document.createElement("style");
  style.textContent =
    "@keyframes ohsLivePulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}" +
    "70%{box-shadow:0 0 0 8px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}";
  document.head.appendChild(style);
  document.body.appendChild(pill);

  var panel = document.createElement("div");
  panel.setAttribute("dir", "rtl");
  panel.style.cssText =
    "position:fixed;top:64px;left:8px;right:8px;bottom:auto;z-index:99999;display:none;width:auto;max-width:400px;margin:0 auto;" +
    "background:rgba(20,3,12,.97);color:#fff;border:2px solid #F6C453;border-radius:1rem;" +
    "box-shadow:0 10px 30px rgba(0,0,0,.55);padding:.85rem .95rem;font-family:inherit;" +
    "max-height:72vh;max-height:calc(100dvh - 170px);overflow-y:auto;-webkit-overflow-scrolling:touch";
  document.body.appendChild(panel);

  /* תיקון שורש (30.12.2026 16:57): שירות המונה מגביל ל-30 בקשות
     ל-10 שניות לכל כתובת. הלוח שלח מאות בבת אחת, קיבל חסימות,
     נתקע והמספרים נעלמו וחזרו. מעכשיו: בקשות בקצב בטוח מתחת
     למגבלה, מטמון ארוך, ומספר שכבר נראה לא נמחק בגלל כשל. */
  var countCache = {}, countFlight = {}, paceQueue = [], paceTimer = null, lastStart = 0;
  try {
    var savedCounts = JSON.parse(localStorage.getItem("ohs-count-cache") || "{}");
    Object.keys(savedCounts).forEach(function (k) { countCache[k] = savedCounts[k]; });
  } catch (e) {}
  function saveCounts() {
    try { localStorage.setItem("ohs-count-cache", JSON.stringify(countCache)); } catch (e) {}
  }
  function pumpPace() {
    if (paceTimer || !paceQueue.length) return;
    var wait = Math.max(0, 400 - (Date.now() - lastStart));
    paceTimer = setTimeout(function () {
      paceTimer = null;
      var job = paceQueue.shift();
      if (!job) return;
      lastStart = Date.now();
      job();
      pumpPace();
    }, wait);
  }
  var batchKeys = {}, batchTimer = null;
  function flushBatch() {
    batchTimer = null;
    var keys = Object.keys(batchKeys);
    var waiters = batchKeys;
    batchKeys = {};
    if (!keys.length) return;
    fetch("/api/counters?keys=" + keys.join(","))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var vals = (j && j.values) || {};
        keys.forEach(function (k) {
          var v = Number(vals[k]);
          if (!isFinite(v)) v = countCache[k] ? countCache[k].value : 0;
          countCache[k] = { value: v, at: Date.now() };
          delete countFlight[k];
          waiters[k].forEach(function (res) { res(v); });
        });
        saveCounts();
      })
      .catch(function () {
        keys.forEach(function (k) {
          delete countFlight[k];
          var v = countCache[k] ? countCache[k].value : 0;
          waiters[k].forEach(function (res) { res(v); });
        });
      });
  }
  function getCount(key) {
    var cached = countCache[key];
    if (cached && Date.now() - cached.at < 60000) return Promise.resolve(cached.value);
    if (countFlight[key]) return countFlight[key];
    var promise = new Promise(function (resolve) {
      if (!batchKeys[key]) batchKeys[key] = [];
      batchKeys[key].push(resolve);
      if (!batchTimer) batchTimer = setTimeout(flushBatch, 60);
    });
    countFlight[key] = promise;
    return promise;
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
    var t = "";
    try {
      var list = window.ARTICLES || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) { t = String(list[i].title || ""); break; }
      }
    } catch (e) {}
    if (!t) t = ARTICLE_TITLES[id] || "";
    if (!t) return "📰 נמצא בכתבה באתר";
    return "📰 נמצא בכתבה: " + t;
  }

  function whereListHtml(title, rows) {
    var total = 0, inArticles = 0, atHome = 0, inCorners = 0;
    rows.forEach(function (r) {
      total += r.count;
      if (r.kind === "article") inArticles += r.count;
      else if (r.kind === "home") atHome += r.count;
      else inCorners += r.count;
    });
    var html = '<div style="font-weight:900;color:#F6C453;margin-top:.55rem;font-size:.92rem;white-space:nowrap">' + title +
      ' <span style="background:#D90429;color:#fff;border-radius:999px;padding:.05rem .5rem;font-size:.78rem">' +
      total + " צופים</span></div>";
    if (!rows.length) {
      return html + '<div style="opacity:.75;font-weight:700;margin-top:.2rem">אין צופים אמיתיים כרגע</div>';
    }
    html += '<div style="font-size:.74rem;font-weight:800;opacity:.92;margin-top:.25rem">' +
      "📰 כתבות " + inArticles + " · 🏠 בית " + atHome + " · 🎲 פינות " + inCorners + "</div>";
    rows.forEach(function (r, i) {
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-top:.35rem;font-weight:700;' +
        'background:rgba(255,255,255,.06);border:1px solid rgba(246,196,83,.35);border-radius:.6rem;padding:.35rem .5rem">' +
        "<span style=\"line-height:1.4;min-width:0;overflow-wrap:anywhere;font-size:.9rem\">" + (i + 1) + ". <b>" + r.label + "</b></span>" +
        '<span style="flex:none;background:linear-gradient(180deg,#FF008C,#C40072);color:#fff;font-weight:900;' +
        'border-radius:999px;padding:.12rem .55rem;font-size:.82rem">👁️ ' + r.count + " צופים</span></div>";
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
          else if (vals[i] > 0) rows.push({ label: PAGE_LABELS[k], count: vals[i], kind: k });
        });
        if (!articleTotal) return rows;
        var ids = Object.keys(ARTICLE_TITLES).map(Number);
        try {
          (window.ARTICLES || []).forEach(function (a) {
            if (ids.indexOf(a.id) < 0) ids.push(a.id);
          });
        } catch (e) {}
        return Promise.all(ids.map(function (id) { return getCount(prefixFn("art" + id)); }))
          .then(function (avals) {
            var found = false;
            ids.forEach(function (id, i) {
              if (avals[i] > 0) { rows.push({ label: articleLabel(id), count: avals[i], kind: "article" }); found = true; }
            });
            if (!found) rows.push({ label: PAGE_LABELS.article, count: articleTotal, kind: "article" });
            return rows;
          });
      })
      .then(function (rows) {
        return rows.sort(function (a, b) { return b.count - a.count; });
      });
  }


  /* הצבעות היום: שעה + כתבה/סקר + כן/לא. נרשמות מ-poll.js רק מצופים
     אמיתיים — מכשירי צוות ובוטים מסוננים שם ולא מגיעים לכאן. */
  var VOTE_POLLS = [
    ["weekly-kirel", "🗳️ סקר שבועי — נועה קירל"],
    ["weekly-ashkenazi", "🗳️ סקר שבועי — עדי אשכנזי"],
    ["music-noa", "🎵 ממד מוזיקה — נועה קירל · תמות מפחד"],
    ["music-eyal", "🎵 ממד מוזיקה — אייל לוי · גולולו"],
    ["music-hatikva", "🎵 ממד מוזיקה — התקווה 6 · זה הכל בשבילך"]
  ];
  function fetchVotes(now) {
    var hours = [], i;
    for (i = 0; i <= now.hour; i++) hours.push(i);
    return Promise.all(hours.map(function (h) {
      return getCount("vote-" + now.day + pad2(h) + "-all");
    })).then(function (totals) {
      var total = totals.reduce(function (a, b) { return a + b; }, 0);
      var active = hours.filter(function (h, idx) { return totals[idx] > 0; });
      if (!active.length) return { rows: [], total: 0 };
      var ids = Object.keys(ARTICLE_TITLES);
      var dayKeys = [];
      ids.forEach(function (id) {
        dayKeys.push("voteday-" + now.day + "-art" + id + "-yes");
        dayKeys.push("voteday-" + now.day + "-art" + id + "-no");
      });
      return Promise.all(dayKeys.map(getCount)).then(function (vals) {
        var artIds = ids.filter(function (id, idx) {
          return vals[idx * 2] > 0 || vals[idx * 2 + 1] > 0;
        });
        var jobs = [];
        active.forEach(function (h) {
          artIds.forEach(function (id) {
            jobs.push({ hour: h, label: articleLabel(id), detail: "✅ כן",
              key: "vote-" + now.day + pad2(h) + "-art" + id + "-yes" });
            jobs.push({ hour: h, label: articleLabel(id), detail: "❌ לא",
              key: "vote-" + now.day + pad2(h) + "-art" + id + "-no" });
          });
          VOTE_POLLS.forEach(function (vp) {
            jobs.push({ hour: h, label: vp[1], detail: "הצבעה",
              key: "vote-" + now.day + pad2(h) + "-" + vp[0] });
          });
        });
        return Promise.all(jobs.map(function (j) { return getCount(j.key); }))
          .then(function (jvals) {
            var rows = [];
            jobs.forEach(function (j, idx) {
              if (jvals[idx] > 0) rows.push({ hour: j.hour, label: j.label,
                detail: j.detail, count: jvals[idx] });
            });
            rows.sort(function (a, b) {
              return b.hour - a.hour || b.count - a.count;
            });
            return { rows: rows, total: total };
          });
      });
    }).catch(function () { return { rows: [], total: 0 }; });
  }
  function votesHtml(votes) {
    var html = '<div style="font-weight:900;color:#F6C453;margin-top:.7rem;font-size:.92rem;white-space:nowrap">🗳️ הצבעות היום' +
      ' <span style="background:#D90429;color:#fff;border-radius:999px;padding:.05rem .5rem;font-size:.78rem">' +
      (votes ? votes.total : 0) + " הצבעות</span></div>";
    if (!votes || !votes.rows.length) {
      return html + '<div style="opacity:.75;font-weight:700;margin-top:.2rem;font-size:.82rem;line-height:1.45">' +
        "עדיין אין הצבעות חדשות היום. נספרות מהפעלת המעקב, וצוות לא נספר — " +
        "כל הצבעה שתופיע כאן היא מצופה אמיתי.</div>";
    }
    votes.rows.forEach(function (r) {
      html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-top:.35rem;font-weight:700;' +
        'background:rgba(255,255,255,.06);border:1px solid rgba(246,196,83,.35);border-radius:.6rem;padding:.35rem .5rem">' +
        '<span style="line-height:1.35"><span dir="ltr" style="color:#FFE8A3;font-weight:900">' +
        pad2(r.hour) + ":00</span> · <b>" + r.label + "</b> · " + r.detail + "</span>" +
        '<span style="flex:none;background:linear-gradient(180deg,#FF008C,#C40072);color:#fff;font-weight:900;' +
        'border-radius:999px;padding:.12rem .55rem;font-size:.82rem">×' + r.count + "</span></div>";
    });
    return html;
  }

  var lastPanelHtml = "", hasDetails = false;
  try { lastPanelHtml = sessionStorage.getItem("ohs-board-html") || ""; } catch (e) {}
  function renderDay(total, hours, curHour, where, votes) {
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
    var newHtml =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">' +
      '<span style="font-weight:900;font-size:1rem;color:#F6C453">📊 לוח בקרה צפיות בזמן אמת</span>' +
      '<span data-ohs-close="1" style="flex:none;background:#D90429;color:#fff;font-weight:900;border-radius:999px;padding:.3rem .7rem;cursor:pointer">✕ סגור</span></div>' +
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
      (where ? whereListHtml("👁️ עכשיו", where.now) +
               whereListHtml("🕐 בשעה זו · <span dir=\"ltr\">" + pad2(curHour) + ":00</span>", where.hour) +
               whereListHtml("📅 היום", where.day) : "") +
      (where ? votesHtml(votes)
             : '<div style="font-weight:800;opacity:.85;margin-top:.6rem">⏳ טוען איפה הצופים נמצאים…</div>');
    if (newHtml !== lastPanelHtml) {
      var keepScroll = panel.scrollTop;
      panel.innerHTML = newHtml;
      panel.scrollTop = keepScroll;
      lastPanelHtml = newHtml;
      if (where) { hasDetails = true; try { sessionStorage.setItem("ohs-board-html", newHtml); } catch (e) {} }
    }
  }

  var dayRefreshing = false;
  function refreshDay() {
    if (dayRefreshing) return;
    dayRefreshing = true;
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
          if (!merged[r.label] || r.count > merged[r.label].count) {
            merged[r.label] = { label: r.label, count: r.count, kind: r.kind };
          }
        });
      });
      return Object.keys(merged).map(function (label) { return merged[label]; })
        .sort(function (a, b2) { return b2.count - a.count; });
    });
    var hourP = fetchWhere(function (k) { return "ph-" + now.day + pad2(now.hour) + "-" + k; });
    var todayP = fetchWhere(function (k) { return "pd-" + now.day + "-" + k; });
    var votesP = fetchVotes(now);
    /* קודם מציירים את הליבה (סך היום + גרף) מיד, בלי לחכות למאות
       בדיקות המיקום — ככה הלוח לא נתקע על "טוען". */
    var core = null, details = null;
    dayP.then(function (vals) {
      core = vals;
      if (!details && !hasDetails) renderDay(vals[0], vals.slice(1), now.hour, null, null);
    });
    Promise.all([dayP, nowP, hourP, todayP, votesP]).then(function (res) {
      details = res;
      renderDay(res[0][0], res[0].slice(1), now.hour,
        { now: res[1], hour: res[2], day: res[3] }, res[4]);
    }).then(function () { dayRefreshing = false; },
            function () { dayRefreshing = false; });
  }

  /* תג פרטי באתר עצמו: כמה צופים אמיתיים נמצאים פיזית במקום הזה עכשיו, וכמה היו בו היום */
  var placeBadge = document.createElement("div");
  placeBadge.setAttribute("dir", "rtl");
  placeBadge.style.cssText =
    "position:fixed;bottom:64px;right:10px;left:auto;top:auto;z-index:99998;background:rgba(20,3,12,.94);color:#fff;" +
    "border:1.5px solid #FF008C;border-radius:999px;padding:.32rem .7rem;font-weight:800;font-size:.74rem;" +
    "box-shadow:0 4px 14px rgba(0,0,0,.45);font-family:inherit;max-width:calc(100vw - 20px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
  placeBadge.textContent = "👁️ בודק איפה הצופים…";
  document.body.appendChild(placeBadge);

  function placeLabel() {
    var place = currentPlace();
    if (place.agg === "article") return articleLabel(parseInt(place.key.slice(3), 10));
    return PAGE_LABELS[place.key] || PAGE_LABELS.other;
  }

  function refreshPlace() {
    var place = currentPlace();
    var b = bucket();
    var now = israelNow();
    Promise.all([
      getCount("where-" + b + "-" + place.key),
      getCount("where-" + (b - 1) + "-" + place.key),
      getCount("pd-" + now.day + "-" + place.key)
    ]).then(function (vals) {
      placeBadge.textContent = "👁️ כאן עכשיו: " + Math.max(vals[0], vals[1]) +
        " צופים · היום כאן: " + vals[2] + " · " + placeLabel();
    });
  }
  refreshPlace();
  setInterval(refreshPlace, 15000);

  /* מיקום קבוע ונוח (30.12.2026): בלי גרירה. הכפתור קבוע למטה מימין,
     הפאנל נפתח מלמעלה ברוחב המסך ומתחיל תמיד מההתחלה. מיקום גרירה ישן נמחק. */
  try { localStorage.removeItem("ohs-board-pos"); } catch (e) {}

  var open = false, dayTimer = null;
  function togglePanel(force) {
    open = (typeof force === "boolean") ? force : !open;
    panel.style.display = open ? "block" : "none";
    if (open) {
      panel.innerHTML = lastPanelHtml ||
        '<div style="font-weight:900">📊 לוח בקרה צפיות בזמן אמת — טוען…</div>';
      panel.scrollTop = 0;
      refreshDay();
      dayTimer = setInterval(refreshDay, 60000);
    } else if (dayTimer) {
      clearInterval(dayTimer);
      dayTimer = null;
    }
  }
  pill.addEventListener("click", function () { togglePanel(); });
  panel.addEventListener("click", function (ev) {
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-ohs-close")) togglePanel(false);
  });
})();

/* שעות פעילות המערכת — רוני אישר 1.1.2027: האתר פתוח 24 שעות,
   בימים רגילים מעדכנים, בכניסת שבת וחגים לא מעלים חדש ומברכים שבת שלום. */
(function(){
  function ilNow(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Jerusalem'}));}
  function isShabbatOrHoliday(){
    var n=ilNow(),d=n.getDay(),h=n.getHours()+n.getMinutes()/60;
    if(d===5&&h>=16.5)return true; /* שישי מכניסת שבת בקירוב */
    if(d===6&&h<19)return true;    /* שבת עד צאתה בקירוב */
    try{
      var p=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',timeZone:'Asia/Jerusalem'}).formatToParts(new Date());
      var day=parseInt(p.find(function(x){return x.type==='day'}).value,10);
      var mon=p.find(function(x){return x.type==='month'}).value;
      var hol={'Tishri':[1,2,10,15,22],'Nisan':[15,21],'Sivan':[6]};
      if(hol[mon]&&hol[mon].indexOf(day)>-1)return true;
    }catch(e){}
    return false;
  }
  function render(){
    if(document.getElementById('activity-hours'))return;
    var rest=isShabbatOrHoliday();
    var el=document.createElement('div');
    el.id='activity-hours';
    el.setAttribute('dir','rtl');
    el.style.cssText='margin:18px auto;max-width:920px;padding:12px 16px;border:1px solid #F6C453;border-radius:14px;background:#1a020d;color:#fff;text-align:center;font-size:15px;line-height:1.7';
    el.innerHTML=rest
      ? '<strong style="color:#F6C453">שבת שלום מעולם הבידור של הסלב</strong><br>האתר פתוח לקריאה 24 שעות. בכניסת שבת וחגים המערכת לא מעלה כתבות חדשות — חוזרים לעדכן בצאת השבת והחג.'
      : '<strong style="color:#F6C453">שעות פעילות המערכת</strong><br>האתר פתוח לקריאה 24 שעות. בימים רגילים המערכת מעדכנת כתבות ומהדורות במהלך היום. בכניסת שבת וחגים לא עולות כתבות חדשות — האתר נשאר פתוח עם ברכת שבת שלום.';
    var f=document.querySelector('footer');
    if(f&&f.parentNode){f.parentNode.insertBefore(el,f);}else{document.body.appendChild(el);}
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',render);}else{render();}
})();
