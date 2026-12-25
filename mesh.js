// Dictionary mesh: word families / etymology / derivation graph.
// Nodes: deck cards (headword) + curated family members not yet in deck.
// Edges: curated derivation (verb->noun/adj/agent, noun->adj/verb...),
// plus morphological derivation detected over deck headwords.
// Walk up (derived from) / down (derives) / sideways (siblings).
export const FAMILIES=[
 // [root, etymology, [[es,en,pos,derivedFromEs,relation],...]]
 ["moj-","Latin mollis 'soft' → molliare 'soften (with liquid)'",[["mojar","to wet / soak","verb",null,"root verb"],["mojado","wet","adjective","mojar","past participle → adjective"],["la humedad","humidity / dampness","noun",null,"Latin umidus"],["húmedo","humid / damp","adjective","la humedad","noun → adjective (-o)"],["humedecer","to moisten","verb","húmedo","adjective → verb (-ecer)"],["secar","to dry","verb",null,"Latin siccare"],["seco","dry","adjective","secar","verb → adjective"],["la sequía","drought","noun","seco","adjective → noun (-ía)"]]],
 ["trabaj-","Latin tripalium (torture frame) → trabajar",[["trabajar","to work","verb",null,"root verb"],["el trabajo","work / job","noun","trabajar","verb → noun"],["trabajador","hardworking / worker","adjective/noun","trabajar","verb → agent (-dor)"],["trabajoso","laborious","adjective","el trabajo","noun → adjective (-oso)"]]],
 ["viaj-","Latin via 'road' → viaticum 'provisions for a journey'",[["viajar","to travel","verb",null,"root verb"],["el viaje","trip / journey","noun","viajar","verb → noun"],["viajero","traveler","noun","viajar","verb → agent (-ero)"],["la vía","way / track / road","noun",null,"Latin via"]]],
 ["com-","Latin comedere 'eat up'",[["comer","to eat","verb",null,"root verb"],["la comida","food / meal","noun","comer","past participle → noun"],["comestible","edible","adjective","comer","verb → adjective (-ible)"],["el comedor","dining room","noun","comer","verb → place (-dor)"]]],
 ["cocin-","Latin coquina 'kitchen'",[["la cocina","kitchen / cuisine","noun",null,"root noun"],["cocinar","to cook","verb","la cocina","noun → verb (-ar)"],["cocinero","cook / chef","noun","la cocina","noun → agent (-ero)"],["cocinado","cooked","adjective","cocinar","participle → adjective"]]],
 ["sub-/baj-","Latin subire 'go up' / bassus 'low'",[["subir","to go up / climb","verb",null,"root verb"],["la subida","ascent / climb up","noun","subir","participle → noun"],["bajar","to go down / descend","verb",null,"root verb"],["la bajada","descent","noun","bajar","participle → noun"],["bajo","low / short","adjective","bajar","verb → adjective"],["abajo","below / downstairs","adverb","bajo","a- + bajo"]]],
 ["nev-/lluv-","Latin nix/nivis 'snow', pluvia 'rain'",[["la nieve","snow","noun",null,"root noun"],["nevar","to snow","verb","la nieve","noun → verb"],["nevado","snow-covered","adjective","nevar","participle → adjective"],["la nevada","snowfall","noun","nevar","participle → noun"],["la lluvia","rain","noun",null,"root noun"],["llover","to rain","verb","la lluvia","noun → verb (stem-change o→ue)"],["lluvioso","rainy","adjective","la lluvia","noun → adjective (-oso)"]]],
 ["vient-","Latin ventus 'wind'",[["el viento","wind","noun",null,"root noun"],["ventoso","windy","adjective","el viento","noun → adjective (-oso)"],["ventilar","to ventilate","verb","el viento","noun → verb"],["la ventana","window","noun","el viento","wind-opening → noun"]]],
 ["mont-","Latin mons/montis 'mountain'",[["la montaña","mountain","noun",null,"root noun"],["montañoso","mountainous","adjective","la montaña","noun → adjective (-oso)"],["el montañero","mountaineer","noun","la montaña","noun → agent (-ero)"],["montar","to mount / ride / set up","verb",null,"Latin montare"],["el monte","hill / wild land","noun",null,"Latin mons"]]],
 ["cans-","Latin campsare 'turn, bend' → tire",[["cansar","to tire","verb",null,"root verb"],["cansado","tired","adjective","cansar","participle → adjective"],["el cansancio","tiredness / fatigue","noun","cansar","verb → noun (-ancio)"],["descansar","to rest","verb","cansar","des- (undo) + cansar"],["el descanso","rest / break","noun","descansar","verb → noun"]]],
 ["ayud-","Latin adiutare 'help'",[["ayudar","to help","verb",null,"root verb"],["la ayuda","help / aid","noun","ayudar","verb → noun"],["ayudante","assistant / helper","noun","ayudar","present participle → noun"]]],
 ["lleg-/sal-","Latin plicare 'fold (sail)' / salire 'leap out'",[["llegar","to arrive","verb",null,"root verb"],["la llegada","arrival","noun","llegar","participle → noun"],["salir","to leave / go out","verb",null,"root verb"],["la salida","exit / departure","noun","salir","participle → noun"]]],
 ["compr-/vend-","Latin comparare 'procure' / vendere 'sell'",[["comprar","to buy","verb",null,"root verb"],["la compra","purchase / shopping","noun","comprar","verb → noun"],["comprador","buyer","noun","comprar","agent (-dor)"],["vender","to sell","verb",null,"root verb"],["la venta","sale","noun","vender","verb → noun"],["vendedor","seller / vendor","noun","vender","agent (-dor)"]]],
 ["pag-","Latin pacare 'pacify' → pay (settle)",[["pagar","to pay","verb",null,"root verb"],["el pago","payment","noun","pagar","verb → noun"],["pagado","paid","adjective","pagar","participle → adjective"]]],
 ["dorm-/sueñ-","Latin dormire / somnus 'sleep, dream'",[["dormir","to sleep","verb",null,"root verb"],["dormido","asleep","adjective","dormir","participle → adjective"],["el dormitorio","bedroom / dormitory","noun","dormir","verb → place (-torio)"],["el sueño","sleep / dream","noun",null,"Latin somnus"],["soñar","to dream","verb","el sueño","noun → verb"],["soñoliento","sleepy","adjective","el sueño","noun → adjective"]]],
 ["frí-/cal-","Latin frigidus 'cold' / calidus 'warm'",[["frío","cold","adjective/noun",null,"root"],["enfriar","to cool / chill","verb","frío","en- + frío + -ar"],["caliente","hot / warm","adjective",null,"Latin calens"],["calentar","to heat / warm up","verb","caliente","adjective → verb"],["el calor","heat / warmth","noun",null,"Latin calor"],["caluroso","hot (weather)","adjective","el calor","noun → adjective (-oso)"]]],
 ["alt-/baj-","Latin altus 'high'",[["alto","tall / high","adjective",null,"root adjective"],["la altura","height / altitude","noun","alto","adjective → noun (-ura)"],["altitud","altitude","noun","alto","adjective → noun (-itud)"]]],
 ["hiel-/glaci-","Latin gelu 'frost' / glacies 'ice'",[["el hielo","ice","noun",null,"root noun"],["helar","to freeze","verb","el hielo","noun → verb"],["helado","frozen / ice cream","adjective/noun","helar","participle → adjective/noun"],["la helada","frost","noun","helar","participle → noun"],["el glaciar","glacier","noun",null,"Latin glacies"],["glacial","glacial / icy","adjective","el glaciar","noun → adjective (-al)"]]],
 ["cuerd-/at-","Latin chorda 'string'",[["la cuerda","rope / cord","noun",null,"root noun"],["encordarse","to rope up / tie in","verb","la cuerda","en- + cuerda + -arse"],["atar","to tie","verb",null,"Latin aptare"],["desatar","to untie","verb","atar","des- (undo) + atar"],["el nudo","knot","noun",null,"Latin nodus"],["anudar","to knot / tie","verb","el nudo","a- + nudo + -ar"]]],
 ["escal-","Latin scala 'ladder'",[["la escala","ladder / scale / stopover","noun",null,"root noun"],["escalar","to climb","verb","la escala","noun → verb"],["escalador","climber","noun","escalar","agent (-dor)"],["la escalada","climbing / climb","noun","escalar","participle → noun"],["escalable","climbable","adjective","escalar","verb → adjective (-ble)"]]],
 ["camin-","Latin camminus 'path' (Celtic)",[["el camino","path / road / way","noun",null,"root noun"],["caminar","to walk","verb","el camino","noun → verb"],["caminante","walker / hiker","noun","caminar","present participle → noun"],["la caminata","hike / long walk","noun","caminar","verb → noun (-ata)"]]],
 ["respir-","Latin respirare 'breathe back'",[["respirar","to breathe","verb",null,"root verb"],["la respiración","breathing / breath","noun","respirar","verb → noun (-ción)"],["respiratorio","respiratory","adjective","respirar","verb → adjective (-torio)"]]],
 ["dol-","Latin dolere 'suffer pain'",[["doler","to hurt / ache","verb",null,"root verb"],["el dolor","pain","noun","doler","verb → noun"],["doloroso","painful","adjective","el dolor","noun → adjective (-oso)"],["dolido","hurt / sore","adjective","doler","participle → adjective"]]],
 ["mar-","Latin mare 'sea'",[["el mar","sea","noun",null,"root noun"],["marino","marine / sailor","adjective/noun","el mar","noun → adjective (-ino)"],["la marea","tide","noun","el mar","noun → noun"],["marítimo","maritime","adjective","el mar","noun → adjective (-ítimo)"]]],
 ["pesc-","Latin piscis 'fish'",[["el pescado","fish (food)","noun",null,"participle of pescar"],["pescar","to fish","verb","el pescado","noun → verb"],["el pescador","fisherman","noun","pescar","agent (-dor)"],["la pesca","fishing / catch","noun","pescar","verb → noun"],["el pez","fish (alive)","noun",null,"Latin piscis"]]],
 ["beb-","Latin bibere 'drink'",[["beber","to drink","verb",null,"root verb"],["la bebida","drink / beverage","noun","beber","participle → noun"],["bebible","drinkable","adjective","beber","verb → adjective (-ible)"]]],
 ["firm-/contrat-","Latin firmare 'make firm'",[["firmar","to sign","verb",null,"root verb"],["la firma","signature","noun","firmar","verb → noun"],["el contrato","contract","noun",null,"Latin contractus"],["contratar","to hire / contract","verb","el contrato","noun → verb"]]],
 ["reun-","Latin re- + unire 'join together'",[["reunir","to gather / bring together","verb",null,"root verb"],["la reunión","meeting / reunion","noun","reunir","verb → noun (-ión)"],["reunido","gathered","adjective","reunir","participle → adjective"]]],
 ["segur-","Latin securus 'free from care'",[["seguro","safe / sure / insurance","adjective/noun",null,"root"],["la seguridad","safety / security","noun","seguro","adjective → noun (-dad)"],["asegurar","to secure / insure / assure","verb","seguro","a- + seguro + -ar"]]],
 ["pelig-","Latin periculum 'danger, trial'",[["el peligro","danger","noun",null,"root noun"],["peligroso","dangerous","adjective","el peligro","noun → adjective (-oso)"],["peligrar","to be in danger","verb","el peligro","noun → verb"]]],
 ["rápid-/lent-","Latin rapidus 'seizing, swift' / lentus 'slow'",[["rápido","fast / quick","adjective",null,"root"],["rápidamente","quickly","adverb","rápido","adjective → adverb (-mente)"],["la rapidez","speed / rapidity","noun","rápido","adjective → noun (-ez)"],["lento","slow","adjective",null,"root"],["lentamente","slowly","adverb","lento","adjective → adverb (-mente)"],["la lentitud","slowness","noun","lento","adjective → noun (-itud)"]]],
 ["feliz-/trist-","Latin felix 'lucky, happy' / tristis 'sad'",[["feliz","happy","adjective",null,"root"],["la felicidad","happiness","noun","feliz","adjective → noun (-dad)"],["felicitar","to congratulate","verb","feliz","adjective → verb"],["triste","sad","adjective",null,"root"],["la tristeza","sadness","noun","triste","adjective → noun (-eza)"],["entristecer","to sadden","verb","triste","en- + triste + -ecer"]]],
 ["fuert-/débil-","Latin fortis 'strong' / debilis 'weak'",[["fuerte","strong","adjective",null,"root"],["la fuerza","strength / force","noun","fuerte","adjective → noun"],["fortalecer","to strengthen","verb","fuerte","adjective → verb (-ecer)"],["débil","weak","adjective",null,"root"],["la debilidad","weakness","noun","débil","adjective → noun (-dad)"],["debilitar","to weaken","verb","débil","adjective → verb"]]],
 ["carg-","Latin carricare 'load a cart'",[["cargar","to load / carry / charge","verb",null,"root verb"],["la carga","load / cargo / charge","noun","cargar","verb → noun"],["cargado","loaded","adjective","cargar","participle → adjective"],["descargar","to unload / download","verb","cargar","des- + cargar"]]],
 ["mir-/vist-","Latin mirare 'wonder at' / videre 'see'",[["mirar","to look / watch","verb",null,"root verb"],["la mirada","look / glance","noun","mirar","participle → noun"],["ver","to see","verb",null,"Latin videre"],["la vista","view / sight","noun","ver","participle → noun"],["visible","visible","adjective","ver","verb → adjective (-ible)"]]],
 ["habl-/leng-","Latin fabulari 'talk' / lingua 'tongue, language'",[["hablar","to speak","verb",null,"root verb"],["hablante","speaker","noun","hablar","present participle → noun"],["la lengua","tongue / language","noun",null,"root noun"],["el lenguaje","language","noun","la lengua","noun → noun (-aje)"]]],
 ["escuch-/oí-","Latin auscultare 'listen' / audire 'hear'",[["escuchar","to listen","verb",null,"root verb"],["oír","to hear","verb",null,"root verb"],["el oído","ear (inner) / hearing","noun","oír","participle → noun"],["audible","audible","adjective","oír","verb → adjective (-ible)"]]],
 ["escrib-/le-","Latin scribere 'write' / legere 'read, gather'",[["escribir","to write","verb",null,"root verb"],["escrito","written","adjective","escribir","irregular participle"],["el escritor","writer","noun","escribir","agent (-tor)"],["la escritura","writing","noun","escribir","verb → noun (-ura)"],["leer","to read","verb",null,"root verb"],["la lectura","reading","noun","leer","verb → noun (-ura)"],["legible","legible / readable","adjective","leer","verb → adjective (-ible)"]]],
 ["abr-/cerr-","Latin aperire 'open' / serare 'bolt'",[["abrir","to open","verb",null,"root verb"],["abierto","open","adjective","abrir","irregular participle"],["la abertura","opening","noun","abrir","verb → noun (-ura)"],["cerrar","to close","verb",null,"root verb"],["cerrado","closed","adjective","cerrar","participle → adjective"],["el cierre","closure / zipper","noun","cerrar","verb → noun"]]],
 ["gan-/perd-","Germanic *ganan 'gain' / Latin perdere 'lose'",[["ganar","to win / earn","verb",null,"root verb"],["la ganancia","gain / profit","noun","ganar","verb → noun (-ancia)"],["ganador","winner","noun","ganar","agent (-dor)"],["perder","to lose","verb",null,"root verb"],["perdido","lost","adjective","perder","participle → adjective"],["la pérdida","loss","noun","perder","verb → noun (-ida)"]]],
 ["busc-/encontr-","Latin *boscare 'seek in woods' / incontrare 'meet'",[["buscar","to look for","verb",null,"root verb"],["la búsqueda","search","noun","buscar","verb → noun"],["encontrar","to find / meet","verb",null,"root verb"],["el encuentro","meeting / encounter","noun","encontrar","verb → noun"]]],
 ["esper-","Latin sperare 'hope'",[["esperar","to wait / hope / expect","verb",null,"root verb"],["la espera","wait / waiting","noun","esperar","verb → noun"],["la esperanza","hope","noun","esperar","verb → noun (-anza)"],["inesperado","unexpected","adjective","esperar","in- + participle"]]],
 ["pens-/cre-","Latin pensare 'weigh, think' / credere 'believe'",[["pensar","to think","verb",null,"root verb"],["el pensamiento","thought","noun","pensar","verb → noun (-miento)"],["creer","to believe","verb",null,"root verb"],["creíble","believable","adjective","creer","verb → adjective (-íble)"],["increíble","incredible","adjective","creíble","in- + creíble"]]],
 ["viv-/muert-","Latin vivere 'live' / mors 'death'",[["vivir","to live","verb",null,"root verb"],["vivo","alive","adjective","vivir","verb → adjective"],["la vida","life","noun",null,"Latin vita"],["morir","to die","verb",null,"Latin mori"],["muerto","dead","adjective","morir","irregular participle"],["la muerte","death","noun","morir","verb → noun"]]],
 ["noche-/día-","Latin nox 'night' / dies 'day'",[["la noche","night","noun",null,"root noun"],["nocturno","nocturnal / night","adjective","la noche","noun → adjective"],["anoche","last night","adverb","la noche","a- + noche"],["el día","day","noun",null,"root noun"],["diario","daily / diary, newspaper","adjective/noun","el día","noun → adjective (-ario)"],["diariamente","daily","adverb","diario","adjective → adverb (-mente)"]]],
 ["agu-","Latin aqua 'water'",[["el agua","water","noun",null,"root noun (feminine, el for sound)"],["acuático","aquatic","adjective","el agua","noun → adjective"],["aguado","watery","adjective","el agua","noun → adjective (-ado)"],["el aguacero","downpour","noun","el agua","noun → noun"]]],
 ["sol-/lun-","Latin sol 'sun' / luna 'moon'",[["el sol","sun","noun",null,"root noun"],["soleado","sunny","adjective","el sol","noun → adjective (-eado)"],["solar","solar","adjective","el sol","noun → adjective (-ar)"],["la luna","moon","noun",null,"root noun"],["lunar","lunar / mole","adjective/noun","la luna","noun → adjective (-ar)"]]],
 ["terr-","Latin terra 'earth, land'",[["la tierra","earth / land / ground","noun",null,"root noun"],["terrestre","terrestrial / land","adjective","la tierra","noun → adjective"],["el terreno","terrain / ground / lot","noun","la tierra","noun → noun (-eno)"],["enterrar","to bury","verb","la tierra","en- + tierra + -ar"]]],
 ["piedr-/roc-","Latin petra 'rock' (Greek)",[["la piedra","stone / rock","noun",null,"root noun"],["pedregoso","stony / rocky","adjective","la piedra","noun → adjective (-goso)"],["la roca","rock / boulder","noun",null,"root noun"],["rocoso","rocky","adjective","la roca","noun → adjective (-oso)"]]],
 ["cas-","Latin casa 'hut'",[["la casa","house / home","noun",null,"root noun"],["casero","homemade / landlord","adjective/noun","la casa","noun → adjective (-ero)"],["casarse","to get married","verb","la casa","noun → verb (set up house)"]]],
 ["famili-/amig-","Latin familia / amicus 'friend'",[["la familia","family","noun",null,"root noun"],["familiar","familiar / family member","adjective/noun","la familia","noun → adjective (-ar)"],["el amigo","friend (m)","noun",null,"Latin amicus"],["la amistad","friendship","noun","el amigo","noun → noun (-tad)"],["amistoso","friendly","adjective","el amigo","noun → adjective (-oso)"],["amar","to love","verb",null,"Latin amare"],["el amor","love","noun","amar","verb → noun"],["amoroso","loving / affectionate","adjective","el amor","noun → adjective (-oso)"]]],
];
export const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^(el|la|los|las|un|una|unos|unas)\s+/,"").replace(/[¿?¡!.,…]/g,"").trim();
export const headword=es=>es.replace(/^(el|la|los|las|un|una)\s+/i,"").trim();
export function guessPos(card){
 const h=norm(card.es);
 if(/(ar|er|ir|arse|erse|irse)$/.test(h)&&/^(to )/.test(card.en))return"verb";
 if(/mente$/.test(h))return"adverb";
 if(/^(el|la|los|las|un|una)\s/i.test(card.es))return"noun";
 if(/(oso|osa|ado|ada|ido|ida|ible|able|ante|iente)$/.test(h))return"adjective";
 return"word";
}
// Morphological derivation rules over deck: [suffix, baseTransforms, relation]
const RULES=[
 [/mente$/ ,w=>[w.replace(/mente$/,""),w.replace(/mente$/,"o")],"adjective → adverb (-mente)"],
 [/(ción|sión)$/,w=>[w.replace(/(ción|sión)$/,"r"),w.replace(/(ción|sión)$/,"")],"verb → noun (-ción)"],
 [/miento$/,w=>[w.replace(/miento$/,"r"),w.replace(/miento$/,"")],"verb → noun (-miento)"],
 [/(dor|dora|tor|tora)$/,w=>[w.replace(/(dor|dora|tor|tora)$/,"r"),w.replace(/(dor|dora|tor|tora)$/,"")],"verb → agent (-dor)"],
 [/(ado|ada)$/,w=>[w.replace(/(ado|ada)$/,"ar")],"participle → adjective/noun"],
 [/(ido|ida)$/,w=>[w.replace(/(ido|ida)$/,"er"),w.replace(/(ido|ida)$/,"ir")],"participle → adjective/noun"],
 [/(oso|osa)$/,w=>[w.replace(/(oso|osa)$/,"o"),w.replace(/(oso|osa)$/,"a"),w.replace(/(oso|osa)$/,"")],"noun → adjective (-oso)"],
 [/(dad|tad)$/,w=>[w.replace(/(dad|tad)$/,""),w.replace(/(idad|dad|tad)$/,"o")],"adjective → noun (-dad)"],
 [/eza$/,w=>[w.replace(/eza$/,"o"),w.replace(/eza$/,"e")],"adjective → noun (-eza)"],
 [/(ible|able)$/,w=>[w.replace(/(ible|able)$/,"er"),w.replace(/(ible|able)$/,"ir"),w.replace(/(ible|able)$/,"ar")],"verb → adjective (-ble)"],
 [/(ero|era)$/,w=>[w.replace(/(ero|era)$/,"o"),w.replace(/(ero|era)$/,"a"),w.replace(/(ero|era)$/,"")],"noun → agent/place (-ero)"],
];
export function buildMesh(deck){
 const nodes=new Map(); // norm headword -> node
 const add=(es,en,pos,extra={})=>{const k=norm(es); if(!k||k.includes(" ")&&!extra.curated)return null;
   if(!nodes.has(k))nodes.set(k,{key:k,es,en,pos,category:extra.category||"",example:extra.example||"",inDeck:!!extra.inDeck,root:"",etymology:"",parents:[],children:[]});
   const n=nodes.get(k); if(extra.inDeck){n.inDeck=true;n.category=extra.category;n.example=extra.example;n.en=en;} return n;};
 for(const c of deck){const h=headword(c.es); if(h.split(/\s+/).length<=2)add(c.es,c.en,guessPos(c),{inDeck:true,category:c.category,example:c.example});}
 const edge=(fromEs,toEs,relation)=>{const a=nodes.get(norm(fromEs)),b=nodes.get(norm(toEs)); if(!a||!b||a===b)return;
   if(!b.parents.some(p=>p.key===a.key))b.parents.push({key:a.key,relation});
   if(!a.children.some(p=>p.key===b.key))a.children.push({key:b.key,relation});};
 for(const [root,etym,members] of FAMILIES){
  for(const [es,en,pos] of members){const n=add(es,en,pos,{curated:true}); if(n){n.root=root;n.etymology=etym;}}
  for(const [es,en,pos,from,relation] of members)if(from)edge(from,es,relation);
 }
 // morphological pass
 for(const n of [...nodes.values()]){ if(!n.inDeck)continue; const w=n.key;
  for(const [re,bases,relation] of RULES){ if(!re.test(w))continue;
   for(const b of bases(w)){ const base=nodes.get(b); if(base&&base!==n&&b.length>=3){edge(base.es,n.es,relation);break;} } }
 }
 // siblings computed on demand
 return nodes;
}
export function neighbors(nodes,key){
 const n=nodes.get(key); if(!n)return null;
 const sib=new Map();
 for(const p of n.parents)for(const c of nodes.get(p.key)?.children||[])if(c.key!==key)sib.set(c.key,c);
 for(const c of n.children)for(const p of nodes.get(c.key)?.parents||[])if(p.key!==key&&!n.parents.some(x=>x.key===p.key))sib.set(p.key,p);
 if(n.root)for(const o of nodes.values())if(o.root===n.root&&o.key!==key&&!n.parents.some(x=>x.key===o.key)&&!n.children.some(x=>x.key===o.key))sib.set(o.key,{key:o.key,relation:"same family "+n.root});
 return {node:n,parents:n.parents,children:n.children,siblings:[...sib.values()]};
}
export function familyOf(nodes,key){
 // connected component via parents/children, BFS
 const seen=new Set([key]),q=[key];
 while(q.length){const n=nodes.get(q.shift()); if(!n)continue;
  for(const e of [...n.parents,...n.children])if(!seen.has(e.key)){seen.add(e.key);q.push(e.key);}}
 const root=nodes.get(key)?.root;
 if(root)for(const n of nodes.values())if(n.root===root)seen.add(n.key);
 return [...seen].map(k=>nodes.get(k)).filter(Boolean);
}
export function meshStats(nodes){
 const all=[...nodes.values()];
 return {nodes:all.length,inDeck:all.filter(n=>n.inDeck).length,
  connected:all.filter(n=>n.parents.length||n.children.length).length,
  families:FAMILIES.length};
}
export function searchMesh(nodes,q,limit=30){
 const s=norm(q); if(!s)return[];
 return [...nodes.values()].filter(n=>n.key.includes(s)||n.en.toLowerCase().includes(q.toLowerCase()))
  .sort((a,b)=>(b.parents.length+b.children.length)-(a.parents.length+a.children.length)).slice(0,limit);
}
