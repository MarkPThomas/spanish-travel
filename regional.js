// Country-tagged vocab/slang: 30 each Ecuador / Chile / Argentina.
// Tuple: [es, en, pronunciation, example, usage/register note]
// Register matters: several are recognition-only for a visitor — the note
// says so. When in doubt, usted + general Spanish is always safe.
export const REGIONAL = {
  EC: [
    ["chévere", "great / cool", "CHEH-veh-reh", "¡Qué chévere la vista!", "Informal, friendly, all ages in Ecuador. Safe to use."],
    ["ñaño / ñaña", "brother / sister; close friend", "NYAH-nyoh", "Mi ñaño vive en Quito.", "Affectionate (Sierra). For close friends, not strangers."],
    ["pana", "friend / buddy", "PAH-nah", "Salí con mis panas.", "Informal. Friends your age, not officials or elders."],
    ["chuta", "darn! / wow!", "CHOO-tah", "¡Chuta, qué frío!", "Mild exclamation, safe anywhere."],
    ["achachay", "brr, it's cold!", "ah-chah-CHAI", "¡Achachay, hace frío aquí!", "Kichwa loan, said when cold hits you. Playful, safe."],
    ["arrarray", "ow, that's hot!", "ah-rah-RAI", "¡Arrarray, el café está caliente!", "Kichwa loan, said when something burns. Playful, safe."],
    ["guagua", "baby / small child", "GWAH-gwah", "La guagua está dormida.", "Everyday word in Ecuador (elsewhere often 'bus'). Safe."],
    ["chuchaqui", "hangover", "choo-CHAH-kee", "Tengo chuchaqui hoy.", "Informal. Fine with friends/guides, skip with officials."],
    ["farra", "party / night out", "FAH-rah", "Hubo farra anoche.", "Informal. 'Estar de farra' = out partying."],
    ["chiro", "broke / out of money", "CHEE-roh", "Estoy chiro hasta fin de mes.", "Informal, self-deprecating. Safe about yourself."],
    ["camello", "job / work (slang)", "kah-MEH-yoh", "Tengo mucho camello hoy.", "Informal; literally 'camel'. Friends/peers only."],
    ["simón", "yep / sure thing", "see-MOHN", "—¿Vienes? —Simón.", "Very informal 'sí'. Friends only."],
    ["nel", "nope", "NEHL", "—¿Quieres? —Nel, gracias.", "Very informal 'no'. Friends only."],
    ["de ley", "definitely / for sure", "deh LAY", "De ley subimos mañana.", "Informal but widely used. Safe with guides."],
    ["alhaja", "great; a lovely person/thing", "ahl-AH-hah", "El guía es alhaja.", "Warm compliment. Safe."],
    ["chulla vida", "you only live once (Quito saying)", "CHOO-yah VEE-dah", "¡Chulla vida, vamos!", "Quito motto. Playful; locals enjoy hearing it."],
    ["yapa", "a little extra, free (market)", "YAH-pah", "¿Me da la yapa?", "Ask at markets after buying; friendly, expected."],
    ["caserito / caserita", "regular customer (vendor's greeting)", "kah-seh-REE-toh", "Pase, caserito, ¿qué busca?", "What vendors call you. Answer warmly; don't need to say it back."],
    ["¿cuánto vale?", "how much is it?", "KWAHN-toh VAH-leh", "¿Cuánto vale esto?", "More common in Ecuador than ¿cuánto cuesta? Safe anywhere."],
    ["ahorita", "right now…-ish", "ah-oh-REE-tah", "Ahorita vengo.", "⚠ Ambiguous: can mean now, soon, or later. Confirm a clock time."],
    ["ya mismo", "right away / in a moment", "yah MEES-moh", "Ya mismo salimos.", "Also elastic — confirm the actual time for departures."],
    ["nomás", "just / only (softener)", "noh-MAHS", "Pase nomás.", "Softens commands: 'pase nomás' = come on in. Safe."],
    ["todito", "absolutely everything", "toh-DEE-toh", "Quiero todito.", "Diminutive emphasis, very Andean. Safe, sounds local."],
    ["buseta", "small bus / minibus", "boo-SEH-tah", "La buseta va a Baños.", "Everyday transport word. Safe."],
    ["chifa", "Chinese-Ecuadorian restaurant", "CHEE-fah", "Comimos en un chifa.", "Everyday. Safe."],
    ["encebollado", "fish and onion soup", "ehn-seh-boh-YAH-doh", "Un encebollado para el chuchaqui.", "Coastal classic, famous hangover cure. Safe."],
    ["llapingacho", "potato patties with cheese", "yah-peen-GAH-choh", "Llapingachos con huevo, por favor.", "Sierra dish. Safe."],
    ["hornado", "slow-roast pork", "or-NAH-doh", "El hornado está delicioso.", "Market dish, often with mote. Safe."],
    ["canelazo", "hot spiced cinnamon drink", "kah-neh-LAH-soh", "Un canelazo para el frío.", "Often with aguardiente — ask 'sin alcohol' if you want it plain."],
    ["el páramo", "high Andean grassland", "ehl PAH-rah-moh", "Cruzamos el páramo al amanecer.", "The ecosystem below the glaciers. Safe, technical."],
  ],
  CL: [
    ["po", "emphasis particle (sí po = yeah, of course)", "POH", "Sí po, vamos.", "From 'pues'. Informal, attached to everything. Understand it; use sparingly."],
    ["¿cachai?", "you get it? / y'know?", "kah-CHAI", "Es lejos, ¿cachai?", "Very informal (tú/vos). Recognition first; friends only."],
    ["bacán", "cool / great", "bah-KAHN", "¡Qué bacán el cerro!", "Informal, friendly, all ages. Safe with peers/guides."],
    ["fome", "boring / lame", "FOH-meh", "La película fue fome.", "Informal. Safe about things, rude about people."],
    ["una luca", "1,000 pesos", "OO-nah LOO-kah", "Cuesta tres lucas.", "Everyday money slang. Safe."],
    ["una gamba", "100 pesos", "OO-nah GAHM-bah", "Son cinco gambas.", "Money slang, older but understood. Safe."],
    ["la once", "afternoon tea / light supper (~5–7 pm)", "lah OHN-seh", "Tomamos once a las seis.", "Not 'eleven' at the table. Safe, essential."],
    ["un completo", "Chilean hot dog (tomato, mayo, avocado)", "oon kohm-PLEH-toh", "Un completo sin tomate, por favor.", "Order it 'sin tomate' / 'dinámico' has it all. Safe."],
    ["la palta", "avocado", "lah PAHL-tah", "Pan con palta.", "Chile/Peru/Argentina word (not aguacate). Safe."],
    ["el choclo", "corn (on the cob)", "ehl CHOH-kloh", "Choclo con mantequilla.", "Andean word. Safe."],
    ["pololo / polola", "boyfriend / girlfriend", "poh-LOH-loh", "Ella es mi polola.", "Everyday, not slangy-rude. Safe."],
    ["el carrete", "party / night out", "ehl kah-REH-teh", "Hubo carrete anoche.", "Informal. 'Carretear' = to party."],
    ["la caña", "hangover", "lah KAH-nyah", "Tengo caña hoy.", "Informal (also 'reed'). Friends/guides only."],
    ["la micro", "city bus", "lah MEE-kroh", "La micro pasa por aquí.", "Everyday in Chile. Safe."],
    ["el colectivo", "shared taxi on a fixed route (Chile)", "ehl koh-lehk-TEE-voh", "El colectivo va al centro.", "⚠ In Argentina colectivo = city bus. Same word, different vehicle."],
    ["el taco", "traffic jam", "ehl TAH-koh", "Hay taco en la carretera.", "Everyday. Safe."],
    ["al tiro", "right away", "ahl TEE-roh", "Voy al tiro.", "Informal but universal. Safe with guides."],
    ["caleta", "a lot / lots of", "kah-LEH-tah", "Había caleta de gente.", "Informal. Friends/peers."],
    ["brígido", "intense / heavy / crazy", "BREE-hee-doh", "¡Qué brígido el viento!", "Youth slang. Recognition; use with peers only."],
    ["cuático", "weird / intense", "KWAH-tee-koh", "Fue cuático.", "Informal. Peers only."],
    ["penca", "bad / lame", "PEHN-kah", "Qué penca el clima.", "Informal, mildly rude. About things, not people."],
    ["filete", "excellent / top quality", "fee-LEH-teh", "La comida estaba filete.", "Informal compliment. Safe with peers."],
    ["huevón", "dude (vulgar)", "weh-VOHN", "Oye, huevón, ven.", "⚠ Vulgar. Close friends only; insult from a stranger. Recognition only."],
    ["la weá", "thing / stuff (vulgar)", "lah weh-AH", "¿Qué es esa weá?", "⚠ Vulgar filler. Recognition only."],
    ["la polera", "t-shirt", "lah poh-LEH-rah", "Una polera limpia.", "Everyday clothing word. Safe."],
    ["las zapatillas", "sneakers", "lahs sah-pah-TEE-yahs", "Las zapatillas están mojadas.", "Everyday (elsewhere 'tenis'). Safe."],
    ["las termas", "hot springs", "lahs TEHR-mahs", "Vamos a las termas.", "Safe, trip-essential after Portillo."],
    ["el cerro", "hill / peak", "ehl SEH-roh", "Subimos el cerro mañana.", "What Chileans call most peaks. Safe."],
    ["el acarreo", "scree slope", "ehl ah-kah-REH-oh", "El acarreo es lento.", "Mountaineering term, also Argentina. Safe."],
    ["viento blanco", "whiteout wind / blizzard wind", "vee-EHN-toh BLAHN-koh", "Hay viento blanco arriba.", "Andean weather term. Safe, important."],
  ],
  AR: [
    ["che", "hey / dude (attention-getter)", "CHEH", "Che, ¿vamos?", "Informal, universal in Argentina. Peers/guides; skip with officials."],
    ["boludo", "dude (close friends); idiot (strangers)", "boh-LOO-doh", "Dale, boludo, vení.", "⚠ Register trap: affectionate among close friends, an insult otherwise. Recognition only until invited."],
    ["pelotudo", "idiot (strong insult)", "peh-loh-TOO-doh", "No seas pelotudo.", "⚠ Strong insult. Recognition only — never say it."],
    ["quilombo", "mess / chaos", "kee-LOHM-boh", "¡Qué quilombo el tránsito!", "Informal. Safe about situations, not people."],
    ["el laburo", "work / job (slang)", "ehl lah-BOO-roh", "Tengo mucho laburo.", "Informal, universal. 'Laburar' = to work. Peers/guides."],
    ["la guita", "money (slang)", "lah GEE-tah", "No tengo guita.", "Informal. Peers only; use 'dinero/plata' at counters."],
    ["el colectivo", "city bus (Argentina)", "ehl koh-lehk-TEE-voh", "El colectivo va a Mendoza.", "⚠ In Chile colectivo = shared taxi. Same word, different vehicle."],
    ["el subte", "subway (Buenos Aires)", "ehl SOOB-teh", "Tomamos el subte.", "Everyday in BA. Safe."],
    ["un remis", "private hire car", "oon reh-MEES", "Pedí un remis al aeropuerto.", "Everyday transport. Safe."],
    ["el bondi", "bus (slang)", "ehl BOHN-dee", "El bondi tarda mucho.", "Informal. Peers/guides."],
    ["la parrilla", "grill / steakhouse", "lah pah-REE-yah", "Vamos a una parrilla.", "Safe, essential in Mendoza."],
    ["el asado", "barbecue (the event and the meat)", "ehl ah-SAH-doh", "El domingo hay asado.", "Safe. An invitation is an honor."],
    ["un choripán", "chorizo sandwich", "oon choh-ree-PAHN", "Un choripán con chimichurri.", "Street-food classic. Safe."],
    ["la milanesa", "breaded fried cutlet", "lah mee-lah-NEH-sah", "Milanesa con papas fritas.", "Safe. 'A la napolitana' = with tomato/cheese — ask sin tomate."],
    ["el mate", "mate (herbal drink, shared)", "ehl MAH-teh", "¿Querés un mate?", "Safe. Accepting the gourd is social; don't stir the bombilla."],
    ["la bombilla", "mate straw", "lah bohm-BEE-yah", "La bombilla es de metal.", "Safe (also 'light bulb' elsewhere)."],
    ["las facturas", "pastries (bakery)", "lahs fahk-TOO-rahs", "Facturas para el desayuno.", "Safe; not 'invoices' at the bakery."],
    ["una medialuna", "croissant", "OO-nah meh-dee-ah-LOO-nah", "Dos medialunas, por favor.", "Safe. 'De grasa' vs 'de manteca'."],
    ["¡qué macana!", "what a pain! / oh no!", "keh mah-KAH-nah", "¡Qué macana, perdí el bus!", "Mild, safe exclamation."],
    ["bárbaro", "great! / awesome", "BAHR-bah-roh", "¡Bárbaro, gracias!", "Informal positive. Safe with peers/guides."],
    ["joya", "great / perfect (lit. jewel)", "HOH-yah", "—¿Todo bien? —Joya.", "Informal. Peers."],
    ["copado", "cool", "koh-PAH-doh", "Qué copado el refugio.", "Informal. Peers/guides."],
    ["¿posta?", "really? / for real?", "POHS-tah", "—¿Posta? No te creo.", "Informal. Peers only."],
    ["el chamuyo", "smooth talk / BS", "ehl chah-MOO-yoh", "Eso es chamuyo.", "Informal, teasing. Peers only."],
    ["fiaca", "laziness / can't-be-bothered feeling", "fee-AH-kah", "Tengo fiaca hoy.", "Informal, self-deprecating. Safe about yourself."],
    ["pibe / piba", "kid / young person", "PEE-beh", "El pibe del refugio.", "Informal. About young people, not to elders."],
    ["morfar", "to eat (slang)", "mor-FAHR", "Vamos a morfar.", "Informal. Peers only; 'comer' at restaurants."],
    ["viento zonda", "hot dry foehn wind (Mendoza)", "vee-EHN-toh SOHN-dah", "Hoy hay viento zonda.", "Safe, important: headaches, dust, closed roads."],
    ["el filo", "ridge / ridgeline", "ehl FEE-loh", "Seguimos el filo hasta la cumbre.", "Mountaineering term. Safe."],
    ["la canaleta", "gully / couloir", "lah kah-nah-LEH-tah", "Bajamos por la canaleta.", "Mountaineering term on Aconcagua. Safe."],
  ],
};

export const COUNTRIES = ["general", "EC", "CL", "AR"];
export const COUNTRY_LABELS = {
  general: "General", EC: "Ecuador", CL: "Chile", AR: "Argentina",
};

// Country filter: "all" = everything; "EC"/"CL"/"AR" = that country plus
// general Spanish (what you actually need on the ground there);
// "general" = general only.
export function filterByCountry(cards, filter = "all") {
  if (!filter || filter === "all") return [...cards];
  if (filter === "general") return cards.filter((c) => (c.country || "general") === "general");
  return cards.filter((c) => {
    const cc = c.country || "general";
    return cc === filter || cc === "general";
  });
}

export const countryCounts = (cards) =>
  Object.fromEntries(COUNTRIES.map((cc) => [
    cc, cards.filter((c) => (c.country || "general") === cc).length,
  ]));
