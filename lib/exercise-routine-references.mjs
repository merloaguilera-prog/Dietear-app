import {EXERCISE_GUIDES,EXERCISE_SOURCES} from './exercise-foundation.mjs';
import {exerciseVideoFor,localDemoUrls} from './exercise-videos.mjs';

// Explicit editorial crosswalk. A related guide is NOT a demonstration of the
// draft variant, and neither a link nor a playable file certifies a whole plan.
const referenceMap={
 intermedio:{
  'sentadilla':['sentadilla','technique'],
  'puente-gluteos':['puente-gluteos','technique'],
  'elevacion-talones':['elevacion-talones','technique'],
  'sentarse-levantarse':['sentarse-levantarse','technique'],
  'flexion-pared':['flexion-pared','technique'],
  'flexion-codos-banda':['flexion-codos-banda','technique'],
  'paseo-comodo':['paseo-comodo','technique'],
  'paso-lateral':['paso-lateral','technique'],
  'movilidad-tobillos':['tobillos-sentada','technique'],
  'apertura-pecho':['apertura-pecho','alternative'],
  'zancada-atras':['sentarse-levantarse','alternative'],
  'pasos-laterales':['paso-lateral','alternative']
 },
 avanzado:{
  'sentadilla-carga':['sentadilla','alternative'],
  'flexion-inclinada':['flexion-pared','alternative'],
  'empuje-suelo':['flexion-pared','alternative'],
  'puente-controlado':['puente-gluteos','alternative'],
  'caminata-viva':['paseo-comodo','alternative'],
  'caminata-suave':['paseo-comodo','technique']
 }
};

const guidesById=new Map(EXERCISE_GUIDES.map(g=>[g.id,g]));
export function routineReference(level,exerciseId){
 if(!Object.hasOwn(referenceMap,level)||!Object.hasOwn(referenceMap[level],exerciseId))return null;
 const [guideId,kind]=referenceMap[level][exerciseId];
 const guide=guidesById.get(guideId);
 const source=guide&&EXERCISE_SOURCES[guide.source];
 const video=exerciseVideoFor(guideId);
 if(!source||!video?.localDemo)return null;
 return {
  guideId,kind,title:guide.title,positions:[...guide.positions],
  equipment:guide.equipment,
  source:{name:source.name,url:source.url},
  demo:localDemoUrls(video),
  label:kind==='technique'?'Referencia del movimiento base (no del tiempo o volumen de la rutina)':'Demostración de una variante alternativa, no del movimiento de la rutina',
  reviewStatus:'editorial-pending'
 };
}

export function routineReferenceCoverage(level,exercises){
 let technique=0,alternative=0,missing=0;
 for(const exercise of exercises){
  const ref=routineReference(level,exercise.id);
  if(ref?.kind==='technique')technique++;
  else if(ref?.kind==='alternative')alternative++;
  else missing++;
 }
 return {technique,alternative,missing,total:exercises.length};
}
