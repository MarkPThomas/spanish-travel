// Phrases — short common phrases drilled as mini-dialogues (ARCHITECTURE.md §A).
// Tuple: [category, situationEn, es, en, replyEs, replyEn, difficulty 1-4].
// Ecuador usted forms where relevant. Pure module, no DOM/storage.
export const PHRASE_CATEGORIES = ["travel","refugio","food","guide","shopping","drinks","seafood","animals","cocktails","ceviche","asado"];
const RAW = [
  ["travel", "Ask someone to repeat slowly", "¿Puede repetirlo más despacio, por favor?", "Can you repeat that more slowly, please?", "Claro, con gusto.", "Of course, gladly.", 1],
  ["travel", "Ask where the bus to Quito leaves", "¿De dónde sale el bus a Quito?", "Where does the bus to Quito leave from?", "Sale de la terminal, andén tres.", "It leaves from the terminal, platform three.", 2],
  ["travel", "Ask how long the trip takes", "¿Cuánto dura el viaje?", "How long does the trip take?", "Unas tres horas, si no hay tráfico.", "About three hours, if there's no traffic.", 1],
  ["travel", "Ask if you can pay by card", "¿Puedo pagar con tarjeta?", "Can I pay by card?", "Solo aceptamos efectivo.", "We only accept cash.", 1],
  ["travel", "Ask for the bill", "La cuenta, por favor.", "The bill, please.", "Enseguida se la traigo.", "I'll bring it right away.", 1],
  ["travel", "Say you have a reservation", "Tengo una reserva a nombre de Thomas.", "I have a reservation under Thomas.", "Perfecto, su habitación es la doce.", "Perfect, your room is number twelve.", 2],
  ["travel", "Ask if breakfast is included", "¿El desayuno está incluido?", "Is breakfast included?", "Sí, de siete a diez de la mañana.", "Yes, from seven to ten in the morning.", 1],
  ["travel", "Ask where you can leave your bags", "¿Dónde puedo dejar las maletas?", "Where can I leave my bags?", "Aquí, detrás de la recepción.", "Here, behind the front desk.", 2],
  ["travel", "Ask for a taxi to the airport", "Necesito un taxi al aeropuerto, por favor.", "I need a taxi to the airport, please.", "Llega en diez minutos.", "It arrives in ten minutes.", 1],
  ["travel", "Ask if the water is safe to drink", "¿Esta agua es potable?", "Is this water safe to drink?", "Mejor tome agua embotellada.", "Better drink bottled water.", 2],
  ["travel", "Ask where the bathroom is", "¿Dónde queda el baño?", "Where is the bathroom?", "Al fondo, a la derecha.", "At the back, on the right.", 1],
  ["travel", "Say you are lost", "Estoy perdido, ¿me puede ayudar?", "I'm lost, can you help me?", "Claro, ¿a dónde va?", "Of course, where are you going?", 1],
  ["travel", "Ask if there is wifi", "¿Hay wifi aquí?", "Is there wifi here?", "Sí, la clave está en la pared.", "Yes, the password is on the wall.", 1],
  ["travel", "Ask to leave bags until noon", "¿Puedo dejar las maletas hasta el mediodía?", "Can I leave my bags until noon?", "Sí, sin problema.", "Yes, no problem.", 2],
  ["travel", "Ask what time checkout is", "¿A qué hora es la salida?", "What time is checkout?", "A las once de la mañana.", "At eleven in the morning.", 1],
  ["refugio", "Ask if the refuge has water", "¿Hay agua en el refugio?", "Is there water at the refuge?", "Sí, hay una llave afuera.", "Yes, there's a tap outside.", 1],
  ["refugio", "Ask what time dinner is", "¿A qué hora es la cena?", "What time is dinner?", "A las seis y media.", "At six thirty.", 1],
  ["refugio", "Ask if you can boil water", "¿Puedo hervir agua aquí?", "Can I boil water here?", "Sí, use la cocina del refugio.", "Yes, use the refuge kitchen.", 2],
  ["refugio", "Ask where to sleep", "¿Dónde dormimos esta noche?", "Where do we sleep tonight?", "En el dormitorio de arriba.", "In the upstairs dormitory.", 1],
  ["refugio", "Ask if there are blankets", "¿Hay cobijas en el refugio?", "Are there blankets at the refuge?", "Sí, pero traiga su bolsa de dormir.", "Yes, but bring your sleeping bag.", 2],
  ["refugio", "Ask what time to wake up", "¿A qué hora nos despertamos?", "What time do we wake up?", "A medianoche, para salir a la una.", "At midnight, to leave at one.", 2],
  ["refugio", "Say you feel dizzy", "Me siento mareado.", "I feel dizzy.", "Siéntese y tome agua.", "Sit down and drink water.", 1],
  ["refugio", "Say you have a headache", "Me duele la cabeza.", "My head hurts.", "¿Desde cuándo le duele?", "Since when has it hurt?", 1],
  ["refugio", "Ask if the route is marked", "¿La ruta está marcada?", "Is the route marked?", "Sí, siga las banderitas rojas.", "Yes, follow the little red flags.", 2],
  ["refugio", "Ask how far to the glacier", "¿Cuánto falta para el glaciar?", "How far is it to the glacier?", "Una hora más o menos.", "About an hour.", 2],
  ["refugio", "Ask if crampons are needed here", "¿Necesito crampones aquí?", "Do I need crampons here?", "Todavía no, más arriba sí.", "Not yet, higher up yes.", 2],
  ["refugio", "Ask where to leave wet boots", "¿Dónde dejo las botas mojadas?", "Where do I leave wet boots?", "Junto a la estufa.", "Next to the stove.", 2],
  ["refugio", "Ask if tea is ready", "¿Ya está listo el té?", "Is the tea ready yet?", "En cinco minutos.", "In five minutes.", 1],
  ["refugio", "Say you slept badly", "Dormí muy mal anoche.", "I slept very badly last night.", "Es normal a esta altura.", "That's normal at this altitude.", 2],
  ["refugio", "Ask if you can charge your phone", "¿Puedo cargar mi teléfono?", "Can I charge my phone?", "Sí, hay un enchufe en la cocina.", "Yes, there's an outlet in the kitchen.", 2],
  ["food", "Ask for a table for two", "Una mesa para dos, por favor.", "A table for two, please.", "Por aquí, síganme.", "This way, follow me.", 1],
  ["food", "Ask what they recommend", "¿Qué me recomienda hoy?", "What do you recommend today?", "El ceviche está muy fresco.", "The ceviche is very fresh.", 1],
  ["food", "Say no beans or tomato", "Sin fréjol y sin tomate, por favor.", "No beans and no tomato, please.", "Entendido, sin problema.", "Understood, no problem.", 2],
  ["food", "Ask if it is spicy", "¿Es picante?", "Is it spicy?", "Un poco, pero no mucho.", "A little, but not much.", 1],
  ["food", "Ask for water without gas", "Agua sin gas, por favor.", "Still water, please.", "¿Grande o pequeña?", "Large or small?", 1],
  ["food", "Ask what the soup of the day is", "¿Cuál es la sopa del día?", "What is the soup of the day?", "Sopa de quinua con papas.", "Quinoa soup with potatoes.", 2],
  ["food", "Say you are vegetarian", "Soy vegetariano.", "I'm vegetarian.", "Tenemos opciones sin carne.", "We have meatless options.", 1],
  ["food", "Ask if breakfast is still served", "¿Todavía sirven desayuno?", "Are you still serving breakfast?", "Hasta las diez y media.", "Until ten thirty.", 2],
  ["food", "Ask for coffee with milk", "Un café con leche, por favor.", "A coffee with milk, please.", "¿Con azúcar?", "With sugar?", 1],
  ["food", "Say it was delicious", "Estuvo delicioso, gracias.", "It was delicious, thank you.", "Me alegra que le haya gustado.", "I'm glad you liked it.", 2],
  ["food", "Ask if you can take it to go", "¿Puedo llevarlo para llevar?", "Can I take it to go?", "Claro, se lo empaco.", "Of course, I'll pack it for you.", 2],
  ["food", "Ask what fruit juice there is", "¿Qué jugos naturales tienen?", "What fresh juices do you have?", "De mora, maracuyá y naranjilla.", "Blackberry, passion fruit and naranjilla.", 2],
  ["food", "Ask for the menu", "¿Me puede traer el menú?", "Can you bring me the menu?", "Enseguida.", "Right away.", 1],
  ["food", "Say a little more, please", "Un poco más, por favor.", "A little more, please.", "Claro, con gusto.", "Of course, gladly.", 1],
  ["food", "Ask if bread is included", "¿El pan está incluido?", "Is bread included?", "Sí, viene con la sopa.", "Yes, it comes with the soup.", 1],
  ["guide", "Ask what time you leave tomorrow", "¿A qué hora salimos mañana?", "What time do we leave tomorrow?", "A la una de la mañana.", "At one in the morning.", 1],
  ["guide", "Ask how long to the summit", "¿Cuánto falta para la cumbre?", "How long to the summit?", "Dos horas a este ritmo.", "Two hours at this pace.", 2],
  ["guide", "Ask if the weather will improve", "¿Va a mejorar el clima?", "Will the weather improve?", "Después del amanecer, sí.", "After sunrise, yes.", 2],
  ["guide", "Say you need a rest", "Necesito descansar un momento.", "I need to rest a moment.", "Claro, paramos aquí.", "Of course, we'll stop here.", 1],
  ["guide", "Ask if you should put on crampons", "¿Me pongo los crampones ahora?", "Should I put crampons on now?", "Sí, desde aquí es hielo.", "Yes, from here it's ice.", 2],
  ["guide", "Ask where the crevasses are", "¿Dónde están las grietas?", "Where are the crevasses?", "A la izquierda, siga mi huella.", "On the left, follow my track.", 2],
  ["guide", "Say the pace is good", "El ritmo está perfecto.", "The pace is perfect.", "Bien, seguimos así.", "Good, we'll keep it like this.", 1],
  ["guide", "Ask if you turn back at a set time", "¿A qué hora damos la vuelta?", "What time do we turn back?", "A las ocho, pase lo que pase.", "At eight, no matter what.", 3],
  ["guide", "Ask what to bring tomorrow", "¿Qué debo llevar mañana?", "What should I bring tomorrow?", "Agua, guantes y la linterna.", "Water, gloves and your headlamp.", 2],
  ["guide", "Say your hands are cold", "Tengo las manos frías.", "My hands are cold.", "Mueva los dedos y póngase los guantes gruesos.", "Move your fingers and put on the thick gloves.", 2],
  ["guide", "Ask if the wind is normal", "¿Este viento es normal aquí?", "Is this wind normal here?", "Sí, en la tarde siempre sopla.", "Yes, in the afternoon it always blows.", 2],
  ["guide", "Ask to take a photo here", "¿Podemos parar para una foto?", "Can we stop for a photo?", "Sí, pero rápido, hace frío.", "Yes, but quickly, it's cold.", 1],
  ["guide", "Say you feel strong today", "Hoy me siento fuerte.", "I feel strong today.", "Excelente, aprovechemos el buen clima.", "Excellent, let's take advantage of the good weather.", 2],
  ["guide", "Ask how the other climber is", "¿Cómo está mi compañero?", "How is my partner?", "Bien, viene detrás de nosotros.", "Fine, he's behind us.", 2],
  ["guide", "Thank the guide for the day", "Gracias por guiarnos hoy.", "Thank you for guiding us today.", "Fue un placer, buen trabajo.", "It was a pleasure, good work.", 2],
  ["shopping", "Ask how much it costs", "¿Cuánto cuesta esto?", "How much does this cost?", "Cinco dólares.", "Five dollars.", 1],
  ["shopping", "Ask for a discount for cash", "¿Me hace un descuento si pago en efectivo?", "Can you give me a discount if I pay cash?", "Sí, le dejo en cuatro.", "Yes, I'll let it go for four.", 2],
  ["shopping", "Say you are just looking", "Solo estoy mirando, gracias.", "I'm just looking, thanks.", "Claro, avíseme si necesita algo.", "Of course, let me know if you need anything.", 1],
  ["shopping", "Ask if you can try it on", "¿Puedo probármelo?", "Can I try it on?", "Sí, el probador está al fondo.", "Yes, the fitting room is at the back.", 2],
  ["shopping", "Ask for change", "¿Tiene cambio de veinte?", "Do you have change for twenty?", "Sí, aquí tiene.", "Yes, here you are.", 1],
  ["drinks", "Order a cold beer", "Una cerveza bien fría, por favor.", "A nice cold beer, please.", "Enseguida se la traigo.", "I'll bring it right away.", 1],
  ["drinks", "Ask what juices there are", "¿Qué jugos naturales tienen?", "What fresh juices do you have?", "De mora y maracuyá.", "Blackberry and passion fruit.", 1],
  ["drinks", "Ask for hot tea", "Un té caliente, por favor.", "A hot tea, please.", "¿De coca o de manzanilla?", "Coca or chamomile?", 1],
  ["drinks", "Toast to the summit", "¡Salud, por la cumbre!", "Cheers, to the summit!", "¡Salud!", "Cheers!", 1],
  ["drinks", "Ask for another coffee", "¿Me sirve otro café, por favor?", "Can you pour me another coffee, please?", "Claro, con gusto.", "Of course, gladly.", 2],
  ["seafood", "Ask if the fish is fresh", "¿El pescado es fresco de hoy?", "Is the fish fresh today?", "Sí, llegó esta mañana.", "Yes, it arrived this morning.", 2],
  ["seafood", "Order shrimp ceviche", "Un ceviche de camarón, por favor.", "A shrimp ceviche, please.", "¿Picante o sin picante?", "Spicy or not spicy?", 1],
  ["seafood", "Ask how the trout is prepared", "¿Cómo preparan la trucha?", "How do you prepare the trout?", "A la plancha, con papas.", "Grilled, with potatoes.", 2],
  ["seafood", "Say no shellfish for you", "Sin mariscos para mí, por favor.", "No shellfish for me, please.", "Entendido.", "Understood.", 2],
  ["seafood", "Ask what seafood they recommend", "¿Qué marisco me recomienda?", "What seafood do you recommend?", "Los camarones están excelentes.", "The shrimp are excellent.", 2],
  ["animals", "Ask what that bird is", "¿Qué pájaro es ese?", "What bird is that?", "Es un cóndor andino.", "It's an Andean condor.", 2],
  ["animals", "Say the dog follows you", "El perro nos sigue.", "The dog is following us.", "Es de la comunidad, no se preocupe.", "It belongs to the community, don't worry.", 2],
  ["animals", "Ask if there are llamas nearby", "¿Hay llamas cerca de aquí?", "Are there llamas near here?", "Sí, pastan en el páramo.", "Yes, they graze on the páramo.", 2],
  ["animals", "Ask if the horse is gentle", "¿El caballo es manso?", "Is the horse gentle?", "Sí, es muy tranquilo.", "Yes, it's very calm.", 2],
  ["animals", "Say you saw a fox", "Vi un zorro en el camino.", "I saw a fox on the trail.", "¡Qué suerte!", "How lucky!", 1],
  ["cocktails", "Ask what cocktails they have", "¿Qué cócteles tienen?", "What cocktails do you have?", "Pisco sour y mojito.", "Pisco sour and mojito.", 1],
  ["cocktails", "Order a pisco sour", "Un pisco sour, por favor.", "A pisco sour, please.", "¿Con clara de huevo?", "With egg white?", 1],
  ["cocktails", "Ask for it less strong", "¿Me lo hace menos fuerte, por favor?", "Can you make it less strong, please?", "Claro, con más hielo.", "Sure, with more ice.", 2],
  ["cocktails", "Ask for something alcohol-free", "¿Tienen algo sin alcohol?", "Do you have anything alcohol-free?", "Sí, un mojito sin alcohol.", "Yes, an alcohol-free mojito.", 2],
  ["cocktails", "Ask what the local drink is", "¿Cuál es el trago típico de aquí?", "What is the typical drink here?", "La piscola, en Chile.", "The piscola, in Chile.", 2],
  ["ceviche", "Ask what the ceviche contains", "¿Qué lleva el ceviche?", "What does the ceviche contain?", "Pescado, limón, cebolla y ají.", "Fish, lime, onion and chili.", 2],
  ["ceviche", "Ask if it is made to order", "¿El ceviche es al instante?", "Is the ceviche made to order?", "Sí, se prepara al momento.", "Yes, it's prepared on the spot.", 2],
  ["ceviche", "Order mixed ceviche to share", "Un ceviche mixto para compartir.", "A mixed ceviche to share.", "¿Bien picante o suave?", "Very spicy or mild?", 2],
  ["ceviche", "Ask for extra toasted corn", "¿Me trae más cancha, por favor?", "Can you bring me more toasted corn, please?", "Enseguida.", "Right away.", 2],
  ["ceviche", "Say the marinade is great", "La leche de tigre está buenísima.", "The marinade is excellent.", "Es el secreto de la casa.", "It's the house secret.", 3],
  ["asado", "Ask what cuts there are", "¿Qué cortes tienen hoy?", "What cuts do you have today?", "Vacío, entraña y tira de asado.", "Flank, skirt steak and short ribs.", 2],
  ["asado", "Order steak medium", "El bife a punto, por favor.", "The steak medium, please.", "Perfecto, jugoso por dentro.", "Perfect, juicy inside.", 2],
  ["asado", "Ask for chimichurri", "¿Me trae chimichurri, por favor?", "Can you bring me chimichurri, please?", "Claro, aquí tiene.", "Sure, here you are.", 1],
  ["asado", "Ask if it is charcoal grilled", "¿Es a la parrilla con carbón?", "Is it grilled over charcoal?", "Sí, todo a las brasas.", "Yes, everything over embers.", 2],
  ["asado", "Compliment the grill cook", "Felicitaciones al parrillero.", "Compliments to the grill cook.", "¡Gracias! ¿Un poco más?", "Thanks! A little more?", 2],
];

// Orthogonal category tags (ARCHITECTURE.md §4): phrase categories map
// onto deck themes so a category session mixes vocab+phrases+closed.
export const PHRASE_CATEGORY_TAGS={travel:["travel"],refugio:["lodging","mountaineering"],
  food:["food"],guide:["mountaineering","travel"],shopping:["shopping"],drinks:["drinks","food"],seafood:["seafood","food"],animals:["animals","fauna"],cocktails:["cocktails","drinks"],ceviche:["ceviche","seafood","food"],asado:["asado","food"]};
export const PHRASES = RAW.map(([category,situation,es,en,replyEs,replyEn,difficulty],i)=>({
  id:`phrase-${category}-${i+1}`, category, categories:PHRASE_CATEGORY_TAGS[category],
  type:"phrase", situation, es, en, replyEs, replyEn, difficulty }));
export const phrasesFor = (cat) => cat ? PHRASES.filter(p=>p.category===cat) : PHRASES;
// Aided choose-5: meaning options, answer + 4 same-category-first distractors.
export function phraseChoices(phrase, rng=Math.random){
  const pool=[...PHRASES.filter(p=>p.id!==phrase.id&&p.category===phrase.category),
    ...PHRASES.filter(p=>p.id!==phrase.id&&p.category!==phrase.category)];
  const picks=[]; const seen=new Set([phrase.en]);
  while(picks.length<4&&pool.length){const j=Math.floor(rng()*pool.length);
    const c=pool.splice(j,1)[0]; if(!seen.has(c.en)){seen.add(c.en);picks.push(c.en);}}
  const opts=[phrase.en,...picks];
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  return opts;}
export const phraseTargets=(p)=>[p.es];
// Tense tags: short/common phrases are a somewhat-closed list, but each
// naturally contains verb forms — tag the tense grouping so tense-focused
// practice can pull phrases too (longer speech = open-ended, same tags).
export function tenseOfPhrase(es){
  const s=" "+es.toLowerCase()+" ";
  if(/\b(voy|vas|va|vamos|van) a [a-záéíóúñ]+(ar|er|ir)\b/.test(s)) return "future";
  if(/\b(podría|gustaría|quisiera|debería)\b/.test(s)) return "conditional";
  if(/(dormí|estuvo|fue|ayer)/.test(s)) return "past";
  if(/^(síganme|siéntese|tome|mueva|póngase|siga|use|traiga)\b/.test(es.toLowerCase())) return "imperative";
  return "present";
}
for(const p of PHRASES){ p.tense=tenseOfPhrase(p.es); p.tenses=[...new Set([p.tense,tenseOfPhrase(p.replyEs)])]; }
export const phrasesByTense=(t)=>PHRASES.filter(p=>p.tenses.includes(t));
