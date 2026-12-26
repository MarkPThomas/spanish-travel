// @ts-check
// AI personas — embedded offline dialogue engine + remote-AI hook.
// Embedded: scripted dialogue trees per persona (lesson tracks) with
// register (personality) + country transforms, keyword-scored free
// replies, choose-a-reply aided mode, and template turns generated
// from the phrases deck. Works fully offline, no key, no network.
// Remote: optional user-configured HTTPS endpoint (their own backend
// holding any API key — never a key in this PWA). The app POSTs
// {persona, personality, country, history, message} and expects
// {reply, replyEn?, correction?, score?}. See ARCHITECTURE.md.
import { normalizeText } from "./speech.js";

export const PERSONALITIES = [
  { id: "formal", label: "Formal", note: "usted, complete sentences, polite formulas" },
  { id: "technical", label: "Technical", note: "precise terms, numbers, conditions" },
  { id: "layperson", label: "Layperson", note: "plain everyday words, short sentences" },
  { id: "relaxed", label: "Relaxed / slang", note: "tú/vos, colloquial, local slang" },
];
export const COUNTRIES = [
  { id: "EC", label: "🇪🇨 Ecuador", locale: "es-EC", address: "usted",
    greet: "Buenas", slang: ["chévere", "¡de una!", "ahorita"], note: "usted is the safe default" },
  { id: "PE", label: "🇵🇪 Peru", locale: "es-PE", address: "usted",
    greet: "Buenas", slang: ["¡bacán!", "pues", "al toque"], note: "usted with strangers, tú once friendly" },
  { id: "CL", label: "🇨🇱 Chile", locale: "es-CL", address: "tú",
    greet: "Hola", slang: ["po", "¿cachai?", "al tiro"], note: "tú/usted; voseo forms heard, recognition only" },
  { id: "AR", label: "🇦🇷 Argentina", locale: "es-AR", address: "vos",
    greet: "Hola", slang: ["che", "¡dale!", "bárbaro"], note: "vos forms: tenés, querés, mirá" },
  { id: "ES", label: "🇪🇸 Spain", locale: "es-ES", address: "tú",
    greet: "Hola", slang: ["vale", "¡venga!", "mola"], note: "tú default; vosotros for groups" },
];
export const countryById = (id) => COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
export const personalityById = (id) =>
  PERSONALITIES.find((p) => p.id === id) || PERSONALITIES[2];

// Node: {say, en, ask?, expect:[keyword groups], choices:[{es,en,ok}],
//        good, okReply, hint} — expect groups: any word in a group hits.
const N = (say, en, expect, choices, good, hint) =>
  ({ say, en, expect, choices, good, hint });
const C = (es, en, ok = false) => ({ es, en, ok });

export const PERSONAS = [
  { id: "climber", label: "🧗 Climbing guide", category: "mountaineering",
    blurb: "Summit-day briefing, weather, gear, turnaround calls.",
    track: [
      { title: "Summit briefing", nodes: [
        N("Mañana salimos a la medianoche. ¿A qué hora quiere despertarse?",
          "Tomorrow we leave at midnight. What time do you want to wake up?",
          [["medianoche", "doce", "once", "despertar", "hora"]],
          [C("A las once, por favor.", "At eleven, please.", true),
           C("Quiero dormir todo el día.", "I want to sleep all day."),
           C("El clima está bonito.", "The weather is pretty."),
           C("No tengo hambre.", "I'm not hungry."),
           C("¿Dónde está el baño?", "Where is the bathroom?")],
          "Perfecto. Desayuno ligero y salimos con linterna frontal.",
          "Answer with a wake-up time: «A las once…»"),
        N("El viento va a aumentar después del amanecer. ¿Qué hacemos si empeora?",
          "Wind will increase after sunrise. What do we do if it worsens?",
          [["bajar", "descender", "regresar", "darnos la vuelta", "turnaround", "seguridad"]],
          [C("Bajamos. La seguridad primero.", "We descend. Safety first.", true),
           C("Seguimos sin importar el viento.", "We continue regardless of wind."),
           C("Comemos ceviche en la cumbre.", "We eat ceviche on the summit."),
           C("Dormimos en la grieta.", "We sleep in the crevasse."),
           C("Llamamos un taxi.", "We call a taxi.")],
          "Exacto. La montaña sigue ahí; nosotros tenemos que volver.",
          "Say you turn around / descend: «Bajamos…»"),
        N("¿Trae crampones, piolet y ropa de abrigo suficiente?",
          "Are you bringing crampons, ice axe and enough warm clothing?",
          [["sí", "si", "traigo", "tengo", "crampones", "piolet", "abrigo"]],
          [C("Sí, traigo todo: crampones, piolet y abrigo.", "Yes, I have everything.", true),
           C("No, solo sandalias.", "No, only sandals."),
           C("Traigo una guitarra.", "I bring a guitar."),
           C("No sé nadar.", "I can't swim."),
           C("Quiero un café.", "I want a coffee.")],
          "Bien. Revisamos el equipo esta noche en el refugio.",
          "Confirm the gear: «Sí, traigo…»"),
      ]},
      { title: "On the glacier", nodes: [
        N("Cuidado: hay una grieta grande a la derecha. Camine por la izquierda.",
          "Careful: big crevasse on the right. Walk on the left.",
          [["entendido", "izquierda", "gracias", "cuidado", "voy"]],
          [C("Entendido, voy por la izquierda.", "Understood, going left.", true),
           C("Voy por la derecha.", "I'm going right."),
           C("Me siento aquí.", "I'll sit here."),
           C("¿Cuánto cuesta?", "How much does it cost?"),
           C("Feliz cumpleaños.", "Happy birthday.")],
          "Eso. Mantenga la cuerda tensa, sin tirones.",
          "Acknowledge + left: «Entendido, por la izquierda»"),
        N("¿Cómo se siente? ¿Dolor de cabeza, náuseas, mareo?",
          "How do you feel? Headache, nausea, dizziness?",
          [["bien", "mal", "cabeza", "náuseas", "nauseas", "mareo", "cansado", "fuerte"]],
          [C("Me siento bien, un poco cansado.", "I feel fine, a bit tired.", true),
           C("Tengo mucha hambre de pizza.", "I'm very hungry for pizza."),
           C("El refugio es bonito.", "The refuge is pretty."),
           C("No hablo español.", "I don't speak Spanish."),
           C("Mañana llueve.", "Tomorrow it rains.")],
          "Bien. Avíseme si cambia; bajamos sin dudar.",
          "Report how you feel: «Me siento…»"),
      ]},
    ]},
  { id: "tour-guide", label: "🗺️ Tour guide", category: "travel",
    blurb: "City sights, history, tickets, meeting points.",
    track: [
      { title: "Old town walk", nodes: [
        N("Bienvenidos al centro histórico. ¿Qué quieren ver primero: la catedral o el museo?",
          "Welcome to the old town. What first: cathedral or museum?",
          [["catedral", "museo", "primero", "quiero", "vamos"]],
          [C("La catedral primero, por favor.", "The cathedral first, please.", true),
           C("Quiero dormir.", "I want to sleep."),
           C("Dos cervezas, por favor.", "Two beers, please."),
           C("El bus es rojo.", "The bus is red."),
           C("No tengo dinero.", "I have no money.")],
          "Buena elección. La catedral es del siglo dieciséis.",
          "Pick one: «La catedral primero»"),
        N("La entrada cuesta cinco dólares. ¿Pagan en efectivo o con tarjeta?",
          "Entry is five dollars. Cash or card?",
          [["efectivo", "tarjeta", "pago", "dólares", "dolares"]],
          [C("En efectivo. Aquí tiene.", "Cash. Here you are.", true),
           C("Mañana, quizás.", "Tomorrow, maybe."),
           C("No me gusta el museo.", "I don't like the museum."),
           C("¿A qué hora sale el tren?", "When does the train leave?"),
           C("Soy alérgico al maní.", "I'm allergic to peanuts.")],
          "Gracias. Guarden el boleto hasta la salida.",
          "Cash or card: «En efectivo» / «Con tarjeta»"),
        N("Nos encontramos aquí a las tres. ¿Alguna pregunta?",
          "We meet here at three. Any questions?",
          [["pregunta", "dónde", "donde", "cuándo", "cuando", "gracias", "ninguna", "baño"]],
          [C("Sí: ¿dónde hay un baño cerca?", "Yes: where is a bathroom nearby?", true),
           C("No entiendo nada.", "I understand nothing."),
           C("Quiero escalar una montaña.", "I want to climb a mountain."),
           C("La comida está fría.", "The food is cold."),
           C("Adiós para siempre.", "Goodbye forever.")],
          "A la vuelta de la esquina, junto a la farmacia.",
          "Ask something, or «Ninguna, gracias»"),
      ]},
    ]},
  { id: "refugio-host", label: "🏠 Refugio host", category: "lodging",
    blurb: "Beds, dinner, breakfast hour, water, payment.",
    track: [
      { title: "Arrival at the refuge", nodes: [
        N("Buenas tardes. ¿Tienen reserva para esta noche?",
          "Good afternoon. Do you have a reservation for tonight?",
          [["reserva", "sí", "si", "nombre", "noche", "cama"]],
          [C("Sí, reserva a nombre de Mark, dos camas.", "Yes, under Mark, two beds.", true),
           C("No, venimos a pescar.", "No, we came to fish."),
           C("Quiero un taxi al aeropuerto.", "I want a taxi to the airport."),
           C("La sopa está caliente.", "The soup is hot."),
           C("No hablo inglés.", "I don't speak English.")],
          "Perfecto, camas cuatro y cinco, arriba a la izquierda.",
          "Confirm reservation + beds"),
        N("La cena es a las seis: sopa y pollo. ¿Alguna alergia?",
          "Dinner at six: soup and chicken. Any allergies?",
          [["alergia", "maní", "mani", "tomate", "fréjol", "frijol", "ninguna", "sin"]],
          [C("Sin tomate y sin fréjol, por favor.", "No tomato or beans, please.", true),
           C("Quiero cenar a medianoche.", "I want dinner at midnight."),
           C("El pollo vuela.", "The chicken flies."),
           C("No tengo reserva.", "I have no reservation."),
           C("¿Cuánto cuesta el bus?", "How much is the bus?")],
          "Anotado. Agua caliente para té, toda la noche.",
          "Name restrictions: «Sin… por favor»"),
        N("¿A qué hora quieren el desayuno antes de salir?",
          "What time do you want breakfast before leaving?",
          [["once", "medianoche", "hora", "desayuno", "antes", "salir"]],
          [C("A las once de la noche, antes de salir.", "At eleven at night, before leaving.", true),
           C("Nunca desayuno.", "I never eat breakfast."),
           C("El desayuno es caro.", "Breakfast is expensive."),
           C("Quiero una cerveza.", "I want a beer."),
           C("Mañana es lunes.", "Tomorrow is Monday.")],
          "Listo: café, pan y huevos a las once.",
          "Give a time: «A las once…»"),
      ]},
    ]},
  { id: "vendor", label: "🧺 Market vendor", category: "shopping",
    blurb: "Prices, bargaining, quantities, change.",
    track: [
      { title: "At the market", nodes: [
        N("¡Pase, pase! Fruta fresca. ¿Qué busca hoy?",
          "Come in! Fresh fruit. What are you looking for today?",
          [["busco", "quiero", "fruta", "mango", "precio", "cuánto", "cuanto"]],
          [C("Busco mangos. ¿Cuánto cuestan?", "I'm looking for mangos. How much?", true),
           C("Busco una montaña.", "I'm looking for a mountain."),
           C("No quiero nada nunca.", "I never want anything."),
           C("El mercado es grande.", "The market is big."),
           C("Tengo sueño.", "I'm sleepy.")],
          "Dos dólares el kilo, dulces y maduros.",
          "Ask price: «¿Cuánto cuestan?»"),
        N("Dos dólares el kilo. ¿Cuántos kilos le pongo?",
          "Two dollars a kilo. How many kilos?",
          [["kilo", "uno", "dos", "medio", "póngame", "pongame", "quiero"]],
          [C("Un kilo, por favor. ¿Me hace un descuento?", "One kilo. Any discount?", true),
           C("Cien kilos.", "A hundred kilos."),
           C("No como fruta.", "I don't eat fruit."),
           C("¿Dónde está el hotel?", "Where is the hotel?"),
           C("La fruta es verde.", "The fruit is green.")],
          "Por ser usted: un dólar ochenta. ¿Algo más?",
          "Quantity + bargain: «Un kilo… ¿descuento?»"),
      ]},
    ]},
  { id: "waiter", label: "🍽️ Waiter", category: "food",
    blurb: "Ordering, recommendations, the bill.",
    track: [
      { title: "Dinner out", nodes: [
        N("Buenas noches. ¿Mesa para cuántos?",
          "Good evening. Table for how many?",
          [["uno", "dos", "mesa", "para", "persona"]],
          [C("Mesa para uno, por favor.", "Table for one, please.", true),
           C("Mesa para cien.", "Table for a hundred."),
           C("No quiero comer.", "I don't want to eat."),
           C("La mesa es de madera.", "The table is wooden."),
           C("¿A qué hora abre el museo?", "When does the museum open?")],
          "Por aquí, junto a la ventana. Aquí tiene el menú.",
          "«Mesa para uno/dos…»"),
        N("¿Qué ceviche le recomiendo? El de pescado está fresquísimo hoy.",
          "Which ceviche? The fish one is very fresh today.",
          [["ceviche", "pescado", "quiero", "recomienda", "sin", "picante"]],
          [C("El de pescado, sin tomate, poco picante.", "Fish, no tomato, mild.", true),
           C("Quiero una hamburguesa con todo.", "Burger with everything."),
           C("No me gusta el pescado.", "I don't like fish."),
           C("La cuenta, por favor.", "The check, please."),
           C("El menú es largo.", "The menu is long.")],
          "Excelente. ¿Para tomar? Tenemos jugo de maracuyá.",
          "Order it your way: «El de pescado, sin…»"),
        N("¿Todo bien? ¿Desea algo más o le traigo la cuenta?",
          "Everything good? Anything else, or the check?",
          [["cuenta", "bien", "gracias", "más", "mas", "postre"]],
          [C("Todo muy bien. La cuenta, por favor.", "All great. The check, please.", true),
           C("Quiero otro menú.", "I want another menu."),
           C("La comida era horrible.", "The food was horrible."),
           C("No pago nunca.", "I never pay."),
           C("¿Dónde queda la playa?", "Where is the beach?")],
          "Enseguida. Aceptamos tarjeta y efectivo.",
          "«La cuenta, por favor»"),
      ]},
    ]},
  { id: "driver", label: "🚕 Taxi / bus driver", category: "transportation",
    blurb: "Destination, fare, stops, luggage.",
    track: [
      { title: "Getting a ride", nodes: [
        N("Buenas. ¿A dónde va?",
          "Hi. Where are you going?",
          [["voy", "hotel", "centro", "aeropuerto", "calle", "a la", "al"]],
          [C("Al centro, por favor. ¿Cuánto cuesta?", "Downtown, please. How much?", true),
           C("A la luna.", "To the moon."),
           C("No voy a ningún lado.", "I'm going nowhere."),
           C("El carro es amarillo.", "The car is yellow."),
           C("Tengo hambre.", "I'm hungry.")],
          "Cinco dólares. Suba, le ayudo con la maleta.",
          "Destination + fare: «Al centro… ¿cuánto?»"),
        N("Hay tráfico. ¿Tiene prisa o vamos tranquilos?",
          "There's traffic. In a hurry or take it easy?",
          [["prisa", "tranquilo", "tranquilos", "vuelo", "hora", "llegar"]],
          [C("Un poco de prisa: mi vuelo sale a las ocho.", "A bit of a hurry: flight at eight.", true),
           C("Duerma un rato.", "Sleep a while."),
           C("El tráfico es bonito.", "Traffic is pretty."),
           C("Quiero manejar yo.", "I want to drive."),
           C("No tengo vuelo.", "I have no flight.")],
          "Entendido, tomo el atajo por la avenida.",
          "Say hurry or not, and why"),
      ]},
    ]},
  { id: "fellow-traveler", label: "🎒 Fellow traveler", category: "travel",
    blurb: "Small talk: where from, plans, recommendations.",
    track: [
      { title: "Hostel small talk", nodes: [
        N("Hola, ¿de dónde eres? ¿Cuánto tiempo llevas viajando?",
          "Hi, where are you from? How long have you been traveling?",
          [["soy de", "estados unidos", "california", "semanas", "mes", "viajando", "llevo"]],
          [C("Soy de California. Llevo dos semanas viajando.", "From California, two weeks in.", true),
           C("Soy de Marte.", "I'm from Mars."),
           C("No viajo nunca.", "I never travel."),
           C("El hostel es barato.", "The hostel is cheap."),
           C("Quiero dormir ahora.", "I want to sleep now.")],
          "¡Qué bueno! Yo sigo hacia el sur mañana.",
          "Origin + time: «Soy de… llevo…»"),
        N("¿Qué es lo mejor que has visto hasta ahora?",
          "What's the best thing you've seen so far?",
          [["montaña", "volcán", "volcan", "cumbre", "lago", "ciudad", "mejor", "visto"]],
          [C("La cumbre del volcán al amanecer.", "The volcano summit at sunrise.", true),
           C("Nada, todo horrible.", "Nothing, all horrible."),
           C("Mi cama.", "My bed."),
           C("No he visto nada.", "I haven't seen anything."),
           C("El aeropuerto.", "The airport.")],
          "Eso suena increíble. ¿Vale la pena madrugar?",
          "Name a highlight"),
      ]},
    ]},
];
export const personaById = (id) => PERSONAS.find((p) => p.id === id) || PERSONAS[0];

/** Register/country transform of a persona line (embedded "personality"). */
export function styledLine(text, { personality = "layperson", country = "EC" } = {}) {
  const c = countryById(country); let t = String(text);
  if (personality === "relaxed") {
    if (c.id === "AR") t = t.replace(/\bquiere\b/gi, "querés").replace(/\btiene\b/gi, "tenés");
    if (c.id === "CL" && !/po\b/.test(t)) t = t.replace(/([.!?])\s*$/, ", po$1");
    if (c.id === "ES") t = t.replace(/\bquiere\b/gi, "quieres").replace(/\btiene\b/gi, "tienes");
    return `${c.slang[0]} — ${t.charAt(0).toLowerCase()}${t.slice(1)}`;
  }
  if (personality === "formal")
    return /^(buenas|hola|bienvenidos)/i.test(t) ? t : `Con permiso. ${t}`;
  if (personality === "technical")
    return t.replace(/después del amanecer/i, "después del amanecer (viento 40–60 km/h, sensación −10 °C)");
  return t; // layperson: as written, plain
}

/** Score a free reply against expected keyword groups: 0..1. */
export function scoreReply(node, reply) {
  const r = ` ${normalizeText(reply || "")} `;
  if (!node?.expect?.length) return { score: reply?.trim() ? 0.5 : 0, hits: 0, total: 0 };
  let hits = 0;
  for (const group of node.expect)
    if (group.some((w) => r.includes(normalizeText(w)))) hits++;
  // Length bonus: a real sentence beats one keyword, capped.
  const words = normalizeText(reply || "").split(" ").filter(Boolean).length;
  const base = hits / node.expect.length;
  return { score: Math.min(1, base * 0.85 + (words >= 4 ? 0.15 : words >= 2 ? 0.07 : 0)),
    hits, total: node.expect.length };
}
export const feedbackFor = (node, score) =>
  score >= 0.7 ? node.good
  : score >= 0.35 ? `Casi. ${node.hint} — sigamos.`
  : `No le entendí bien. ${node.hint}. Otra vez: ${node.say}`;

/** Lesson-track state machine (pure). */
export function startTrack(personaId, unit = 0) {
  const p = personaById(personaId);
  return { personaId: p.id, unit: Math.min(unit, p.track.length - 1),
    node: 0, scores: [], done: false };
}
export function currentNode(state) {
  const p = personaById(state.personaId);
  return p.track[state.unit]?.nodes[state.node] || null;
}
export function advanceTrack(state, score) {
  const p = personaById(state.personaId);
  const scores = [...state.scores, score];
  const node = state.node + 1;
  const done = node >= (p.track[state.unit]?.nodes.length || 0);
  return { ...state, node, scores, done,
    unitScore: done ? scores.reduce((a, b) => a + b, 0) / scores.length : null };
}
export const personaPoints = (score, { mic = false } = {}) =>
  Math.round(score * (mic ? 15 : 10) * 10) / 10;

/** Template turn generated from a phrases-deck item (open-ended chat). */
export function templateTurn(phrase, { personality = "layperson", country = "EC" } = {}) {
  if (!phrase) return null;
  return { say: styledLine(phrase.replyEs || phrase.es, { personality, country }),
    en: phrase.replyEn || phrase.en, promptEs: phrase.es, promptEn: phrase.en,
    situation: phrase.situation || phrase.category,
    expect: [[...String(phrase.es).toLowerCase().split(/\W+/).filter((w) => w.length > 3)]],
    hint: `Try: «${phrase.es}» (${phrase.en})` };
}

/** Remote AI hook: validate endpoint, build request, parse response.
 *  No API key ever lives in the PWA — endpoint is the user's backend. */
export function validRemoteEndpoint(url) {
  try { const u = new URL(String(url || ""));
    return u.protocol === "https:" && !u.username && !u.password; }
  catch { return false; }
}
export function remoteRequest({ personaId, personality, country, history = [], message, provider = "anthropic" }) {
  const p = personaById(personaId), c = countryById(country);
  return { provider: ["anthropic","openai"].includes(provider) ? provider : "anthropic",
    persona: p.id, personaLabel: p.label, personality,
    country: c.id, locale: c.locale, addressForm: c.address,
    system: `You are a ${p.label} in ${c.label.replace(/^\S+\s/, "")}, ` +
      `${personalityById(personality).label.toLowerCase()} register ` +
      `(${personalityById(personality).note}). Speak Spanish at learner ` +
      `level, correct gently, keep replies under 3 sentences. ` +
      `Respond JSON: {reply, replyEn, correction, score 0..1}.`,
    history: history.slice(-12), message: String(message || "") };
}
export function parseRemoteReply(data) {
  if (!data || typeof data !== "object" || !String(data.reply || "").trim())
    return null;
  const score = Number(data.score);
  return { reply: String(data.reply).trim(),
    replyEn: String(data.replyEn || ""), correction: String(data.correction || ""),
    score: Number.isFinite(score) ? Math.max(0, Math.min(1, score)) : null };
}
