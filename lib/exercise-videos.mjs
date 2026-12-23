// Curated external demonstrations, not locally hosted or a prescription.
// Publisher links checked 2026-12-23; playback must be verified separately.
export const EXERCISE_VIDEOS=Object.freeze({
  "movilidad-sentada": {
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 140,
    "end": 192,
    "caption": "Capítulo: movilidad de hombros"
  },
  "sentarse-levantarse": {
    "id": "JuZj3K6xzk0",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "sentadilla": {
    "id": "nKf8HIHJv2E",
    "publisher": "West London NHS Trust",
    "language": "inglés",
    "caption": "Variante con apoyo",
    "source": "https://www.westlondon.nhs.uk/our-services/hounslow-community-healthcare/adult-services/physiotherapy-msk"
  },
  "flexion-pared": {
    "id": "kmzcmFZ9NyY",
    "publisher": "South Tees Hospitals NHS Foundation Trust",
    "language": "inglés",
    "source": "https://www.southtees.nhs.uk/resources/combined-press-ups/"
  },
  "elevacion-talones": {
    "id": "mobIkpZUQrw",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "puente-gluteos": {
    "id": "4AqRoIQwMQk",
    "publisher": "Sociedad Española de Reumatología · Reumafit",
    "language": "español"
  },
  "tobillos-sentada": {
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 710,
    "end": 806,
    "caption": "Capítulo: movimiento de tobillos"
  },
  "apertura-pecho": {
    "id": "bAsTJg24gck",
    "publisher": "British Heart Foundation",
    "language": "inglés",
    "start": 242,
    "end": 340,
    "caption": "Capítulo: apertura del pecho"
  }
});

export function exerciseVideoFor(guideId){return Object.hasOwn(EXERCISE_VIDEOS,guideId)?EXERCISE_VIDEOS[guideId]:null;}
export function videoUrls(video){
 if(!video||typeof video.id!=='string'||!/^[A-Za-z0-9_-]{11}$/.test(video.id))throw new TypeError('invalid curated video');
 const params=new URLSearchParams({autoplay:'0',playsinline:'1',rel:'0',hl:'es'});
 if(Number.isInteger(video.start)&&video.start>=0)params.set('start',String(video.start));
 if(Number.isInteger(video.end)&&video.end>(video.start??0))params.set('end',String(video.end));
 const watch=new URLSearchParams({v:video.id});
 if(params.has('start'))watch.set('t',params.get('start')+'s');
 return {embed:'https://www.youtube-nocookie.com/embed/'+video.id+'?'+params,watch:'https://www.youtube.com/watch?'+watch};
}
