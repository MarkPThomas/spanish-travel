// Seed deck subset ported from ../deck.js + ../regional.js (PWA, 300 cards).
// 100 cards: standard base across 7 categories + EC/CL/AR regional
// cards (12 each), variants preserved. Full deck port is a data copy, not
// a redesign — regenerate from the PWA modules when it grows.
import type { Card } from './types';

export const SEED_DECK: Card[] = [
 {
  "id": "travel-1",
  "es": "hola",
  "en": "hello",
  "pronunciation": "OH-lah",
  "category": "travel",
  "example": "Hola, buenos días.",
  "country": "general",
  "note": "",
  "standard": "hola",
  "variants": []
 },
 {
  "id": "travel-2",
  "es": "buenos días",
  "en": "good morning",
  "pronunciation": "BWEH-nohs DEE-ahs",
  "category": "travel",
  "example": "Buenos días, ¿cómo está?",
  "country": "general",
  "note": "",
  "standard": "buenos días",
  "variants": []
 },
 {
  "id": "travel-3",
  "es": "buenas tardes",
  "en": "good afternoon",
  "pronunciation": "BWEH-nahs TAR-dehs",
  "category": "travel",
  "example": "Buenas tardes, señor.",
  "country": "general",
  "note": "",
  "standard": "buenas tardes",
  "variants": []
 },
 {
  "id": "travel-4",
  "es": "buenas noches",
  "en": "good evening / good night",
  "pronunciation": "BWEH-nahs NOH-chehs",
  "category": "travel",
  "example": "Buenas noches, hasta mañana.",
  "country": "general",
  "note": "",
  "standard": "buenas noches",
  "variants": []
 },
 {
  "id": "travel-5",
  "es": "por favor",
  "en": "please",
  "pronunciation": "por fah-VOR",
  "category": "travel",
  "example": "Agua, por favor.",
  "country": "general",
  "note": "",
  "standard": "por favor",
  "variants": []
 },
 {
  "id": "travel-6",
  "es": "gracias",
  "en": "thank you",
  "pronunciation": "GRAH-see-ahs",
  "category": "travel",
  "example": "Gracias por su ayuda.",
  "country": "general",
  "note": "",
  "standard": "gracias",
  "variants": []
 },
 {
  "id": "travel-7",
  "es": "muchas gracias",
  "en": "thank you very much",
  "pronunciation": "MOO-chahs GRAH-see-ahs",
  "category": "travel",
  "example": "Muchas gracias por todo.",
  "country": "general",
  "note": "",
  "standard": "muchas gracias",
  "variants": []
 },
 {
  "id": "travel-8",
  "es": "disculpe",
  "en": "excuse me (formal)",
  "pronunciation": "dees-KOOL-peh",
  "category": "travel",
  "example": "Disculpe, ¿dónde está el baño?",
  "country": "general",
  "note": "",
  "standard": "disculpe",
  "variants": [
   {
    "country": "AR",
    "form": "perdoná",
    "pronunciation": "pehr-doh-NAH",
    "example": "Perdoná, ¿dónde está el baño?",
    "note": "Vos command (informal) in Argentina. Disculpe stays safe."
   }
  ]
 },
 {
  "id": "mountain-1",
  "es": "la montaña",
  "en": "the mountain",
  "pronunciation": "lah mohn-TAH-nyah",
  "category": "mountain",
  "example": "La montaña está despejada hoy.",
  "country": "general",
  "note": "",
  "standard": "la montaña",
  "variants": []
 },
 {
  "id": "mountain-2",
  "es": "la cumbre",
  "en": "the summit",
  "pronunciation": "lah KOOM-breh",
  "category": "mountain",
  "example": "Llegamos a la cumbre al amanecer.",
  "country": "general",
  "note": "",
  "standard": "la cumbre",
  "variants": []
 },
 {
  "id": "mountain-3",
  "es": "el campamento",
  "en": "the camp",
  "pronunciation": "ehl kahm-pah-MEHN-toh",
  "category": "mountain",
  "example": "El campamento está cerca del río.",
  "country": "general",
  "note": "",
  "standard": "el campamento",
  "variants": []
 },
 {
  "id": "mountain-4",
  "es": "el campamento base",
  "en": "base camp",
  "pronunciation": "ehl kahm-pah-MEHN-toh BAH-seh",
  "category": "mountain",
  "example": "Dormimos en el campamento base.",
  "country": "general",
  "note": "",
  "standard": "el campamento base",
  "variants": []
 },
 {
  "id": "mountain-5",
  "es": "la tienda de campaña",
  "en": "the tent",
  "pronunciation": "lah tee-EHN-dah deh kahm-PAH-nyah",
  "category": "mountain",
  "example": "Armamos la tienda de campaña.",
  "country": "general",
  "note": "",
  "standard": "la tienda de campaña",
  "variants": [
   {
    "country": "CL",
    "form": "la carpa",
    "pronunciation": "lah KAHR-pah",
    "example": "Armamos la carpa aquí.",
    "note": "Everyday tent word in Chile. Safe."
   },
   {
    "country": "AR",
    "form": "la carpa",
    "pronunciation": "lah KAHR-pah",
    "example": "La carpa está en el campamento.",
    "note": "Everyday tent word in Argentina. Safe."
   }
  ]
 },
 {
  "id": "mountain-6",
  "es": "la mochila",
  "en": "the backpack",
  "pronunciation": "lah moh-CHEE-lah",
  "category": "mountain",
  "example": "La mochila pesa mucho.",
  "country": "general",
  "note": "",
  "standard": "la mochila",
  "variants": []
 },
 {
  "id": "mountain-7",
  "es": "las botas",
  "en": "the boots",
  "pronunciation": "lahs BOH-tahs",
  "category": "mountain",
  "example": "Las botas son para alta montaña.",
  "country": "general",
  "note": "",
  "standard": "las botas",
  "variants": []
 },
 {
  "id": "mountain-8",
  "es": "los crampones",
  "en": "the crampons",
  "pronunciation": "lohs krahm-POH-nehs",
  "category": "mountain",
  "example": "Ponte los crampones aquí.",
  "country": "general",
  "note": "",
  "standard": "los crampones",
  "variants": [
   {
    "country": "AR",
    "form": "los grampones",
    "pronunciation": "lohs grahm-POH-nehs",
    "example": "Ponte los grampones aquí.",
    "note": "Crampons in Argentina. Safe, technical."
   }
  ]
 },
 {
  "id": "medical-1",
  "es": "me duele la cabeza",
  "en": "my head hurts",
  "pronunciation": "meh DWEH-leh lah kah-BEH-sah",
  "category": "medical",
  "example": "Me duele la cabeza desde anoche.",
  "country": "general",
  "note": "",
  "standard": "me duele la cabeza",
  "variants": []
 },
 {
  "id": "medical-2",
  "es": "me duele el estómago",
  "en": "my stomach hurts",
  "pronunciation": "meh DWEH-leh ehl ehs-TOH-mah-goh",
  "category": "medical",
  "example": "Me duele el estómago.",
  "country": "general",
  "note": "",
  "standard": "me duele el estómago",
  "variants": []
 },
 {
  "id": "medical-3",
  "es": "me duele la rodilla",
  "en": "my knee hurts",
  "pronunciation": "meh DWEH-leh lah roh-DEE-yah",
  "category": "medical",
  "example": "Me duele la rodilla al bajar.",
  "country": "general",
  "note": "",
  "standard": "me duele la rodilla",
  "variants": []
 },
 {
  "id": "medical-4",
  "es": "me duele el tobillo",
  "en": "my ankle hurts",
  "pronunciation": "meh DWEH-leh ehl toh-BEE-yoh",
  "category": "medical",
  "example": "Me duele el tobillo derecho.",
  "country": "general",
  "note": "",
  "standard": "me duele el tobillo",
  "variants": []
 },
 {
  "id": "medical-5",
  "es": "me duele la espalda",
  "en": "my back hurts",
  "pronunciation": "meh DWEH-leh lah ehs-PAHL-dah",
  "category": "medical",
  "example": "Me duele la espalda por la mochila.",
  "country": "general",
  "note": "",
  "standard": "me duele la espalda",
  "variants": []
 },
 {
  "id": "medical-6",
  "es": "tengo fiebre",
  "en": "I have a fever",
  "pronunciation": "TEHN-goh fee-EH-breh",
  "category": "medical",
  "example": "Tengo fiebre y tos.",
  "country": "general",
  "note": "",
  "standard": "tengo fiebre",
  "variants": []
 },
 {
  "id": "medical-7",
  "es": "tengo tos",
  "en": "I have a cough",
  "pronunciation": "TEHN-goh tohs",
  "category": "medical",
  "example": "Tengo tos desde ayer.",
  "country": "general",
  "note": "",
  "standard": "tengo tos",
  "variants": []
 },
 {
  "id": "medical-8",
  "es": "estoy enfermo",
  "en": "I'm sick",
  "pronunciation": "ehs-TOY ehn-FEHR-moh",
  "category": "medical",
  "example": "Estoy enfermo, necesito descansar.",
  "country": "general",
  "note": "",
  "standard": "estoy enfermo",
  "variants": []
 },
 {
  "id": "altitude-1",
  "es": "la altitud",
  "en": "altitude",
  "pronunciation": "lah ahl-tee-TOOD",
  "category": "altitude",
  "example": "La altitud afecta el sueño.",
  "country": "general",
  "note": "",
  "standard": "la altitud",
  "variants": []
 },
 {
  "id": "altitude-2",
  "es": "la altura",
  "en": "height / elevation",
  "pronunciation": "lah ahl-TOO-rah",
  "category": "altitude",
  "example": "¿A qué altura estamos?",
  "country": "general",
  "note": "",
  "standard": "la altura",
  "variants": []
 },
 {
  "id": "altitude-3",
  "es": "¿a qué altura estamos?",
  "en": "what elevation are we at?",
  "pronunciation": "ah keh ahl-TOO-rah ehs-TAH-mohs",
  "category": "altitude",
  "example": "¿A qué altura estamos ahora?",
  "country": "general",
  "note": "",
  "standard": "¿a qué altura estamos?",
  "variants": []
 },
 {
  "id": "altitude-4",
  "es": "el soroche",
  "en": "altitude sickness (Ecuador/Peru)",
  "pronunciation": "ehl soh-ROH-cheh",
  "category": "altitude",
  "example": "Tengo soroche, necesito bajar.",
  "country": "EC",
  "note": "Ecuador/Peru word. In Argentina/Chile say la puna.",
  "standard": "el mal de altura",
  "variants": [
   {
    "country": "EC",
    "form": "el soroche",
    "pronunciation": "ehl soh-ROH-cheh",
    "example": "Tengo soroche, necesito bajar.",
    "note": "Ecuador/Peru word. In Argentina/Chile say la puna."
   },
   {
    "country": "AR",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Argentina/Chile word for altitude sickness."
   },
   {
    "country": "CL",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Chile/Argentina word for altitude sickness."
   }
  ]
 },
 {
  "id": "altitude-5",
  "es": "la puna",
  "en": "altitude sickness (Argentina/Chile)",
  "pronunciation": "lah POO-nah",
  "category": "altitude",
  "example": "La puna me dio dolor de cabeza.",
  "country": "AR",
  "note": "Argentina/Chile word. In Ecuador say el soroche.",
  "standard": "el mal de altura",
  "variants": [
   {
    "country": "AR",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Argentina/Chile word. In Ecuador say el soroche."
   },
   {
    "country": "CL",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Chile/Argentina word for altitude sickness."
   },
   {
    "country": "EC",
    "form": "el soroche",
    "pronunciation": "ehl soh-ROH-cheh",
    "example": "Tengo soroche, necesito bajar.",
    "note": "Ecuador/Peru word for altitude sickness."
   }
  ]
 },
 {
  "id": "altitude-6",
  "es": "la aclimatación",
  "en": "acclimatization",
  "pronunciation": "lah ah-klee-mah-tah-see-OHN",
  "category": "altitude",
  "example": "La aclimatación lleva varios días.",
  "country": "general",
  "note": "",
  "standard": "la aclimatación",
  "variants": []
 },
 {
  "id": "altitude-7",
  "es": "aclimatarse",
  "en": "to acclimatize",
  "pronunciation": "ah-klee-mah-TAHR-seh",
  "category": "altitude",
  "example": "Necesitamos aclimatarnos poco a poco.",
  "country": "general",
  "note": "",
  "standard": "aclimatarse",
  "variants": []
 },
 {
  "id": "altitude-8",
  "es": "el oxígeno",
  "en": "oxygen",
  "pronunciation": "ehl ohk-SEE-heh-noh",
  "category": "altitude",
  "example": "¿Hay oxígeno en el refugio?",
  "country": "general",
  "note": "",
  "standard": "el oxígeno",
  "variants": []
 },
 {
  "id": "transport-1",
  "es": "el autobús",
  "en": "the bus",
  "pronunciation": "ehl ow-toh-BOOS",
  "category": "transport",
  "example": "El autobús sale a las ocho.",
  "country": "general",
  "note": "",
  "standard": "el autobús",
  "variants": [
   {
    "country": "EC",
    "form": "la buseta",
    "pronunciation": "boo-SEH-tah",
    "example": "La buseta va a Baños.",
    "note": "Small bus/minibus in Ecuador. Everyday, safe."
   },
   {
    "country": "CL",
    "form": "la micro",
    "pronunciation": "lah MEE-kroh",
    "example": "La micro pasa por aquí.",
    "note": "City bus in Chile. Everyday, safe."
   },
   {
    "country": "AR",
    "form": "el colectivo",
    "pronunciation": "ehl koh-lehk-TEE-voh",
    "example": "El colectivo va a Mendoza.",
    "note": "City bus in Argentina — but a shared taxi in Chile."
   },
   {
    "country": "AR",
    "form": "el bondi",
    "pronunciation": "ehl BOHN-dee",
    "example": "El bondi tarda mucho.",
    "note": "Informal bus slang in Argentina. Peers/guides."
   }
  ]
 },
 {
  "id": "transport-2",
  "es": "el taxi",
  "en": "the taxi",
  "pronunciation": "ehl TAHK-see",
  "category": "transport",
  "example": "Necesito un taxi al aeropuerto.",
  "country": "general",
  "note": "",
  "standard": "el taxi",
  "variants": [
   {
    "country": "AR",
    "form": "un remis",
    "pronunciation": "oon reh-MEES",
    "example": "Pedí un remis al aeropuerto.",
    "note": "Private hire car in Argentina. Everyday, safe."
   },
   {
    "country": "CL",
    "form": "el colectivo",
    "pronunciation": "ehl koh-lehk-TEE-voh",
    "example": "El colectivo va al centro.",
    "note": "Shared taxi on a fixed route in Chile — a bus in Argentina."
   }
  ]
 },
 {
  "id": "transport-3",
  "es": "el aeropuerto",
  "en": "the airport",
  "pronunciation": "ehl ah-eh-roh-PWEHR-toh",
  "category": "transport",
  "example": "El aeropuerto está lejos.",
  "country": "general",
  "note": "",
  "standard": "el aeropuerto",
  "variants": []
 },
 {
  "id": "transport-4",
  "es": "el vuelo",
  "en": "the flight",
  "pronunciation": "ehl VWEH-loh",
  "category": "transport",
  "example": "Mi vuelo sale mañana.",
  "country": "general",
  "note": "",
  "standard": "el vuelo",
  "variants": []
 },
 {
  "id": "transport-5",
  "es": "el boleto",
  "en": "the ticket",
  "pronunciation": "ehl boh-LEH-toh",
  "category": "transport",
  "example": "Quiero un boleto a Mendoza.",
  "country": "general",
  "note": "",
  "standard": "el boleto",
  "variants": [
   {
    "country": "EC",
    "form": "el pasaje",
    "pronunciation": "ehl pah-SAH-heh",
    "example": "Un pasaje a Baños, por favor.",
    "note": "Bus/plane ticket in Ecuador. Safe."
   },
   {
    "country": "CL",
    "form": "el pasaje",
    "pronunciation": "ehl pah-SAH-heh",
    "example": "El pasaje cuesta tres lucas.",
    "note": "Ticket in Chile. Safe."
   },
   {
    "country": "AR",
    "form": "el pasaje",
    "pronunciation": "ehl pah-SAH-heh",
    "example": "El pasaje a Mendoza, por favor.",
    "note": "Ticket in Argentina. Safe."
   }
  ]
 },
 {
  "id": "transport-6",
  "es": "la estación",
  "en": "the station",
  "pronunciation": "lah ehs-tah-see-OHN",
  "category": "transport",
  "example": "La estación de buses está allí.",
  "country": "general",
  "note": "",
  "standard": "la estación",
  "variants": []
 },
 {
  "id": "transport-7",
  "es": "la parada",
  "en": "the stop",
  "pronunciation": "lah pah-RAH-dah",
  "category": "transport",
  "example": "¿Dónde está la parada?",
  "country": "general",
  "note": "",
  "standard": "la parada",
  "variants": [
   {
    "country": "CL",
    "form": "el paradero",
    "pronunciation": "ehl pah-rah-DEH-roh",
    "example": "El paradero está en la esquina.",
    "note": "Bus stop in Chile. Safe."
   }
  ]
 },
 {
  "id": "transport-8",
  "es": "¿a qué hora sale?",
  "en": "what time does it leave?",
  "pronunciation": "ah keh OH-rah SAH-leh",
  "category": "transport",
  "example": "¿A qué hora sale el bus?",
  "country": "general",
  "note": "",
  "standard": "¿a qué hora sale?",
  "variants": []
 },
 {
  "id": "lodging-1",
  "es": "el hotel",
  "en": "the hotel",
  "pronunciation": "ehl oh-TEHL",
  "category": "lodging",
  "example": "El hotel está en el centro.",
  "country": "general",
  "note": "",
  "standard": "el hotel",
  "variants": []
 },
 {
  "id": "lodging-2",
  "es": "el hostal",
  "en": "the hostel / guesthouse",
  "pronunciation": "ehl ohs-TAHL",
  "category": "lodging",
  "example": "El hostal es tranquilo.",
  "country": "general",
  "note": "",
  "standard": "el hostal",
  "variants": []
 },
 {
  "id": "lodging-3",
  "es": "la habitación",
  "en": "the room",
  "pronunciation": "lah ah-bee-tah-see-OHN",
  "category": "lodging",
  "example": "La habitación tiene baño.",
  "country": "general",
  "note": "",
  "standard": "la habitación",
  "variants": []
 },
 {
  "id": "lodging-4",
  "es": "una habitación individual",
  "en": "a single room",
  "pronunciation": "OO-nah ah-bee-tah-see-OHN een-dee-vee-DWAHL",
  "category": "lodging",
  "example": "Quiero una habitación individual.",
  "country": "general",
  "note": "",
  "standard": "una habitación individual",
  "variants": []
 },
 {
  "id": "lodging-5",
  "es": "la reserva",
  "en": "the reservation",
  "pronunciation": "lah reh-SEHR-vah",
  "category": "lodging",
  "example": "Tengo una reserva.",
  "country": "general",
  "note": "",
  "standard": "la reserva",
  "variants": []
 },
 {
  "id": "lodging-6",
  "es": "tengo una reserva",
  "en": "I have a reservation",
  "pronunciation": "TEHN-goh OO-nah reh-SEHR-vah",
  "category": "lodging",
  "example": "Tengo una reserva a nombre de Mark.",
  "country": "general",
  "note": "",
  "standard": "tengo una reserva",
  "variants": []
 },
 {
  "id": "lodging-7",
  "es": "¿hay habitaciones disponibles?",
  "en": "are there rooms available?",
  "pronunciation": "ai ah-bee-tah-see-OH-nehs dees-poh-NEE-blehs",
  "category": "lodging",
  "example": "¿Hay habitaciones disponibles esta noche?",
  "country": "general",
  "note": "",
  "standard": "¿hay habitaciones disponibles?",
  "variants": []
 },
 {
  "id": "lodging-8",
  "es": "¿cuánto cuesta por noche?",
  "en": "how much per night?",
  "pronunciation": "KWAHN-toh KWEHS-tah por NOH-cheh",
  "category": "lodging",
  "example": "¿Cuánto cuesta por noche?",
  "country": "general",
  "note": "",
  "standard": "¿cuánto cuesta por noche?",
  "variants": []
 },
 {
  "id": "food-1",
  "es": "el restaurante",
  "en": "the restaurant",
  "pronunciation": "ehl rehs-tow-RAHN-teh",
  "category": "food",
  "example": "El restaurante abre a las siete.",
  "country": "general",
  "note": "",
  "standard": "el restaurante",
  "variants": []
 },
 {
  "id": "food-2",
  "es": "el menú",
  "en": "the menu",
  "pronunciation": "ehl meh-NOO",
  "category": "food",
  "example": "El menú, por favor.",
  "country": "general",
  "note": "",
  "standard": "el menú",
  "variants": [
   {
    "country": "CL",
    "form": "la carta",
    "pronunciation": "lah KAHR-tah",
    "example": "La carta, por favor.",
    "note": "Menu in Chile; 'el menú' is often the set lunch."
   },
   {
    "country": "AR",
    "form": "la carta",
    "pronunciation": "lah KAHR-tah",
    "example": "La carta, por favor.",
    "note": "Menu in Argentina; 'el menú' is often the set lunch."
   }
  ]
 },
 {
  "id": "food-3",
  "es": "quiero pedir…",
  "en": "I'd like to order…",
  "pronunciation": "kee-EH-roh peh-DEER",
  "category": "food",
  "example": "Quiero pedir pollo con arroz.",
  "country": "general",
  "note": "",
  "standard": "quiero pedir…",
  "variants": []
 },
 {
  "id": "food-4",
  "es": "para mí…",
  "en": "for me…",
  "pronunciation": "PAH-rah mee",
  "category": "food",
  "example": "Para mí, una sopa, por favor.",
  "country": "general",
  "note": "",
  "standard": "para mí…",
  "variants": []
 },
 {
  "id": "food-5",
  "es": "sin sal",
  "en": "without salt",
  "pronunciation": "seen sahl",
  "category": "food",
  "example": "Sin sal, por favor.",
  "country": "general",
  "note": "",
  "standard": "sin sal",
  "variants": []
 },
 {
  "id": "food-6",
  "es": "el desayuno",
  "en": "breakfast",
  "pronunciation": "ehl deh-sah-YOO-noh",
  "category": "food",
  "example": "El desayuno es a las seis.",
  "country": "general",
  "note": "",
  "standard": "el desayuno",
  "variants": []
 },
 {
  "id": "food-7",
  "es": "el almuerzo",
  "en": "lunch",
  "pronunciation": "ehl ahl-MWEHR-soh",
  "category": "food",
  "example": "El almuerzo es al mediodía.",
  "country": "general",
  "note": "",
  "standard": "el almuerzo",
  "variants": []
 },
 {
  "id": "food-8",
  "es": "la cena",
  "en": "dinner",
  "pronunciation": "lah SEH-nah",
  "category": "food",
  "example": "La cena es temprano hoy.",
  "country": "general",
  "note": "",
  "standard": "la cena",
  "variants": []
 },
 {
  "id": "travel-9",
  "es": "sí",
  "en": "yes",
  "pronunciation": "SEE",
  "category": "travel",
  "example": "Sí, entiendo.",
  "country": "general",
  "note": "",
  "standard": "sí",
  "variants": [
   {
    "country": "EC",
    "form": "simón",
    "pronunciation": "see-MOHN",
    "example": "—¿Vienes? —Simón.",
    "note": "Very informal 'yep' in Ecuador. Friends only."
   },
   {
    "country": "CL",
    "form": "sí po",
    "pronunciation": "SEE poh",
    "example": "Sí po, vamos.",
    "note": "'Yeah, of course' in Chile. Informal; use sparingly."
   },
   {
    "country": "AR",
    "form": "dale",
    "pronunciation": "DAH-leh",
    "example": "—¿Vamos? —Dale.",
    "note": "'OK / go ahead' in Argentina. Informal, friendly."
   }
  ]
 },
 {
  "id": "travel-21",
  "es": "ahora",
  "en": "now",
  "pronunciation": "ah-OH-rah",
  "category": "travel",
  "example": "Ahora necesito descansar.",
  "country": "general",
  "note": "",
  "standard": "ahora",
  "variants": [
   {
    "country": "EC",
    "form": "ahorita",
    "pronunciation": "ah-oh-REE-tah",
    "example": "Ahorita vengo.",
    "note": "⚠ Elastic: now, soon, or later. Confirm a clock time."
   },
   {
    "country": "CL",
    "form": "al tiro",
    "pronunciation": "ahl TEE-roh",
    "example": "Voy al tiro.",
    "note": "Right away in Chile. Informal but universal."
   }
  ]
 },
 {
  "id": "medical-13",
  "es": "la medicina",
  "en": "the medicine",
  "pronunciation": "lah meh-dee-SEE-nah",
  "category": "medical",
  "example": "Tomo la medicina por la mañana.",
  "country": "general",
  "note": "",
  "standard": "la medicina",
  "variants": [
   {
    "country": "CL",
    "form": "el remedio",
    "pronunciation": "ehl reh-MEH-dee-oh",
    "example": "Necesito un remedio para la tos.",
    "note": "Medicine in Chile. Safe."
   },
   {
    "country": "AR",
    "form": "el remedio",
    "pronunciation": "ehl reh-MEH-dee-oh",
    "example": "El remedio está en la farmacia.",
    "note": "Medicine in Argentina. Safe."
   }
  ]
 },
 {
  "id": "transport-24",
  "es": "todo recto",
  "en": "straight ahead",
  "pronunciation": "TOH-doh REHK-toh",
  "category": "transport",
  "example": "Siga todo recto.",
  "country": "general",
  "note": "",
  "standard": "todo recto",
  "variants": [
   {
    "country": "CL",
    "form": "siga derecho",
    "pronunciation": "SEE-gah deh-REH-choh",
    "example": "Siga derecho dos cuadras.",
    "note": "Keep straight in Chile (usted form). Safe."
   },
   {
    "country": "AR",
    "form": "todo derecho",
    "pronunciation": "TOH-doh deh-REH-choh",
    "example": "Seguí todo derecho.",
    "note": "Keep straight in Argentina. Safe."
   }
  ]
 },
 {
  "id": "transport-28",
  "es": "alquilar un coche",
  "en": "to rent a car",
  "pronunciation": "ahl-kee-LAHR oon KOH-cheh",
  "category": "transport",
  "example": "Quiero alquilar un coche.",
  "country": "general",
  "note": "",
  "standard": "alquilar un coche",
  "variants": [
   {
    "country": "CL",
    "form": "arrendar un auto",
    "pronunciation": "ah-rehn-DAHR oon OW-toh",
    "example": "Quiero arrendar un auto.",
    "note": "Rent a car in Chile (auto, not coche). Safe."
   },
   {
    "country": "AR",
    "form": "alquilar un auto",
    "pronunciation": "ahl-kee-LAHR oon OW-toh",
    "example": "Quiero alquilar un auto.",
    "note": "Rent a car in Argentina. Safe."
   },
   {
    "country": "EC",
    "form": "alquilar un carro",
    "pronunciation": "ahl-kee-LAHR oon KAH-roh",
    "example": "Quiero alquilar un carro.",
    "note": "Rent a car in Ecuador. Safe."
   }
  ]
 },
 {
  "id": "lodging-15",
  "es": "la frazada",
  "en": "the blanket",
  "pronunciation": "lah frah-SAH-dah",
  "category": "lodging",
  "example": "Necesito otra frazada.",
  "country": "general",
  "note": "",
  "standard": "la frazada",
  "variants": [
   {
    "country": "CL",
    "form": "la frazada",
    "pronunciation": "lah frah-SAH-dah",
    "example": "Necesito otra frazada.",
    "note": "Blanket in Chile/Argentina; la manta is the neutral standard."
   },
   {
    "country": "AR",
    "form": "la frazada",
    "pronunciation": "lah frah-SAH-dah",
    "example": "Necesito otra frazada.",
    "note": "Blanket in Argentina/Chile; la manta is the neutral standard."
   }
  ]
 },
 {
  "id": "food-10",
  "es": "agua embotellada",
  "en": "bottled water",
  "pronunciation": "AH-gwah ehm-boh-teh-YAH-dah",
  "category": "food",
  "example": "Quiero agua embotellada.",
  "country": "general",
  "note": "",
  "standard": "agua embotellada",
  "variants": [
   {
    "country": "CL",
    "form": "agua mineral",
    "pronunciation": "AH-gwah mee-neh-RAHL",
    "example": "Agua mineral sin gas, por favor.",
    "note": "Bottled water in Chile; say sin/con gas."
   },
   {
    "country": "AR",
    "form": "agua mineral",
    "pronunciation": "AH-gwah mee-neh-RAHL",
    "example": "Agua mineral sin gas, por favor.",
    "note": "Bottled water in Argentina; say sin/con gas."
   }
  ]
 },
 {
  "id": "food-13",
  "es": "la cerveza",
  "en": "beer",
  "pronunciation": "lah sehr-VEH-sah",
  "category": "food",
  "example": "Una cerveza fría, por favor.",
  "country": "general",
  "note": "",
  "standard": "la cerveza",
  "variants": [
   {
    "country": "CL",
    "form": "una chela",
    "pronunciation": "OO-nah CHEH-lah",
    "example": "Una chela fría, por favor.",
    "note": "Informal beer in Chile. Peers/guides."
   },
   {
    "country": "AR",
    "form": "una birra",
    "pronunciation": "OO-nah BEE-rah",
    "example": "Una birra fría, por favor.",
    "note": "Informal beer in Argentina. Peers/guides."
   }
  ]
 },
 {
  "id": "altitude-4",
  "es": "el soroche",
  "en": "altitude sickness (Ecuador/Peru)",
  "pronunciation": "ehl soh-ROH-cheh",
  "category": "altitude",
  "example": "Tengo soroche, necesito bajar.",
  "country": "EC",
  "note": "Ecuador/Peru word. In Argentina/Chile say la puna.",
  "standard": "el mal de altura",
  "variants": [
   {
    "country": "EC",
    "form": "el soroche",
    "pronunciation": "ehl soh-ROH-cheh",
    "example": "Tengo soroche, necesito bajar.",
    "note": "Ecuador/Peru word. In Argentina/Chile say la puna."
   },
   {
    "country": "AR",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Argentina/Chile word for altitude sickness."
   },
   {
    "country": "CL",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Chile/Argentina word for altitude sickness."
   }
  ]
 },
 {
  "id": "slang-ec-1",
  "es": "chévere",
  "en": "great / cool",
  "pronunciation": "CHEH-veh-reh",
  "category": "slang",
  "example": "¡Qué chévere la vista!",
  "country": "EC",
  "note": "Informal, friendly, all ages in Ecuador. Safe to use.",
  "standard": "muy bueno / genial",
  "variants": []
 },
 {
  "id": "slang-ec-2",
  "es": "ñaño / ñaña",
  "en": "brother / sister; close friend",
  "pronunciation": "NYAH-nyoh",
  "category": "slang",
  "example": "Mi ñaño vive en Quito.",
  "country": "EC",
  "note": "Affectionate (Sierra). For close friends, not strangers.",
  "standard": "hermano / hermana; amigo cercano",
  "variants": []
 },
 {
  "id": "slang-ec-3",
  "es": "pana",
  "en": "friend / buddy",
  "pronunciation": "PAH-nah",
  "category": "slang",
  "example": "Salí con mis panas.",
  "country": "EC",
  "note": "Informal. Friends your age, not officials or elders.",
  "standard": "amigo",
  "variants": []
 },
 {
  "id": "slang-ec-4",
  "es": "chuta",
  "en": "darn! / wow!",
  "pronunciation": "CHOO-tah",
  "category": "slang",
  "example": "¡Chuta, qué frío!",
  "country": "EC",
  "note": "Mild exclamation, safe anywhere.",
  "standard": "¡caramba!",
  "variants": []
 },
 {
  "id": "slang-ec-5",
  "es": "achachay",
  "en": "brr, it's cold!",
  "pronunciation": "ah-chah-CHAI",
  "category": "slang",
  "example": "¡Achachay, hace frío aquí!",
  "country": "EC",
  "note": "Kichwa loan, said when cold hits you. Playful, safe.",
  "standard": "¡qué frío!",
  "variants": []
 },
 {
  "id": "slang-ec-6",
  "es": "arrarray",
  "en": "ow, that's hot!",
  "pronunciation": "ah-rah-RAI",
  "category": "slang",
  "example": "¡Arrarray, el café está caliente!",
  "country": "EC",
  "note": "Kichwa loan, said when something burns. Playful, safe.",
  "standard": "¡qué caliente!",
  "variants": []
 },
 {
  "id": "slang-ec-7",
  "es": "guagua",
  "en": "baby / small child",
  "pronunciation": "GWAH-gwah",
  "category": "slang",
  "example": "La guagua está dormida.",
  "country": "EC",
  "note": "Everyday word in Ecuador (elsewhere often 'bus'). Safe.",
  "standard": "bebé",
  "variants": []
 },
 {
  "id": "slang-ec-8",
  "es": "chuchaqui",
  "en": "hangover",
  "pronunciation": "choo-CHAH-kee",
  "category": "slang",
  "example": "Tengo chuchaqui hoy.",
  "country": "EC",
  "note": "Informal. Fine with friends/guides, skip with officials.",
  "standard": "la resaca",
  "variants": []
 },
 {
  "id": "slang-ec-9",
  "es": "farra",
  "en": "party / night out",
  "pronunciation": "FAH-rah",
  "category": "slang",
  "example": "Hubo farra anoche.",
  "country": "EC",
  "note": "Informal. 'Estar de farra' = out partying.",
  "standard": "la fiesta",
  "variants": []
 },
 {
  "id": "slang-ec-10",
  "es": "chiro",
  "en": "broke / out of money",
  "pronunciation": "CHEE-roh",
  "category": "slang",
  "example": "Estoy chiro hasta fin de mes.",
  "country": "EC",
  "note": "Informal, self-deprecating. Safe about yourself.",
  "standard": "sin dinero",
  "variants": []
 },
 {
  "id": "slang-ec-11",
  "es": "camello",
  "en": "job / work (slang)",
  "pronunciation": "kah-MEH-yoh",
  "category": "slang",
  "example": "Tengo mucho camello hoy.",
  "country": "EC",
  "note": "Informal; literally 'camel'. Friends/peers only.",
  "standard": "el trabajo",
  "variants": []
 },
 {
  "id": "slang-cl-1",
  "es": "po",
  "en": "emphasis particle (sí po = yeah, of course)",
  "pronunciation": "POH",
  "category": "slang",
  "example": "Sí po, vamos.",
  "country": "CL",
  "note": "From 'pues'. Informal, attached to everything. Understand it; use sparingly.",
  "standard": "pues (énfasis)",
  "variants": []
 },
 {
  "id": "slang-cl-2",
  "es": "¿cachai?",
  "en": "you get it? / y'know?",
  "pronunciation": "kah-CHAI",
  "category": "slang",
  "example": "Es lejos, ¿cachai?",
  "country": "CL",
  "note": "Very informal (tú/vos). Recognition first; friends only.",
  "standard": "¿entiendes?",
  "variants": []
 },
 {
  "id": "slang-cl-3",
  "es": "bacán",
  "en": "cool / great",
  "pronunciation": "bah-KAHN",
  "category": "slang",
  "example": "¡Qué bacán el cerro!",
  "country": "CL",
  "note": "Informal, friendly, all ages. Safe with peers/guides.",
  "standard": "genial",
  "variants": []
 },
 {
  "id": "slang-cl-4",
  "es": "fome",
  "en": "boring / lame",
  "pronunciation": "FOH-meh",
  "category": "slang",
  "example": "La película fue fome.",
  "country": "CL",
  "note": "Informal. Safe about things, rude about people.",
  "standard": "aburrido",
  "variants": []
 },
 {
  "id": "slang-cl-5",
  "es": "una luca",
  "en": "1,000 pesos",
  "pronunciation": "OO-nah LOO-kah",
  "category": "slang",
  "example": "Cuesta tres lucas.",
  "country": "CL",
  "note": "Everyday money slang. Safe.",
  "standard": "mil pesos",
  "variants": []
 },
 {
  "id": "slang-cl-6",
  "es": "una gamba",
  "en": "100 pesos",
  "pronunciation": "OO-nah GAHM-bah",
  "category": "slang",
  "example": "Son cinco gambas.",
  "country": "CL",
  "note": "Money slang, older but understood. Safe.",
  "standard": "cien pesos",
  "variants": []
 },
 {
  "id": "slang-cl-7",
  "es": "la once",
  "en": "afternoon tea / light supper (~5–7 pm)",
  "pronunciation": "lah OHN-seh",
  "category": "slang",
  "example": "Tomamos once a las seis.",
  "country": "CL",
  "note": "Not 'eleven' at the table. Safe, essential.",
  "standard": "la merienda",
  "variants": []
 },
 {
  "id": "slang-cl-8",
  "es": "un completo",
  "en": "Chilean hot dog (tomato, mayo, avocado)",
  "pronunciation": "oon kohm-PLEH-toh",
  "category": "slang",
  "example": "Un completo sin tomate, por favor.",
  "country": "CL",
  "note": "Order it 'sin tomate' / 'dinámico' has it all. Safe.",
  "standard": "perrito caliente",
  "variants": []
 },
 {
  "id": "slang-cl-9",
  "es": "la palta",
  "en": "avocado",
  "pronunciation": "lah PAHL-tah",
  "category": "slang",
  "example": "Pan con palta.",
  "country": "CL",
  "note": "Chile/Peru/Argentina word (not aguacate). Safe.",
  "standard": "el aguacate",
  "variants": []
 },
 {
  "id": "slang-cl-10",
  "es": "el choclo",
  "en": "corn (on the cob)",
  "pronunciation": "ehl CHOH-kloh",
  "category": "slang",
  "example": "Choclo con mantequilla.",
  "country": "CL",
  "note": "Andean word. Safe.",
  "standard": "el maíz",
  "variants": []
 },
 {
  "id": "slang-cl-11",
  "es": "pololo / polola",
  "en": "boyfriend / girlfriend",
  "pronunciation": "poh-LOH-loh",
  "category": "slang",
  "example": "Ella es mi polola.",
  "country": "CL",
  "note": "Everyday, not slangy-rude. Safe.",
  "standard": "novio / novia",
  "variants": []
 },
 {
  "id": "slang-cl-12",
  "es": "el carrete",
  "en": "party / night out",
  "pronunciation": "ehl kah-REH-teh",
  "category": "slang",
  "example": "Hubo carrete anoche.",
  "country": "CL",
  "note": "Informal. 'Carretear' = to party.",
  "standard": "la fiesta",
  "variants": []
 },
 {
  "id": "altitude-5",
  "es": "la puna",
  "en": "altitude sickness (Argentina/Chile)",
  "pronunciation": "lah POO-nah",
  "category": "altitude",
  "example": "La puna me dio dolor de cabeza.",
  "country": "AR",
  "note": "Argentina/Chile word. In Ecuador say el soroche.",
  "standard": "el mal de altura",
  "variants": [
   {
    "country": "AR",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Argentina/Chile word. In Ecuador say el soroche."
   },
   {
    "country": "CL",
    "form": "la puna",
    "pronunciation": "lah POO-nah",
    "example": "Tengo puna, necesito bajar.",
    "note": "Chile/Argentina word for altitude sickness."
   },
   {
    "country": "EC",
    "form": "el soroche",
    "pronunciation": "ehl soh-ROH-cheh",
    "example": "Tengo soroche, necesito bajar.",
    "note": "Ecuador/Peru word for altitude sickness."
   }
  ]
 },
 {
  "id": "slang-ar-1",
  "es": "che",
  "en": "hey / dude (attention-getter)",
  "pronunciation": "CHEH",
  "category": "slang",
  "example": "Che, ¿vamos?",
  "country": "AR",
  "note": "Informal, universal in Argentina. Peers/guides; skip with officials.",
  "standard": "oye",
  "variants": []
 },
 {
  "id": "slang-ar-2",
  "es": "boludo",
  "en": "dude (close friends); idiot (strangers)",
  "pronunciation": "boh-LOO-doh",
  "category": "slang",
  "example": "Dale, boludo, vení.",
  "country": "AR",
  "note": "⚠ Register trap: affectionate among close friends, an insult otherwise. Recognition only until invited.",
  "standard": "amigo (muy informal) / idiota",
  "variants": []
 },
 {
  "id": "slang-ar-3",
  "es": "pelotudo",
  "en": "idiot (strong insult)",
  "pronunciation": "peh-loh-TOO-doh",
  "category": "slang",
  "example": "No seas pelotudo.",
  "country": "AR",
  "note": "⚠ Strong insult. Recognition only — never say it.",
  "standard": "idiota (insulto fuerte)",
  "variants": []
 },
 {
  "id": "slang-ar-4",
  "es": "quilombo",
  "en": "mess / chaos",
  "pronunciation": "kee-LOHM-boh",
  "category": "slang",
  "example": "¡Qué quilombo el tránsito!",
  "country": "AR",
  "note": "Informal. Safe about situations, not people.",
  "standard": "el lío / el desorden",
  "variants": []
 },
 {
  "id": "slang-ar-5",
  "es": "el laburo",
  "en": "work / job (slang)",
  "pronunciation": "ehl lah-BOO-roh",
  "category": "slang",
  "example": "Tengo mucho laburo.",
  "country": "AR",
  "note": "Informal, universal. 'Laburar' = to work. Peers/guides.",
  "standard": "el trabajo",
  "variants": []
 },
 {
  "id": "slang-ar-6",
  "es": "la guita",
  "en": "money (slang)",
  "pronunciation": "lah GEE-tah",
  "category": "slang",
  "example": "No tengo guita.",
  "country": "AR",
  "note": "Informal. Peers only; use 'dinero/plata' at counters.",
  "standard": "el dinero",
  "variants": []
 },
 {
  "id": "slang-ar-7",
  "es": "el colectivo",
  "en": "city bus (Argentina)",
  "pronunciation": "ehl koh-lehk-TEE-voh",
  "category": "slang",
  "example": "El colectivo va a Mendoza.",
  "country": "AR",
  "note": "⚠ In Chile colectivo = shared taxi. Same word, different vehicle.",
  "standard": "el autobús",
  "variants": []
 },
 {
  "id": "slang-ar-8",
  "es": "el subte",
  "en": "subway (Buenos Aires)",
  "pronunciation": "ehl SOOB-teh",
  "category": "slang",
  "example": "Tomamos el subte.",
  "country": "AR",
  "note": "Everyday in BA. Safe.",
  "standard": "el metro",
  "variants": []
 },
 {
  "id": "slang-ar-9",
  "es": "un remis",
  "en": "private hire car",
  "pronunciation": "oon reh-MEES",
  "category": "slang",
  "example": "Pedí un remis al aeropuerto.",
  "country": "AR",
  "note": "Everyday transport. Safe.",
  "standard": "un taxi privado",
  "variants": []
 },
 {
  "id": "slang-ar-10",
  "es": "el bondi",
  "en": "bus (slang)",
  "pronunciation": "ehl BOHN-dee",
  "category": "slang",
  "example": "El bondi tarda mucho.",
  "country": "AR",
  "note": "Informal. Peers/guides.",
  "standard": "el autobús",
  "variants": []
 },
 {
  "id": "slang-ar-11",
  "es": "la parrilla",
  "en": "grill / steakhouse",
  "pronunciation": "lah pah-REE-yah",
  "category": "slang",
  "example": "Vamos a una parrilla.",
  "country": "AR",
  "note": "Safe, essential in Mendoza.",
  "standard": "la parrilla / el asador",
  "variants": []
 }
];

export const CATEGORIES = [...new Set(SEED_DECK.map((c) => c.category))];
