// @ts-check
/**
 * @typedef {'general'|'EC'|'PE'|'CL'|'AR'} Country
 * @typedef {[string, string, string, string, string]} RegionalTuple
 *   [es, en, pronunciation, example, usage/register note]
 * @typedef {[string, string, string, string, string]} VariantTuple
 *   [country, form, pronunciation, example, usage/register note]
 * @typedef {{country: string, form: string, pronunciation: string,
 *   example: string, note: string}} CardVariant
 * @typedef {Record<string, any> & {id: string, country?: string,
 *   category?: string}} CountryCard
 */
// Country-tagged vocab/slang: 30 each Ecuador / Peru / Chile / Argentina.
// Tuple: [es, en, pronunciation, example, usage/register note]
// Register matters: several are recognition-only for a visitor — the note
// says so. When in doubt, usted + general Spanish is always safe.
/** @type {Record<string, RegionalTuple[]>} */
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
  PE: [
    ["pata", "friend / dude", "PAH-tah", "Salí con mis patas.", "Informal. Friends/peers; not officials or elders."],
    ["mi causa", "my close friend", "mee KOW-sah", "Él es mi causa desde el colegio.", "Affectionate slang; also a potato dish. Close friends only."],
    ["la chamba", "job / work (slang)", "lah CHAHM-bah", "Tengo mucha chamba hoy.", "Informal, universal. Peers/guides; 'trabajo' at counters."],
    ["chambear", "to work (slang)", "chahm-beh-AHR", "Mañana chambeo temprano.", "Informal verb from 'chamba'. Peers/guides."],
    ["el jato", "house / home (slang)", "ehl HAH-toh", "Vamos a mi jato.", "Informal. Friends only; 'casa' is neutral."],
    ["la chela", "beer (informal)", "lah CHEH-lah", "Una chela fría, por favor.", "Informal but widely understood. Peers/guides."],
    ["chupar", "to drink alcohol", "choo-PAHR", "No quiero chupar esta noche.", "Informal; literally 'to suck'. Friends/peers only."],
    ["la juerga", "party / night out", "lah HWEHR-gah", "Hubo juerga anoche.", "Informal, often drinking-heavy. Friends/peers."],
    ["juerguear", "to party", "hwehr-geh-AHR", "No juerguees antes de la cumbre.", "Informal verb. Friends/peers only."],
    ["el roche", "embarrassment / shame", "ehl ROH-cheh", "¡Qué roche, me equivoqué!", "Informal, self-deprecating. Safe about yourself."],
    ["bravazo", "awesome / excellent", "brah-VAH-soh", "¡Bravazo, llegamos a la cumbre!", "Informal compliment. Peers/guides."],
    ["qué piña", "what bad luck!", "keh PEE-nyah", "Qué piña, se canceló el bus.", "Informal exclamation. Safe with peers/guides."],
    ["misio", "broke / out of money", "MEE-see-oh", "Estoy misio hasta fin de mes.", "Informal, self-deprecating. Friends/peers."],
    ["al toque", "right away / immediately", "ahl TOH-keh", "Voy al toque.", "Informal but universal. Safe with guides."],
    ["ya pe", "okay then / come on (emphasis)", "yah peh", "Ya pe, vamos.", "From 'ya pues'; the final 'pe' softens/emphasizes. Informal."],
    ["la combi", "minibus / shared van", "lah KOHM-bee", "La combi va al centro.", "Everyday transport word. Safe."],
    ["el mototaxi", "motorized rickshaw taxi", "ehl moh-toh-TAHK-see", "Tomamos un mototaxi al mercado.", "Everyday in many towns. Safe; agree the fare first."],
    ["el paradero", "bus stop", "ehl pah-rah-DEH-roh", "El paradero está en la esquina.", "Everyday. Safe."],
    ["la pista", "road / street", "lah PEES-tah", "La pista está mojada.", "Everyday word for the roadway. Safe."],
    ["la vereda", "sidewalk", "lah veh-REH-dah", "Camina por la vereda.", "Everyday. Safe."],
    ["la bodega", "small corner store", "lah boh-DEH-gah", "Compré agua en la bodega.", "Everyday neighborhood shop. Safe."],
    ["el cebiche", "ceviche (Peruvian spelling)", "ehl seh-BEE-cheh", "Un cebiche mixto, por favor.", "National dish; usually raw fish cured in lime. Safe."],
    ["el anticucho", "grilled skewers (often beef heart)", "ehl ahn-tee-KOO-choh", "Anticuchos con papas, por favor.", "Street-food classic. Safe; ask what meat if unsure."],
    ["la chicha morada", "purple corn drink", "lah CHEE-chah moh-RAH-dah", "Una chicha morada bien fría.", "Sweet, non-alcoholic. Safe."],
    ["el abra", "mountain pass", "ehl AH-brah", "Cruzamos el abra al amanecer.", "Andean travel/mountaineering word. Safe, technical."],
    ["el nevado", "snowcapped peak", "ehl neh-VAH-doh", "El nevado se ve desde el pueblo.", "What Peruvians call glaciated peaks. Safe."],
    ["la apacheta", "stone cairn / offering pile at a pass", "lah ah-pah-CHEH-tah", "Dejamos una piedra en la apacheta.", "Andean tradition. Treat respectfully; don't dismantle."],
    ["el chullo", "Andean earflap hat", "ehl CHOO-yoh", "Compré un chullo de alpaca.", "Everyday in the Sierra. Safe."],
    ["la chompa", "sweater", "lah CHOHM-pah", "Ponte la chompa, hace frío.", "Everyday clothing word. Safe."],
    ["el polo", "t-shirt", "ehl POH-loh", "Un polo limpio para mañana.", "Everyday; not the sport or a polo shirt. Safe."],
  ],
};


// Cussing (Dec 17, 2026): 12 each Ecuador / Peru / Chile / Argentina — common
// nouns AND verbs, country-tagged, every card with a register note.
// Recognition first: most are insults from a stranger and only banter
// among close friends. Tuple: [es, en, pronunciation, example, note, standard]
/** @type {Record<string, string[][]>} */
export const CUSSING = {
  EC: [
    ["la chucha", "pussy; damn! / fuck!", "lah CHOO-chah", "¡Chucha, se me cayó el piolet!", "⚠ Very vulgar. Exclamation among friends; never to strangers/officials.", "¡caramba! (vulgar)"],
    ["la verga", "dick; damn!", "lah VEHR-gah", "¡Qué verga de clima!", "⚠ Very vulgar. Friends only; 'qué verga' = what a shitty…", "el pene (vulgar)"],
    ["el carajo", "hell / damn", "ehl kah-RAH-hoh", "¡Al carajo con este viento!", "⚠ Strong. 'Al carajo' = to hell with it. Friends only.", "¡al diablo!"],
    ["la huevada", "bullshit / a stupid thing", "lah weh-VAH-dah", "Eso es una huevada.", "⚠ Vulgar. About things/ideas; insulting about people.", "la tontería (vulgar)"],
    ["el hijueputa", "son of a bitch", "ehl ee-hweh-POO-tah", "¡Hijueputa, qué frío hace!", "⚠ Very strong insult; also a shocked exclamation. Recognition only.", "hijo de puta (insulto fuerte)"],
    ["el careverga", "dickface / asshole", "ehl kah-reh-VEHR-gah", "Ese careverga nos cobró de más.", "⚠ Strong insult (cara + verga). Recognition only — never say it.", "idiota (insulto fuerte)"],
    ["la vaina", "damn thing / hassle", "lah VAI-nah", "Qué vaina, se canceló el bus.", "Mild-moderate. Also just 'thing'. Peers/guides; skip officials.", "el problema / la cosa"],
    ["joder", "to fuck; to bother / mess with", "hoh-DEHR", "No jodas, ¿en serio?", "⚠ Vulgar. 'No jodas' = no way! / stop bothering me. Friends only.", "molestar (vulgar)"],
    ["cagar", "to shit", "kah-GAHR", "Necesito cagar antes de salir.", "⚠ Vulgar body verb. Friends only; 'hacer del baño' is polite.", "defecar (vulgar)"],
    ["arrecharse", "to get pissed off", "ah-reh-CHAHR-seh", "Se arrechó con el conductor.", "⚠ Vulgar; also 'horny' in some contexts. Recognition first.", "enojarse mucho"],
    ["valer verga", "to be worth shit / not give a damn", "vah-LEHR VEHR-gah", "Me vale verga el pronóstico.", "⚠ Very vulgar. Friends only.", "no importar nada (vulgar)"],
    ["maldecir", "to curse / swear", "mahl-deh-SEER", "Maldecía el viento todo el día.", "The neutral verb for cussing itself. Safe to talk about.", "decir palabrotas"],
  ],
  CL: [
    ["la concha de tu madre", "motherfucker! / fuck!", "lah KOHN-chah deh too MAH-dreh", "¡La concha de tu madre, qué frío!", "⚠ Chile's strongest exclamation/insult. Recognition only.", "¡maldita sea! (muy vulgar)"],
    ["el conchetumadre", "motherfucker", "ehl kohn-cheh-too-MAH-dreh", "Ese conchetumadre manejaba como loco.", "⚠ One-word form of the above. Recognition only — never say it.", "hijo de puta (insulto fuerte)"],
    ["el culiao", "asshole; dude (vulgar)", "ehl koo-lee-OW", "Oye, culiao, pásame la cuerda.", "⚠ Vulgar. Banter among close friends, insult otherwise. Recognition only.", "idiota / amigo (vulgar)"],
    ["el poto", "ass / butt", "ehl POH-toh", "Me caí de poto en la nieve.", "Mild-moderate, everyday. Peers/guides; skip formal settings.", "el trasero"],
    ["el pico", "dick (also: peak!)", "ehl PEE-koh", "Cuidado: en Chile 'pico' no es solo la cumbre.", "⚠ Vulgar body word AND 'peak' — mountain trap. Recognition.", "el pene (vulgar); la cumbre"],
    ["la tula", "dick", "lah TOO-lah", "Esa palabra es vulgar en Chile.", "⚠ Very vulgar. Recognition only.", "el pene (vulgar)"],
    ["la chuchada", "a cursing-out / swear tirade", "lah choo-CHAH-dah", "Le echó una chuchada al conductor.", "⚠ Vulgar noun. Recognition; describe it, don't do it.", "la reprimenda con palabrotas"],
    ["huevar", "to mess around / bother", "weh-VAHR", "Deja de huevar y ponte los crampones.", "⚠ Vulgar (also huevear). Close friends only.", "molestar / perder el tiempo"],
    ["aweonarse", "to act like an idiot / freeze up dumbly", "ah-weh-oh-NAHR-seh", "Me aweoné y olvidé la linterna.", "⚠ Vulgar, usually self-deprecating. Friends only.", "actuar como idiota"],
    ["cagarla", "to screw it up", "kah-GAHR-lah", "La cagué: dejé la carpa abierta.", "⚠ Vulgar. Very common about yourself among friends.", "equivocarse feo"],
    ["echar la chuchada", "to curse someone out", "eh-CHAHR lah choo-CHAH-dah", "El guía le echó la chuchada.", "⚠ Vulgar verb phrase. Recognition only.", "reprender con palabrotas"],
    ["culiar", "to fuck", "koo-lee-AHR", "Es una palabra muy vulgar.", "⚠ Very vulgar sex verb. Recognition only.", "tener sexo (vulgar)"],
  ],
  AR: [
    ["la concha de la lora", "damn it! / fuck!", "lah KOHN-chah deh lah LOH-rah", "¡La concha de la lora, otra vez viento!", "⚠ Argentina's classic exclamation. Friends only.", "¡maldita sea! (vulgar)"],
    ["el forro", "asshole / jerk (also: condom)", "ehl FOH-roh", "Ese forro no nos esperó.", "⚠ Strong insult; also the everyday word for condom. Recognition.", "idiota (insulto); el preservativo"],
    ["la pija", "dick", "lah PEE-hah", "En Argentina 'pija' es muy vulgar.", "⚠ Very vulgar. Recognition only.", "el pene (vulgar)"],
    ["el orto", "ass", "ehl OR-toh", "Me duele el orto de tanto subir.", "⚠ Vulgar. Friends only; 'trasero' is neutral.", "el trasero (vulgar)"],
    ["la mierda", "shit", "lah mee-EHR-dah", "¡Mierda, se rompió el crampón!", "⚠ Vulgar everywhere. Exclamation among friends.", "el excremento (vulgar)"],
    ["el garca", "swindler / asshole", "ehl GAHR-kah", "Ese garca nos vendió un mapa falso.", "⚠ Lunfardo insult. Recognition only.", "el estafador / idiota"],
    ["la boludez", "bullshit / a stupid thing", "lah boh-loo-DEHS", "Eso es una boludez.", "⚠ Vulgar-ish. About things; 'boludo' about people is riskier.", "la tontería"],
    ["putear", "to swear / curse someone out", "poo-teh-AHR", "Puteaba contra el viento zonda.", "⚠ Vulgar verb. Friends only.", "decir palabrotas"],
    ["boludear", "to mess around / talk nonsense", "boh-loo-deh-AHR", "Dejá de boludear y armá la carpa.", "⚠ Informal-vulgar, vos form dejá/armá. Friends only.", "perder el tiempo / decir tonterías"],
    ["cagarse", "to be scared shitless", "kah-GAHR-seh", "Me cagué con esa grieta.", "⚠ Vulgar. Also 'cagarse de risa' = laugh your ass off.", "asustarse mucho (vulgar)"],
    ["mear", "to piss", "meh-AHR", "Paramos a mear detrás de una roca.", "⚠ Vulgar body verb. Friends only; 'orinar' is neutral.", "orinar (vulgar)"],
    ["garcar", "to screw someone over", "gahr-KAHR", "Nos garcaron con el precio del remis.", "⚠ Lunfardo, vulgar. Recognition first.", "engañar / perjudicar"],
  ],
  PE: [
    ["el cojudo", "idiot / asshole", "ehl koh-HOO-doh", "Ese cojudo nos cobró de más.", "⚠ Strong insult. Recognition only — never say it.", "idiota (insulto fuerte)"],
    ["la cojudez", "bullshit / a stupid thing", "lah koh-hoo-DEHS", "Eso es una cojudez.", "⚠ Vulgar. About things/ideas; insulting about people.", "la tontería (vulgar)"],
    ["el webón", "dude; idiot (vulgar)", "ehl weh-BOHN", "Oye, webón, pásame la cuerda.", "⚠ Peruvian spelling of huevón. Banter among close friends, insult otherwise.", "amigo / idiota (vulgar)"],
    ["la webada", "bullshit / a stupid thing", "lah weh-VAH-dah", "No hables webadas.", "⚠ Peruvian spelling of huevada. Friends only.", "la tontería (vulgar)"],
    ["el conchudo", "shameless jerk / cheeky bastard", "ehl kohn-CHOO-doh", "Qué conchudo, se metió en la fila.", "⚠ Strong, from 'concha' = nerve/cheek. Recognition first.", "sinvergüenza (insulto)"],
    ["la cagada", "a screw-up / shitty situation", "lah kah-GAH-dah", "Qué cagada, perdimos el bus.", "⚠ Vulgar. About situations among friends.", "el desastre / error (vulgar)"],
    ["la pichula", "dick", "lah pee-CHOO-lah", "Es una palabra muy vulgar en Perú.", "⚠ Very vulgar. Recognition only.", "el pene (vulgar)"],
    ["fregar", "to bother / screw with", "freh-GAHR", "No friegues, estoy cansado.", "Mild-moderate euphemism. Peers/guides; skip officials.", "molestar"],
    ["webear", "to mess around / joke / bother", "weh-beh-AHR", "Deja de webear y ponte los crampones.", "⚠ Vulgar-ish, from webón. Close friends only.", "molestar / bromear (vulgar)"],
    ["carajear", "to curse / swear", "kah-rah-heh-AHR", "Carajeaba contra el viento.", "⚠ Vulgar verb. Friends only.", "decir palabrotas"],
    ["fregarse", "to get screwed / be in trouble", "freh-GAHR-seh", "Nos fregamos: se cerró la pista.", "Mild-moderate. Peers/guides; 'estar fregado' = in trouble.", "estar en problemas"],
    ["cojudear", "to treat someone like a fool / mess with", "koh-hoo-deh-AHR", "No me cojudees con el precio.", "⚠ Vulgar. Recognition first; accusatory if said to someone.", "engañar / tomar por idiota (vulgar)"],
  ],
};

// Idioms (Dec 17, 2026): 36 — 12 general + 6 each EC/PE/CL/AR. Verb idioms
// and noun idioms both, country-tagged, plain-Spanish standard paraphrase.
// Tuple: [es, en, pronunciation, example, note, standard]
/** @type {Record<string, string[][]>} */
export const IDIOMS = {
  general: [
    ["meter la pata", "to put your foot in it / screw up", "meh-TEHR lah PAH-tah", "Metí la pata y dije el precio mal.", "Everyday, safe anywhere.", "equivocarse"],
    ["costar un ojo de la cara", "to cost an arm and a leg", "kohs-TAHR oon OH-hoh deh lah KAH-rah", "Esa chaqueta cuesta un ojo de la cara.", "Everyday, safe.", "costar muchísimo"],
    ["tomar el pelo", "to pull someone's leg / tease", "toh-MAHR ehl PEH-loh", "¿Me estás tomando el pelo?", "Friendly teasing. Safe with peers/guides.", "burlarse en broma"],
    ["estar hecho polvo", "to be wiped out / exhausted", "ehs-TAHR EH-choh POHL-voh", "Después de la cumbre estoy hecho polvo.", "Perfect post-summit. Safe.", "estar agotado"],
    ["no tener pelos en la lengua", "to not mince words", "noh teh-NEHR PEH-lohs en lah LEHN-gwah", "El guía no tiene pelos en la lengua.", "About blunt people. Safe as description.", "hablar sin rodeos"],
    ["quedarse de piedra", "to be stunned / frozen", "keh-DAHR-seh deh pee-EH-drah", "Me quedé de piedra con la vista.", "Safe, expressive.", "quedarse asombrado"],
    ["dar en el clavo", "to hit the nail on the head", "dahr en ehl KLAH-voh", "Diste en el clavo con el pronóstico.", "Safe compliment.", "acertar exactamente"],
    ["estar hasta las narices", "to be fed up to here", "ehs-TAHR AHS-tah lahs nah-REE-sehs", "Estoy hasta las narices del viento.", "Mild, safe. Stronger versions exist — skip them.", "estar harto"],
    ["echar una mano", "to lend a hand", "eh-CHAHR OO-nah MAH-noh", "¿Me echas una mano con la carpa?", "Safe, friendly ask.", "ayudar"],
    ["estar en las nubes", "to have your head in the clouds", "ehs-TAHR en lahs NOO-behs", "Hoy estoy en las nubes, perdón.", "Safe, self-deprecating.", "estar distraído"],
    ["la gota que colma el vaso", "the last straw", "lah GOH-tah keh KOL-mah ehl VAH-soh", "Esa fue la gota que colmó el vaso.", "Noun idiom. Safe.", "el último problema tolerable"],
    ["pan comido", "a piece of cake / easy", "pahn koh-MEE-doh", "Esa arista fue pan comido.", "Noun idiom. Safe, playful.", "muy fácil"],
  ],
  EC: [
    ["hacer la vaca", "to chip in / collect money together", "ah-SEHR lah VAH-kah", "Hicimos la vaca para el taxi.", "Andean. Safe with peers/guides.", "reunir dinero entre todos"],
    ["hacerse el loco", "to play dumb", "ah-SEHR-seh ehl LOH-koh", "Se hizo el loco con la cuenta.", "Informal. About others, teasing.", "fingir no saber"],
    ["estar en la olla", "to be broke / in trouble", "ehs-TAHR en lah OH-yah", "Este mes estoy en la olla.", "Informal, self-deprecating. Friends/guides.", "estar sin dinero / en problemas"],
    ["no dar pie con bola", "to not get anything right", "noh dahr pee-EH kohn BOH-lah", "Hoy no doy pie con bola.", "Safe, self-deprecating.", "no acertar en nada"],
    ["salir con el domingo siete", "to come out with an unexpected problem", "sah-LEER kohn ehl doh-MEEN-goh see-EH-teh", "Salió con el domingo siete y cambió el plan.", "Old-fashioned, playful. Recognition mostly.", "salir con una sorpresa desagradable"],
    ["estar hecho verga", "to be messed up / wiped out", "ehs-TAHR EH-choh VEHR-gah", "Llegué hecho verga al refugio.", "⚠ Vulgar version of hecho polvo. Friends only.", "estar agotado (vulgar)"],
  ],
  CL: [
    ["estar pato", "to be broke / penniless", "ehs-TAHR PAH-toh", "Estoy pato hasta fin de mes.", "Informal, self-deprecating. Peers only.", "estar sin dinero"],
    ["pasarlo chancho", "to have a great time", "pah-SAHR-loh CHAHN-choh", "Lo pasamos chancho en Portillo.", "Informal, friendly. Peers/guides.", "pasarlo muy bien"],
    ["quedar marcando ocupado", "to be left hanging / stunned", "keh-DAHR mahr-KAHN-doh oh-koo-PAH-doh", "Quedé marcando ocupado con la noticia.", "From busy-signal phones. Informal, fun.", "quedar esperando / asombrado"],
    ["estar con la pera", "to be scared / down", "ehs-TAHR kohn lah PEH-rah", "Estaba con la pera antes del filo.", "Informal. Friends/guides.", "tener miedo / estar decaído"],
    ["hacer la cimarra", "to skip school / play hooky", "ah-SEHR lah see-MAH-rah", "De niño hacía la cimarra.", "Nostalgic, safe as a story.", "faltar a clases"],
    ["tirar la casa por la ventana", "to go all out / spare no expense", "tee-RAHR lah KAH-sah por lah vehn-TAH-nah", "Tiraron la casa por la ventana en la fiesta.", "Safe, expressive.", "gastar sin límite en una celebración"],
  ],
  AR: [
    ["estar al horno", "to be in trouble / screwed", "ehs-TAHR ahl OR-noh", "Si sigue el zonda, estamos al horno.", "Informal, very Argentine. Peers/guides.", "estar en problemas"],
    ["mandarse una macana", "to screw up / make a blunder", "mahn-DAHR-seh OO-nah mah-KAH-nah", "Me mandé una macana con la reserva.", "Mild, safe about yourself.", "cometer un error"],
    ["no dar más", "to be exhausted / can't take more", "noh dahr mahs", "No doy más, paremos aquí.", "Everyday. Safe, useful on the mountain.", "estar agotado"],
    ["estar hasta las manos", "to be swamped / in deep trouble", "ehs-TAHR AHS-tah lahs MAH-nohs", "Estoy hasta las manos de trabajo.", "Informal. Peers/guides.", "estar muy ocupado / en problemas"],
    ["no cazar una", "to not understand a thing", "noh kah-SAHR OO-nah", "Hablaban rápido y no cazaba una.", "Informal, self-deprecating. Peers only.", "no entender nada"],
    ["romper las bolas", "to bust someone's balls / annoy", "rohm-PEHR lahs BOH-lahs", "No rompas las bolas con el horario.", "⚠ Vulgar-ish. Close friends only.", "molestar (vulgar)"],
  ],
  PE: [
    ["meter floro", "to sweet-talk / lay on the BS", "meh-TEHR FLOH-roh", "Me metió floro y compré el mapa.", "Informal; 'floro' is persuasive talk. Peers/guides.", "convencer con palabrería"],
    ["estar templado", "to be in love / hung up on someone", "ehs-TAHR tehm-PLAH-doh", "Está templado de la guía.", "Informal, teasing. Friends/peers.", "estar enamorado"],
    ["no dar bola", "to ignore / pay no attention", "noh dahr BOH-lah", "No le des bola, siempre exagera.", "Informal. Peers/guides.", "ignorar / no hacer caso"],
    ["estar hasta el perno", "to be fed up / in deep trouble", "ehs-TAHR AHS-tah ehl PEHR-noh", "Estoy hasta el perno de trabajo.", "Informal, expressive. Peers only.", "estar harto / en problemas"],
    ["la hora peruana", "Peruvian time (arriving late)", "lah OH-rah peh-RWAH-nah", "Llegó a la hora peruana: una hora tarde.", "Noun idiom, self-deprecating local joke. Use gently.", "la costumbre de llegar tarde"],
    ["agarrar de lorna", "to take advantage of / make a fool of", "ah-gah-RRAHR deh LOR-nah", "No te dejes agarrar de lorna en el mercado.", "Informal; a 'lorna' is a sucker. Peers/guides.", "aprovecharse de alguien"],
  ],
};

/** @type {Country[]} */
export const COUNTRIES = ["general", "EC", "PE", "CL", "AR"];
/** @type {Record<string, string>} */
export const COUNTRY_LABELS = {
  general: "General", EC: "Ecuador", PE: "Peru", CL: "Chile", AR: "Argentina",
};

// Country filter: "all" = everything; "EC"/"PE"/"CL"/"AR" = that country plus
// general Spanish (what you actually need on the ground there);
// "general" = general only.
/** @template {CountryCard} T
 *  @param {T[]} cards @param {string} [filter] @returns {T[]} */
export function filterByCountry(cards, filter = "all") {
  if (!filter || filter === "all") return [...cards];
  if (filter === "general") return cards.filter((c) => (c.country || "general") === "general");
  return cards.filter((c) => {
    const cc = c.country || "general";
    return cc === filter || cc === "general";
  });
}

/** @type {(cards: CountryCard[]) => Record<string, number>} */
export const countryCounts = (cards) =>
  Object.fromEntries(COUNTRIES.map((cc) => [
    cc, cards.filter((c) => (c.country || "general") === cc).length,
  ]));

// --- Standard ⇄ regional variants -------------------------------------------
// The app teaches standard (Castilian / castellano) Spanish as the base —
// neutral, widely understood forms, Latin-American address system (no
// vosotros). Regional forms are layered on top, never instead of the base:
// every card knows its standard form, and general cards may carry regional
// variants for EC/PE/CL/AR. (Terminology: "Castilian" = standard Spanish;
// Catalan is a separate language and is not taught here.)
//
// Variant tuple: [country, form, pronunciation, example, usage/register note]
/** @type {Record<string, VariantTuple[]>} */
export const VARIANTS_BY_STANDARD = {
  "el autobús": [
    ["EC", "la buseta", "boo-SEH-tah", "La buseta va a Baños.", "Small bus/minibus in Ecuador. Everyday, safe."],
    ["CL", "la micro", "lah MEE-kroh", "La micro pasa por aquí.", "City bus in Chile. Everyday, safe."],
    ["AR", "el colectivo", "ehl koh-lehk-TEE-voh", "El colectivo va a Mendoza.", "City bus in Argentina — but a shared taxi in Chile."],
    ["AR", "el bondi", "ehl BOHN-dee", "El bondi tarda mucho.", "Informal bus slang in Argentina. Peers/guides."],
    ["PE", "la combi", "lah KOHM-bee", "La combi va al centro.", "Minibus/shared van in Peru. Everyday, safe."],
    ["PE", "el cúster", "ehl KOOS-tehr", "El cúster va a Huaraz.", "Small bus in Peru. Everyday, safe."],
  ],
  "¿cuánto cuesta?": [
    ["EC", "¿cuánto vale?", "KWAHN-toh VAH-leh", "¿Cuánto vale esto?", "More common in Ecuador. Safe anywhere."],
  ],
  "la tienda de campaña": [
    ["CL", "la carpa", "lah KAHR-pah", "Armamos la carpa aquí.", "Everyday tent word in Chile. Safe."],
    ["AR", "la carpa", "lah KAHR-pah", "La carpa está en el campamento.", "Everyday tent word in Argentina. Safe."],
    ["PE", "la carpa", "lah KAHR-pah", "Armamos la carpa junto al lago.", "Everyday tent word in Peru. Safe."],
  ],
  "el saco de dormir": [
    ["AR", "la bolsa de dormir", "lah BOHL-sah deh dor-MEER", "La bolsa de dormir es muy caliente.", "Standard term in Argentina. Safe."],
  ],
  "el piolet": [
    ["AR", "la piqueta", "lah pee-KEH-tah", "Lleva la piqueta en la mano.", "Ice axe in Argentina. Safe, technical."],
  ],
  "los crampones": [
    ["AR", "los grampones", "lohs grahm-POH-nehs", "Ponte los grampones aquí.", "Crampons in Argentina. Safe, technical."],
  ],
  "ahora": [
    ["EC", "ahorita", "ah-oh-REE-tah", "Ahorita vengo.", "⚠ Elastic: now, soon, or later. Confirm a clock time."],
    ["CL", "al tiro", "ahl TEE-roh", "Voy al tiro.", "Right away in Chile. Informal but universal."],
    ["PE", "al toque", "ahl TOH-keh", "Voy al toque.", "Right away in Peru. Informal but universal."],
    ["PE", "ahorita", "ah-oh-REE-tah", "Ahorita vengo.", "⚠ Elastic in Peru too: now, soon, or later. Confirm a clock time."],
  ],
  "sí": [
    ["EC", "simón", "see-MOHN", "—¿Vienes? —Simón.", "Very informal 'yep' in Ecuador. Friends only."],
    ["CL", "sí po", "SEE poh", "Sí po, vamos.", "'Yeah, of course' in Chile. Informal; use sparingly."],
    ["AR", "dale", "DAH-leh", "—¿Vamos? —Dale.", "'OK / go ahead' in Argentina. Informal, friendly."],
    ["PE", "ya pe", "yah peh", "—¿Vamos? —Ya pe.", "'Okay then / come on' in Peru. Informal, friendly."],
  ],
  "no": [
    ["EC", "nel", "NEHL", "—¿Quieres? —Nel, gracias.", "Very informal 'nope' in Ecuador. Friends only."],
  ],
  "el taxi": [
    ["AR", "un remis", "oon reh-MEES", "Pedí un remis al aeropuerto.", "Private hire car in Argentina. Everyday, safe."],
    ["CL", "el colectivo", "ehl koh-lehk-TEE-voh", "El colectivo va al centro.", "Shared taxi on a fixed route in Chile — a bus in Argentina."],
    ["PE", "el mototaxi", "ehl moh-toh-TAHK-see", "Tomamos un mototaxi al mercado.", "Motorized rickshaw taxi in Peru. Agree the fare first."],
    ["PE", "el colectivo", "ehl koh-lehk-TEE-voh", "El colectivo va a la plaza.", "Shared taxi/minibus on a fixed route in Peru."],
  ],
  "la parada": [
    ["CL", "el paradero", "ehl pah-rah-DEH-roh", "El paradero está en la esquina.", "Bus stop in Chile. Safe."],
    ["PE", "el paradero", "ehl pah-rah-DEH-roh", "El paradero está en la esquina.", "Bus stop in Peru. Safe."],
  ],
  "la carretera": [
    ["AR", "la ruta", "lah ROO-tah", "La ruta a Mendoza está abierta.", "Highway/road in Argentina. Safe."],
    ["PE", "la pista", "lah PEES-tah", "La pista a Huaraz está abierta.", "Road/street in Peru. Safe."],
  ],
  "todo recto": [
    ["CL", "siga derecho", "SEE-gah deh-REH-choh", "Siga derecho dos cuadras.", "Keep straight in Chile (usted form). Safe."],
    ["AR", "todo derecho", "TOH-doh deh-REH-choh", "Seguí todo derecho.", "Keep straight in Argentina. Safe."],
    ["PE", "siga de frente", "SEE-gah deh FREHN-teh", "Siga de frente dos cuadras.", "Keep straight in Peru (usted form). Safe."],
  ],
  "la maleta": [
    ["AR", "la valija", "lah vah-LEE-hah", "La valija es grande.", "Suitcase in Argentina. Safe."],
  ],
  "facturar el equipaje": [
    ["AR", "despachar el equipaje", "dehs-pah-CHAHR ehl eh-kee-PAH-heh", "Quiero despachar el equipaje.", "Check luggage in Argentina. Safe."],
    ["PE", "despachar el equipaje", "dehs-pah-CHAHR ehl eh-kee-PAH-heh", "Quiero despachar el equipaje.", "Check luggage in Peru. Safe."],
  ],
  "el boleto": [
    ["EC", "el pasaje", "ehl pah-SAH-heh", "Un pasaje a Baños, por favor.", "Bus/plane ticket in Ecuador. Safe."],
    ["CL", "el pasaje", "ehl pah-SAH-heh", "El pasaje cuesta tres lucas.", "Ticket in Chile. Safe."],
    ["AR", "el pasaje", "ehl pah-SAH-heh", "El pasaje a Mendoza, por favor.", "Ticket in Argentina. Safe."],
    ["PE", "el pasaje", "ehl pah-SAH-heh", "El pasaje a Cusco, por favor.", "Bus/plane ticket in Peru. Safe."],
  ],
  "alquilar un coche": [
    ["CL", "arrendar un auto", "ah-rehn-DAHR oon OW-toh", "Quiero arrendar un auto.", "Rent a car in Chile (auto, not coche). Safe."],
    ["AR", "alquilar un auto", "ahl-kee-LAHR oon OW-toh", "Quiero alquilar un auto.", "Rent a car in Argentina. Safe."],
    ["EC", "alquilar un carro", "ahl-kee-LAHR oon KAH-roh", "Quiero alquilar un carro.", "Rent a car in Ecuador. Safe."],
    ["PE", "alquilar un carro", "ahl-kee-LAHR oon KAH-roh", "Quiero alquilar un carro.", "Rent a car in Peru (carro, not coche). Safe."],
  ],
  "la medicina": [
    ["CL", "el remedio", "ehl reh-MEH-dee-oh", "Necesito un remedio para la tos.", "Medicine in Chile. Safe."],
    ["AR", "el remedio", "ehl reh-MEH-dee-oh", "El remedio está en la farmacia.", "Medicine in Argentina. Safe."],
    ["PE", "el remedio", "ehl reh-MEH-dee-oh", "Necesito un remedio para el soroche.", "Medicine in Peru. Safe."],
  ],
  "el menú": [
    ["CL", "la carta", "lah KAHR-tah", "La carta, por favor.", "Menu in Chile; 'el menú' is often the set lunch."],
    ["AR", "la carta", "lah KAHR-tah", "La carta, por favor.", "Menu in Argentina; 'el menú' is often the set lunch."],
    ["PE", "el menú", "ehl meh-NOO", "El menú de hoy, por favor.", "In Peru 'el menú' is the set lunch; ask for 'la carta' for the full menu."],
  ],
  "agua embotellada": [
    ["CL", "agua mineral", "AH-gwah mee-neh-RAHL", "Agua mineral sin gas, por favor.", "Bottled water in Chile; say sin/con gas."],
    ["AR", "agua mineral", "AH-gwah mee-neh-RAHL", "Agua mineral sin gas, por favor.", "Bottled water in Argentina; say sin/con gas."],
    ["PE", "agua mineral", "AH-gwah mee-neh-RAHL", "Agua mineral sin gas, por favor.", "Bottled water in Peru; say sin/con gas."],
  ],
  "la cerveza": [
    ["CL", "una chela", "OO-nah CHEH-lah", "Una chela fría, por favor.", "Informal beer in Chile. Peers/guides."],
    ["AR", "una birra", "OO-nah BEE-rah", "Una birra fría, por favor.", "Informal beer in Argentina. Peers/guides."],
    ["PE", "una chela", "OO-nah CHEH-lah", "Una chela fría, por favor.", "Informal beer in Peru. Peers/guides."],
  ],
  "el jugo": [
    ["AR", "el jugo", "ehl HOO-goh", "Un jugo de naranja.", "Same word in Argentina (zumo is Spain). Safe."],
  ],
  "las papas": [
    ["EC", "las papas", "lahs PAH-pahs", "Papas con queso.", "Potatoes across the Andes (patatas is Spain). Safe."],
    ["PE", "las papas", "lahs PAH-pahs", "Papas con queso.", "Potatoes in Peru — hundreds of native varieties. Safe."],
  ],
  "la frazada": [
    ["CL", "la frazada", "lah frah-SAH-dah", "Necesito otra frazada.", "Blanket in Chile/Argentina; la manta is the neutral standard."],
    ["AR", "la frazada", "lah frah-SAH-dah", "Necesito otra frazada.", "Blanket in Argentina/Chile; la manta is the neutral standard."],
    ["PE", "la frazada", "lah frah-SAH-dah", "Necesito otra frazada.", "Blanket in Peru; la manta is the neutral standard."],
  ],
  "¿habla inglés?": [
    ["AR", "¿hablás inglés?", "ah-BLAHS een-GLEHS", "Che, ¿hablás inglés?", "Vos form (informal) in Argentina. Usted ¿habla…? stays safe."],
  ],
  "disculpe": [
    ["AR", "perdoná", "pehr-doh-NAH", "Perdoná, ¿dónde está el baño?", "Vos command (informal) in Argentina. Disculpe stays safe."],
  ],
  "el coche": [
    ["PE", "el carro", "ehl KAH-roh", "El carro está en la pista.", "Car in Peru (coche is Spain). Safe."],
  ],
  "el sendero": [
    ["PE", "la trocha", "lah TROH-chah", "Seguimos la trocha hasta el abra.", "Trail/dirt track in Peru. Safe, mountain-useful."],
  ],
};

// Standard equivalent for regional cards, keyed "COUNTRY:form". Dishes and
// purely local items map to a descriptive standard phrase, not a fake
// one-word equivalent.
/** @type {Record<string, string>} */
export const STANDARD_EQUIVALENTS = {
  "EC:chévere": "muy bueno / genial", "EC:ñaño / ñaña": "hermano / hermana; amigo cercano",
  "EC:pana": "amigo", "EC:chuta": "¡caramba!", "EC:achachay": "¡qué frío!",
  "EC:arrarray": "¡qué caliente!", "EC:guagua": "bebé", "EC:chuchaqui": "la resaca",
  "EC:farra": "la fiesta", "EC:chiro": "sin dinero", "EC:camello": "el trabajo",
  "EC:simón": "sí", "EC:nel": "no", "EC:de ley": "seguro / definitivamente",
  "EC:alhaja": "muy bueno / encantador", "EC:chulla vida": "solo se vive una vez",
  "EC:yapa": "un poco extra gratis", "EC:caserito / caserita": "cliente habitual",
  "EC:¿cuánto vale?": "¿cuánto cuesta?", "EC:ahorita": "ahora",
  "EC:ya mismo": "enseguida", "EC:nomás": "solo / nada más", "EC:todito": "todo",
  "EC:buseta": "autobús pequeño", "EC:chifa": "restaurante chino",
  "EC:encebollado": "sopa de pescado y cebolla (plato local)",
  "EC:llapingacho": "tortitas de papa con queso (plato local)",
  "EC:hornado": "cerdo asado (plato local)", "EC:canelazo": "bebida caliente de canela",
  "EC:el páramo": "la meseta andina alta",
  "CL:po": "pues (énfasis)", "CL:¿cachai?": "¿entiendes?", "CL:bacán": "genial",
  "CL:fome": "aburrido", "CL:una luca": "mil pesos", "CL:una gamba": "cien pesos",
  "CL:la once": "la merienda", "CL:un completo": "perrito caliente",
  "CL:la palta": "el aguacate", "CL:el choclo": "el maíz",
  "CL:pololo / polola": "novio / novia", "CL:el carrete": "la fiesta",
  "CL:la caña": "la resaca", "CL:la micro": "el autobús",
  "CL:el colectivo": "taxi compartido", "CL:el taco": "el atasco / embotellamiento",
  "CL:al tiro": "enseguida", "CL:caleta": "mucho / muchos", "CL:brígido": "intenso",
  "CL:cuático": "extraño / intenso", "CL:penca": "malo", "CL:filete": "excelente",
  "CL:huevón": "amigo (vulgar) / idiota", "CL:la weá": "la cosa (vulgar)",
  "CL:la polera": "la camiseta", "CL:las zapatillas": "las zapatillas de deporte",
  "CL:las termas": "las aguas termales", "CL:el cerro": "la colina / la montaña",
  "CL:el acarreo": "la pedrera / el canchal", "CL:viento blanco": "ventisca / viento de tormenta de nieve",
  "AR:che": "oye", "AR:boludo": "amigo (muy informal) / idiota",
  "AR:pelotudo": "idiota (insulto fuerte)", "AR:quilombo": "el lío / el desorden",
  "AR:el laburo": "el trabajo", "AR:la guita": "el dinero",
  "AR:el colectivo": "el autobús", "AR:el subte": "el metro",
  "AR:un remis": "un taxi privado", "AR:el bondi": "el autobús",
  "AR:la parrilla": "la parrilla / el asador", "AR:el asado": "la barbacoa",
  "AR:un choripán": "sándwich de chorizo", "AR:la milanesa": "filete empanado",
  "AR:el mate": "infusión de yerba mate", "AR:la bombilla": "pajita para mate",
  "AR:las facturas": "los pasteles / dulces", "AR:una medialuna": "un cruasán",
  "AR:¡qué macana!": "¡qué pena / qué problema!", "AR:bárbaro": "¡genial!",
  "AR:joya": "perfecto", "AR:copado": "genial / agradable", "AR:¿posta?": "¿de verdad?",
  "AR:el chamuyo": "palabrería / cuento", "AR:fiaca": "pereza",
  "AR:pibe / piba": "chico / chica", "AR:morfar": "comer",
  "AR:viento zonda": "viento cálido y seco (foehn)", "AR:el filo": "la cresta / arista",
  "AR:la canaleta": "el corredor / canal de nieve",
  "PE:pata": "amigo", "PE:mi causa": "mi amigo cercano",
  "PE:la chamba": "el trabajo", "PE:chambear": "trabajar",
  "PE:el jato": "la casa", "PE:la chela": "la cerveza",
  "PE:chupar": "beber alcohol", "PE:la juerga": "la fiesta",
  "PE:juerguear": "ir de fiesta", "PE:el roche": "la vergüenza",
  "PE:bravazo": "genial", "PE:qué piña": "¡qué mala suerte!",
  "PE:misio": "sin dinero", "PE:al toque": "enseguida",
  "PE:ya pe": "bueno, vamos (énfasis)", "PE:la combi": "autobús pequeño",
  "PE:el mototaxi": "taxi motorizado de tres ruedas",
  "PE:el paradero": "la parada", "PE:la pista": "la carretera / calle",
  "PE:la vereda": "la acera", "PE:la bodega": "la tienda pequeña",
  "PE:el cebiche": "ceviche (pescado crudo en limón)",
  "PE:el anticucho": "brochetas a la parrilla",
  "PE:la chicha morada": "bebida de maíz morado",
  "PE:el abra": "el puerto de montaña", "PE:el nevado": "la montaña con glaciar",
  "PE:la apacheta": "montículo de piedras en un puerto",
  "PE:el chullo": "gorro andino con orejeras", "PE:la chompa": "el suéter",
  "PE:el polo": "la camiseta",
};

/** @type {(es: string) => CardVariant[]} */
export const variantsForStandard = (es) =>
  (VARIANTS_BY_STANDARD[es] || []).map(([country, form, pronunciation, example, note]) =>
    ({ country, form, pronunciation, example, note }));

/** @type {(country: string, form: string) => string|null} */
export const standardEquivalent = (country, form) =>
  STANDARD_EQUIVALENTS[`${country}:${form}`] || null;
