// תמונת השיתוף של הכתבה עצמה — שולף את התמונה הראשית מקובץ התמונות של הכתבה באתר.
// אם משהו נכשל, חוזר ללוגו האתר כדי שהשיתוף אף פעם לא יישבר.
const MAP = {"142": ["hadar142.js", "HADAR142_IMGS", 0], "141": ["dvori141.js", "DVORI141_IMGS", 0], "140": ["shalom140.js", "SHALOM140_IMGS", 0], "139": ["ron139.js", "RON139_IMGS", 0], "138": ["yaelinbar138.js", "YAELINBAR138_IMGS", 0], "137": ["cameri137.js", "CAMERI137_IMGS", 0], "136": ["dorin136.js", "DORIN136_IMGS", 0], "135": ["yael135.js", "YAEL135_IMGS", 0], "134": ["shira134.js", "SHIRA134_IMGS", 0], "133": ["nadav-imgs.js", "NADAV_IMGS", 0], "132": ["nesrin132.js", "ND132_1", 0], "131": ["meshi131.js", "M131_1", 0], "130": ["itm130.js", "I130_1", 0], "129": ["mai129.js", "M129_1", 0], "128": ["briha128.js", "B128_1", 0], "127": ["amir127.js", "A127_1", 0], "126": ["swell126.js", "S126_1", 0], "125": ["gal125.js", "G125_1", 0], "124": ["hasuf124.js", "H124_1", 0], "123": ["yehudit123.js", "Y123_1", 0], "122": ["reef122.js", "R122_1", 0], "121": ["pickabox121.js", "P121_1", 0], "120": ["gabriella120.js", "G120_1", 0], "119": ["malkat119.js", "M119_1", 0], "118": ["gal118.js", "GAL118_MAIN", 0], "117": ["eden117.js", "EDEN117_MAIN", 0], "116": ["reef116.js", "REEF116_MAIN", 0], "115": ["yuval115.js", "YUVAL115_MAIN", 0], "114": ["ann114.js", "ANN114_MAIN", 0], "113": ["jan113.js", "JAN113_MAIN", 0], "112": ["masty112.js", "MASTY112_MAIN", 0], "111": ["shahar111-img.js", "SHAHAR111_IMG", 0], "110": ["hadar110.js", "HADAR110_IMG", 0], "109": ["jazz109.js", "JAZZ109_IMG", 0], "108": ["shahar108-gal.js", "SHAHAR108_G2", 0], "107": ["shorashim107.js", "SHORASHIM_IMG", 0], "106": ["yam106-img2.js", "YAM106_IMG", 0], "105": ["malkat119.js", "EXTIMG_1", 0], "104": ["malkat119.js", "EXTIMG_2", 0], "103": ["malkat119.js", "EXTIMG_6", 0], "102": ["li-yam102-imgs.js", "LIYAM102_IMGS", 0], "101": ["michal101-imgs.js", "MICHAL101_IMGS", 0], "100": ["natan100-imgs.js", "NATAN100_IMGS", 0], "99": ["noy99-imgs.js", "NOY99_IMGS", 0], "98": ["noa98-imgs.js", "NOA98_IMGS", 0], "97": ["hillel-imgs.js", "HILLEL_IMGS", 0], "95": ["mai-imgs.js", "MAI_IMGS", 0], "94": ["eli-img.js", "ELI_IMG", 0], "93": ["karin-main45.js", "KARIN_MAIN45", 0], "92": ["nadav-imgs.js", "NADAV_IMGS", 0], "91": ["maya-img.js", "MAYA_IMG", 0], "89": ["beepers-imgs.js", "BEEPERS_IMGS", 0], "88": ["adi-imgs.js", "ADI_IMGS", 0], "87": ["guy-img.js", "GUY_IMG", 0], "86": ["tirat-imgs.js", "TIRAT_IMGS", 0], "85": ["meshi-imgs.js", "MESHI_IMGS", 0], "84": ["sasson-shaulov.js", "SASSON_IMGS", 0], "83": ["sapir-abzis.js", "SAPIR_ABZIS_IMGS", 0], "82": ["micha-salma.js", "MICHA_SALMA_IMGS", 0], "81": ["adi-cee.js", "ADI_CEE_IMGS", 0], "80": ["articles-79-80.js", "HADAR_KARKO_IMGS", 0], "79": ["articles-79-80.js", "TIRTZA_SKI_IMGS", 0], "78": ["rotem-revivo.js", "ROTEM_REVIVO_IMGS", 4], "77": ["malkat119.js", "EXTIMG_8", 0], "76": ["maya-dadon.js", "MAYA_DADON_IMGS", 0], "75": ["may.js", "MAY_IMGS", 0], "74": ["mora-imgs.js", "MORA_IMGS", 0], "73": ["eden-golan.js", "EDEN_GOLAN_IMGS", 0], "72": ["agam-paris.js", "AGAM_PARIS_IMGS", 0], "71": ["noa-kirel.js", "NOA_KIREL_IMGS", 0], "70": ["mor.js", "MOR_IMGS", 0], "69": ["lihia.js", "LIHIA_IMGS", 0], "68": ["eden.js", "EDEN_IMGS", 0], "67": ["gal.js", "GAL_IMGS", 0], "66": ["atias.js", "ATIAS_IMGS", 0], "65": ["amir.js", "AMIR_IMGS", 0], "64": ["annazak.js", "ANNA_IMGS", 0], "63": ["osher.js", "OSHER_IMGS", 0], "62": ["shlomi.js", "SHLOMI_IMGS", 0], "61": ["buzaglo.js", "BUZAGLO_IMGS", 0], "60": ["stav.js", "STAV_IMGS", 0], "59": ["hoodies.js", "HOODIES_IMGS", 0], "58": ["nesher.js", "NESHER_IMGS", 0], "57": ["litman.js", "LITMAN_IMGS", 0], "56": ["zuaretz.js", "ZUARETZ_IMGS", 0], "54": ["festivalq.js", "FESTQ_IMGS", 0], "53": ["paris.js", "PARIS_IMGS", 0], "52": ["ido.js", "IDO_IMGS", 0], "51": ["dudu.js", "DUDU_IMGS", 0], "50": ["eurovision.js", "EUROVISION_IMGS", 0], "49": ["emily.js", "EMILY_IMGS", 0], "48": ["shlomit.js", "SHLOMIT_IMGS", 0], "47": ["liam-erez.js", "LIAM_EREZ_IMG", 0], "46": ["movies-imgs.js", "MOVIES_IMGS", 7], "45": ["movies-imgs.js", "MOVIES_IMGS", 6], "44": ["movies-imgs.js", "MOVIES_IMGS", 5], "43": ["movies-imgs.js", "MOVIES_IMGS", 4], "42": ["movies-imgs.js", "MOVIES_IMGS", 3], "39": ["movies-imgs.js", "MOVIES_IMGS", 0], "40": ["movies-imgs.js", "MOVIES_IMGS", 1], "41": ["movies-imgs.js", "MOVIES_IMGS", 2], "38": ["alin-imgs.js", "ALIN_IMGS", 4], "37": ["idan-agam.js", "IDAN_AGAM", 0], "36": ["idan-agam.js", "IDAN_AGAM", 1], "35": ["or-luzon.js", "OR_LUZON", 0], "34": ["__index__", "34", 0], "33": ["__index__", "33", 0], "32": ["__index__", "32", 0], "31": ["__index__", "31", 0], "30": ["__index__", "30", 0], "29": ["__index__", "29", 0]};
const BASE = "https://olam-habidur-hasleb.vercel.app/";
async function fetchText(path) {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error("fetch " + path + " " + r.status);
  return r.text();
}
function dataUris(text) {
  return text.match(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g) || [];
}
async function articleImage(id) {
  const entry = MAP[id];
  if (!entry) return null;
  const [file, varName, idx] = entry;
  if (file === "__index__") {
    const t = await fetchText("index.html");
    const at = t.indexOf('"id": ' + id + ",");
    if (at < 0) return null;
    const m = t.slice(at, at + 6000).match(/"image":\s*"(data:image\/[^"]+)"/);
    return m ? m[1] : null;
  }
  const t = await fetchText(file);
  const re = new RegExp("(?:window\\.)?" + varName + "\\s*=\\s*");
  const m = t.match(re);
  if (!m) return null;
  const rest = t.slice(m.index + m[0].length);
  if (rest[0] === "[") {
    const end = rest.indexOf("];");
    const uris = dataUris(end > 0 ? rest.slice(0, end) : rest.slice(0, 2000000));
    return uris[idx] || uris[0] || null;
  }
  const uris = dataUris(rest.slice(0, 2000000));
  return uris[0] || null;
}
module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || "").replace(/[^0-9]/g, "");
  try {
    const uri = await articleImage(id);
    if (uri) {
      const comma = uri.indexOf(",");
      const mime = uri.slice(5, uri.indexOf(";"));
      const buf = Buffer.from(uri.slice(comma + 1), "base64");
      res.setHeader("Content-Type", mime);
      res.setHeader("Content-Length", buf.length);
      res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800, immutable");
      res.status(200).end(buf);
      return;
    }
  } catch (e) { /* נופלים ללוגו */ }
  res.setHeader("Location", BASE + "api/og-image");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(302).end();
};
