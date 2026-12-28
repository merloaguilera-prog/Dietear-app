"use client";
import {useState} from 'react';
import {exerciseVideoFor,videoUrls,localDemoUrls} from '../lib/exercise-videos.mjs';
export default function ExerciseVideo({guide,active,onToggle}){
 const video=exerciseVideoFor(guide.id);
 const [kind,setKind]=useState('local');
 function choose(next){if(!active||kind===next)onToggle();setKind(next);}
 if(!video)return <p className="exerciseVideoPending">Vídeo específico pendiente de revisión. Puedes consultar los pasos escritos y la lectura de esta guía.</p>;
 const {embed,watch}=videoUrls(video);
 const local=localDemoUrls(video);
 if(local)return <section className="exerciseVideo" aria-label={'Vídeo de '+guide.title}>
  <h5>Demostración ilustrada de DIETEAR</h5>
  <p>Vídeo propio · español · sin sonido</p>
  <small>Ilustración simplificada de la técnica, no una grabación de una persona ni una rutina. Observa primero y sigue los pasos escritos a tu ritmo.</small>
  <button type="button" aria-expanded={active&&kind==='local'} onClick={()=>choose('local')}>{active&&kind==='local'?'Cerrar demostración':'Cargar demostración'}</button>
  {active&&kind==='local'&&<video className="exerciseVideoFrame" aria-label={'Demostración ilustrada de '+guide.title} controls playsInline preload="metadata" style={{objectFit:'contain'}}><source src={local.mp4} type="video/mp4"/><source src={local.webm} type="video/webm"/>Tu navegador no puede mostrar este vídeo.</video>}
  <p>Referencia complementaria: {video.publisher} · {video.language}{video.caption?' · '+video.caption:''}</p>
  {embed&&<><small>La demostración propia no requiere conexión con YouTube. Si eliges el reproductor externo, YouTube puede tratar datos técnicos (como IP y dispositivo); DIETEAR no le envía tu perfil ni historial.</small>
   <button type="button" aria-expanded={active&&kind==='external'} onClick={()=>choose('external')}>{active&&kind==='external'?'Cerrar vídeo':'Cargar vídeo externo'}</button>
   {active&&kind==='external'&&<iframe className="exerciseVideoFrame" title={'Reproductor de '+guide.title} src={embed} referrerPolicy="strict-origin" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>}
  </>}
  <p><a href={watch} target="_blank" rel="noopener noreferrer">{embed?'Abrir en YouTube (sitio externo) ↗':'Consultar fuente original (sitio externo) ↗'}</a>{video.source&&<> · <a href={video.source} target="_blank" rel="noopener noreferrer">Fuente del vídeo ↗</a></>}</p>
  <small>Si un vídeo no carga, puedes elegir la otra opción disponible o utilizar los pasos escritos y la lectura de la guía. No registra actividad.</small>
 </section>;
 if(!embed)return <section className="exerciseVideo" aria-label={'Vídeo de '+guide.title}>
  <h5>Vídeo demostrativo · fuente externa</h5>
  <p>{video.publisher} · {video.language}{video.caption?' · '+video.caption:''}</p>
  <small>Abre la fuente para ver el vídeo en su página original. Observa primero y sigue la guía de DIETEAR a tu ritmo; no es una pauta personal. El sitio externo aplica sus propias condiciones de privacidad.</small>
  <p><a href={watch} target="_blank" rel="noopener noreferrer">Ver vídeo en la fuente original (sitio externo) ↗</a></p>
  <small>Si no está disponible, utiliza los pasos escritos. Ver un vídeo no registra actividad.</small>
 </section>;
 return <section className="exerciseVideo" aria-label={'Vídeo de '+guide.title}>
  <h5>Vídeo demostrativo</h5>
  <p>{video.publisher} · {video.language}{video.caption?' · '+video.caption:''}</p>
  <small>Demostración externa. Observa primero; no es una pauta personal ni tienes que seguir todas sus repeticiones. Al cargar el vídeo se establece conexión con YouTube, que puede tratar datos técnicos (como IP y dispositivo). DIETEAR no le envía tu perfil ni historial.</small>
  <button type="button" aria-expanded={active} onClick={onToggle}>{active?'Cerrar vídeo':'Cargar vídeo externo'}</button>
  {active&&<iframe className="exerciseVideoFrame" title={'Reproductor de '+guide.title} src={embed} referrerPolicy="strict-origin" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>}
  <p><a href={watch} target="_blank" rel="noopener noreferrer">Abrir en YouTube (sitio externo) ↗</a>{video.source&&<> · <a href={video.source} target="_blank" rel="noopener noreferrer">Fuente del vídeo ↗</a></>}</p>
  <small>Si no carga, abre el enlace original o utiliza la guía escrita. Ver un vídeo no registra actividad.</small>
 </section>;
}

