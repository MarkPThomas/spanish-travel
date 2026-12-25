// Closed-list sets (ARCHITECTURE.md content patterns): finite,
// enumerable, completable — real denominator, mastery % shown.
// Pure module. Item: {id,set,type:"closed",category,categories,es,en,
// situation,example,difficulty,pattern:"closed",use}
let seq = 0;
const item = (set, category, es, en, situation, example = "", difficulty = 1, use = "functional") =>
  ({ id: `closed-${set}-${++seq}-${es.toLowerCase().replace(/[^a-záéíóúñü0-9]+/gi, "-")}`,
     set, type: "closed", category, categories: [category], es, en,
     situation, example, replyEs: example, replyEn: "", difficulty,
     pattern: "closed", use });

const LETTERS = [["a","ah"],["b","beh"],["c","seh"],["d","deh"],["e","eh"],
["f","efeh"],["g","heh"],["h","acheh"],["i","ee"],["j","hota"],["k","ka"],
["l","eleh"],["m","emeh"],["n","eneh"],["ñ","eñe"],["o","oh"],["p","peh"],
["q","koo"],["r","ereh"],["s","eseh"],["t","teh"],["u","oo"],["v","veh"],
["w","doble veh"],["x","ekis"],["y","yeh / i griega"],["z","seta"]];
const ACCENTS = [
  ["á","a with acute accent — stressed á, as in está","Say the stressed a in está"],
  ["é","e with acute accent — stressed é, as in café","Say the stressed e in café"],
  ["í","i with acute accent — stressed í, as in sí","Say the stressed i in sí"],
  ["ó","o with acute accent — stressed ó, as in canción","Say the stressed o in canción"],
  ["ú","u with acute accent — stressed ú, as in tú","Say the stressed u in tú"],
  ["ü","u with diaeresis — u pronounced after g, as in pingüino","Say the ü in pingüino"],
  ["ñ","eñe — ny sound, as in mañana","Say the ñ in mañana"],
  ["h","h is always silent, as in hola","Rule: h in hola"],
  ["ll","ll — y sound in most dialects, as in llama","Say ll in llama"],
  ["rr","rr — rolled r, as in perro (vs pero)","Say rr in perro"],
  ["¿…?","opening question mark starts every question","Punctuation for a question"],
  ["¡…!","opening exclamation mark starts every exclamation","Punctuation for an exclamation"],
  ["stress: vowel/n/s ending","stress the second-to-last syllable (casa, hablan)","Stress rule: word ends in vowel, n or s"],
  ["stress: other ending","stress the last syllable (hotel, ciudad)","Stress rule: word ends in another consonant"],
  ["written accent overrides","a written accent marks the stressed syllable (teléfono)","What a written accent tells you"],
];
const CARDINAL = [["cero","zero"],["uno","one"],["dos","two"],["tres","three"],
["cuatro","four"],["cinco","five"],["seis","six"],["siete","seven"],["ocho","eight"],
["nueve","nine"],["diez","ten"],["once","eleven"],["doce","twelve"],["trece","thirteen"],
["catorce","fourteen"],["quince","fifteen"],["dieciséis","sixteen"],["diecisiete","seventeen"],
["dieciocho","eighteen"],["diecinueve","nineteen"],["veinte","twenty"],["veintiuno","twenty-one"],
["treinta","thirty"],["cuarenta","forty"],["cincuenta","fifty"],["sesenta","sixty"],
["setenta","seventy"],["ochenta","eighty"],["noventa","ninety"],["cien","one hundred"],
["doscientos","two hundred"],["quinientos","five hundred"],["mil","one thousand"]];
const ORDINAL = [["primero","first"],["segundo","second"],["tercero","third"],
["cuarto","fourth"],["quinto","fifth"],["sexto","sixth"],["séptimo","seventh"],
["octavo","eighth"],["noveno","ninth"],["décimo","tenth"]];
const DAYS = [["lunes","Monday"],["martes","Tuesday"],["miércoles","Wednesday"],
["jueves","Thursday"],["viernes","Friday"],["sábado","Saturday"],["domingo","Sunday"]];
const MONTHS = [["enero","January"],["febrero","February"],["marzo","March"],
["abril","April"],["mayo","May"],["junio","June"],["julio","July"],["agosto","August"],
["septiembre","September"],["octubre","October"],["noviembre","November"],["diciembre","December"]];
const TIME = [
  ["Es la una.","It's one o'clock."],["Son las dos.","It's two o'clock."],
  ["Son las tres y media.","It's three thirty."],["Son las cuatro y cuarto.","It's four fifteen."],
  ["Son las cinco menos cuarto.","It's four forty-five (quarter to five)."],
  ["Son las seis y diez.","It's six ten."],["Son las siete menos diez.","It's six fifty (ten to seven)."],
  ["Es mediodía.","It's noon."],["Es medianoche.","It's midnight."],
  ["a las ocho de la mañana","at eight in the morning"],
  ["a las nueve de la noche","at nine at night"],
  ["¿Qué hora es?","What time is it?"],
];
export const CLOSED_SETS = [
  { id: "alphabet", label: "Alphabet", category: "grammar",
    items: LETTERS.map(([l, name]) => item("alphabet", "grammar", l,
      `letter ${l} — “${name}”`, `Name the letter ${l}`)) },
  { id: "accents", label: "Pronunciation & accents", category: "grammar",
    items: ACCENTS.map(([es, en, sit]) => item("accents", "grammar", es, en, sit, "", 2)) },
  { id: "counting", label: "Counting (cardinal)", category: "counting",
    items: CARDINAL.map(([es, en]) => item("counting", "counting", es, en, `Say: ${en}`)) },
  { id: "ordinal", label: "Ordinals", category: "counting",
    items: ORDINAL.map(([es, en]) => item("ordinal", "counting", es, en, `Say: ${en}`, "", 2)) },
  { id: "days", label: "Days of the week", category: "dates",
    items: DAYS.map(([es, en]) => item("days", "dates", es, en, `Say: ${en}`)) },
  { id: "months", label: "Months", category: "dates",
    items: MONTHS.map(([es, en]) => item("months", "dates", es, en, `Say: ${en}`)) },
  { id: "time", label: "Time of day", category: "dates",
    items: TIME.map(([es, en]) => item("time", "dates", es, en, `Say: ${en}`, "", 2)) },
];
export const CLOSED_ITEMS = CLOSED_SETS.flatMap((s) => s.items);
export const closedSet = (id) => CLOSED_SETS.find((s) => s.id === id) || null;
// Completion: real denominator. Seen = reviewed at least once;
// mature = SRS stage mature (or interval >= 21d legacy). % = mature/total.
export function setCompletion(set, progress = {}) {
  const total = set.items.length;
  let seen = 0, mature = 0;
  for (const it of set.items) {
    const st = progress[it.id];
    if (st?.reviews) seen++;
    if (st && (st.stage === "mature" || st.peakStage === "mature" ||
      (st.intervalDays || 0) >= 21)) mature++;
  }
  return { total, seen, mature,
    seenPct: total ? Math.round(100 * seen / total) : 0,
    pct: total ? Math.round(100 * mature / total) : 0 };
}
export const completionText = (set, progress) => {
  const c = setCompletion(set, progress);
  return `${set.label}: ${c.mature}/${c.total} mature (${c.pct}%) · ${c.seen}/${c.total} seen`;
};
