// Curated external demonstrations and original local illustrations; not a prescription.
// Publisher pages/descriptions checked 2026-12-23/24; playback must be verified separately.
// Third-party sources remain links where insertion permission is not verified.
export const EXERCISE_VIDEOS=Object.freeze({
  "movilidad-sentada": {
    "localDemo": "movilidad-sentada",
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 140,
    "end": 192,
    "caption": "Capítulo: movilidad de hombros"
  },
  "sentarse-levantarse": {
    "localDemo": "sentarse-levantarse",
    "id": "JuZj3K6xzk0",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "sentadilla": {
    "localDemo": "sentadilla",
    "id": "nKf8HIHJv2E",
    "publisher": "West London NHS Trust",
    "language": "inglés",
    "caption": "Variante con apoyo",
    "source": "https://www.westlondon.nhs.uk/our-services/hounslow-community-healthcare/adult-services/physiotherapy-msk"
  },
  "flexion-pared": {
    "localDemo": "flexion-pared",
    "id": "kmzcmFZ9NyY",
    "publisher": "South Tees Hospitals NHS Foundation Trust",
    "language": "inglés",
    "source": "https://www.southtees.nhs.uk/resources/combined-press-ups/"
  },
  "elevacion-talones": {
    "localDemo": "elevacion-talones",
    "id": "mobIkpZUQrw",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "puente-gluteos": {
    "localDemo": "puente-gluteos",
    "id": "4AqRoIQwMQk",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "tobillos-sentada": {
    "localDemo": "tobillos-sentada",
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 710,
    "end": 806,
    "caption": "Capítulo: movimiento de tobillos"
  },
  "apertura-pecho": {
    "localDemo": "apertura-pecho",
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 242,
    "end": 340,
    "caption": "Capítulo: apertura del pecho"
  },
  "paseo-comodo": {
    "localDemo": "paseo-comodo",
    "externalUrl": "https://fundaciondelcorazon.com/ejercicio/deportes/1461-caminar-recomendaciones-basicas.html",
    "publisher": "Fundación Española del Corazón",
    "language": "página en español",
    "caption": "Recomendaciones de técnica y calzado; mantén tu propio ritmo"
  },
  "paso-lateral": {
    "localDemo": "paso-lateral",
    "externalUrl": "https://es.physitrack.com/home-exercise-video/paso-lateral-a-lo-largo-de-un-soporte",
    "publisher": "Physitrack",
    "language": "página en español",
    "caption": "Desplazamiento lateral junto a un apoyo firme"
  },
  "montana": {
    "localDemo": "montana",
    "externalUrl": "https://www.youtube.com/watch?v=sRtUvttf3vo",
    "publisher": "Rehab My Patient",
    "language": "descripción en inglés",
    "caption": "Postura de yoga con brazos relajados a los lados"
  },
  "flexion-codos-banda": {
    "localDemo": "flexion-codos-banda",
    "externalUrl": "https://es.physitrack.com/home-exercise-video/flexi%25c3%25b3n-de-codo-bilateral-contra-resistencia--%2528b%25c3%25adceps-braquial%252c-braquiorradial%252c-braquial%2529",
    "publisher": "Physitrack",
    "language": "página en español",
    "caption": "Variante de pie; observa el gesto, sin exigir el recorrido ni las repeticiones del vídeo"
  },
  "rodillas-sentada": {
    "localDemo": "rodillas-sentada",
    "externalUrl": "https://www.uhsussex.nhs.uk/resources/chair-exercises-with-seated-arm-exercises/",
    "publisher": "University Hospitals Sussex NHS",
    "language": "página en inglés",
    "caption": "Extensión de rodilla sentada; conserva un recorrido cómodo"
  },
  "cadera-sentada": {
    "localDemo": "cadera-sentada",
    "externalUrl": "https://www.uhsussex.nhs.uk/resources/chair-exercises-with-seated-arm-exercises/",
    "publisher": "University Hospitals Sussex NHS",
    "language": "página en inglés",
    "caption": "Marcha suave en silla; conserva el apoyo y el control"
  }
});

export function exerciseVideoFor(guideId){return Object.hasOwn(EXERCISE_VIDEOS,guideId)?EXERCISE_VIDEOS[guideId]:null;}
const EXTERNAL_ORIGINS=new Set(['https://fundaciondelcorazon.com','https://es.physitrack.com','https://www.youtube.com','https://www.uhsussex.nhs.uk']);
const LOCAL_DEMOS=new Set(Object.keys(EXERCISE_VIDEOS));
export function localDemoUrls(video){
 if(!video?.localDemo)return null;
 if(!LOCAL_DEMOS.has(video.localDemo))throw new TypeError('invalid local demonstration');
 const path='/exercise-videos/'+video.localDemo;
 return {mp4:path+'.mp4',webm:path+'.webm'};
}
export function videoUrls(video){
 if(video?.externalUrl){
  const url=new URL(video.externalUrl);
  if(!EXTERNAL_ORIGINS.has(url.origin)||url.username||url.password)throw new TypeError('invalid external video source');
  return {embed:null,watch:url.href};
 }
 if(!video||typeof video.id!=='string'||!/^[A-Za-z0-9_-]{11}$/.test(video.id))throw new TypeError('invalid curated video');
 const params=new URLSearchParams({autoplay:'0',playsinline:'1',rel:'0',hl:'es'});
 if(Number.isInteger(video.start)&&video.start>=0)params.set('start',String(video.start));
 if(Number.isInteger(video.end)&&video.end>(video.start??0))params.set('end',String(video.end));
 const watch=new URLSearchParams({v:video.id});
 if(params.has('start'))watch.set('t',params.get('start')+'s');
 return {embed:'https://www.youtube-nocookie.com/embed/'+video.id+'?'+params,watch:'https://www.youtube.com/watch?'+watch};
}

