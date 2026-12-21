// Official 2026 references; never infer a person's required category from their appearance.
// A user selects the category explicitly, and the published call takes precedence.
export const OFFICIAL_OPPOSITION_PROFILES_2026=Object.freeze([
 {id:'pn-basica-2026',corps:'policia-nacional',title:'Policía Nacional — Escala Básica 2026',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-15055',status:'official-2026',categories:['hombres','mujeres'],events:[
  {id:'circuito-agilidad',name:'Circuito de agilidad',unit:'seconds',comparison:'less',limits:{hombres:11.7,mujeres:12.8},note:'Límite de cero puntos; consultar tabla completa de puntuación.'},
  {id:'dominadas',name:'Dominadas',unit:'repetitions',category:'hombres',note:'Consultar baremo oficial por repeticiones.'},
  {id:'suspension-barra',name:'Suspensión en barra',unit:'seconds',category:'mujeres',note:'Consultar baremo oficial por tiempo.'},
  {id:'carrera-resistencia',name:'Carrera de 1000 metros',distanceMeters:1000,unit:'seconds',note:'Consultar tabla de tiempos y puntuaciones por categoría.'}
 ]},
 {id:'gc-cabos-guardias-2026',corps:'guardia-civil',title:'Guardia Civil — Cabos y Guardias 2026',source:'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-9982',status:'official-2026',categories:['hombres','mujeres'],ageBands:[{id:'under35',label:'Menor de 35 años'},{id:'35to39',label:'35 a 39 años'},{id:'40plus',label:'40 años o más'}],events:[
  {id:'carrera-resistencia',name:'Carrera 2000 metros',distanceMeters:2000,unit:'seconds',comparison:'less-or-equal',limits:{hombres:[565,588,633],mujeres:[674,695,769]}},
  {id:'circuito-agilidad',name:'Circuito de agilidad y coordinación',unit:'seconds',comparison:'less-or-equal',limits:{hombres:[14,14.4,15.1],mujeres:[16,16.4,17.9]}},
  {id:'flexiones',name:'Flexiones-extensiones',unit:'repetitions',comparison:'greater-or-equal',limits:{hombres:[16,16,14],mujeres:[11,11,9]}},
  {id:'natacion',name:'Natación 50 metros',distanceMeters:50,unit:'seconds',comparison:'less-or-equal',limits:{hombres:[70,71,73],mujeres:[81,83,88]}}
 ]},
 {id:'pl-andalucia-2026',corps:'policia-local',title:'Policía Local Andalucía — Decreto 8/2026',source:'https://www.juntadeandalucia.es/boja/2026/22/1.html',status:'regional-2026-check-municipal-call',categories:['hombres','mujeres'],note:'Verificar categoría, ayuntamiento y bases específicas; natación puede ser opcional.',events:[
  {id:'circuito-agilidad',name:'Circuito de agilidad (categoría Policía)',unit:'seconds',comparison:'less-or-equal',limits:{hombres:11.6,mujeres:12.7}},
  {id:'carrera-resistencia',name:'Carrera 1000 metros (categoría Policía)',distanceMeters:1000,unit:'seconds',comparison:'less-or-equal',limits:{hombres:230,mujeres:280}},
  {id:'natacion',name:'Natación opcional (confirmar distancia en bases)',unit:'seconds',comparison:'less-or-equal',limits:{hombres:29,mujeres:35},note:'Consultar bases para la prueba opcional y distancia; no aplicar automáticamente.'}
 ]}
]);
export function getOfficialOppositionTargets(profileId,category,ageBandId){
 const profile=OFFICIAL_OPPOSITION_PROFILES_2026.find(p=>p.id===profileId);
 if(!profile) throw new RangeError('Perfil oficial no disponible');
 if(!profile.categories.includes(category)) throw new RangeError('Categoría no válida');
 const bandIndex=profile.ageBands?.findIndex(b=>b.id===ageBandId);
 if(profile.ageBands&&bandIndex<0) throw new RangeError('Tramo de edad obligatorio');
 return {id:profile.id,title:profile.title,source:profile.source,status:profile.status,note:profile.note??null,
  events:profile.events.filter(e=>!e.category||e.category===category).map(e=>({...e,
   limit:e.limits?(Array.isArray(e.limits[category])?e.limits[category][bandIndex]:e.limits[category]):null,
   limits:undefined}))};
}
