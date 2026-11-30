"use client";
import {useEffect,useMemo,useState} from 'react';
import {localDay,DIARY_NUTRIENTS} from '../lib/meal-diary.mjs';
import {weeklyNutritionReport,weeklyReportCsv,REPORT_NUTRIENTS,PROGRESS_METRICS} from '../lib/weekly-report.mjs';

const number=value=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(value);
const chartMetrics=[...DIARY_NUTRIENTS,...PROGRESS_METRICS];
export default function ProWeeklyReport({history,onOpen}) {
 const [endDay,setEndDay]=useState(''),[message,setMessage]=useState(''),[metric,setMetric]=useState('energyKcal');
 useEffect(()=>setEndDay(localDay(new Date())),[]);
 const report=useMemo(()=>{try{return weeklyNutritionReport(history,endDay);}catch{return null;}},[history,endDay]);
 const [,metricLabel,metricUnit]=chartMetrics.find(([key])=>key===metric)||chartMetrics[0];
 const points=report?.days.map(day=>({day:day.day,value:day.nutrients[metric]??day.progress[metric]??null}))||[];
 const maximum=Math.max(...points.map(point=>point.value??0),1);
 function download(kind){
  if(!report)return;
  let url,anchor;
  try{
   const csv=kind==='csv',text=csv?weeklyReportCsv(report):JSON.stringify(report,null,2);
   url=URL.createObjectURL(new Blob([text],{type:csv?'text/csv;charset=utf-8':'application/json'}));
   anchor=document.createElement('a');anchor.href=url;anchor.download=`dietear-informe-${report.startDay}-${report.endDay}.${kind}`;
   document.body.appendChild(anchor);anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   setMessage('Informe preparado para descargar. Contiene el resumen del periodo, sin tu nombre, notas ni diagnósticos.');
  }catch{if(url)URL.revokeObjectURL(url);setMessage('No se ha podido preparar la descarga. Inténtalo de nuevo.');}
  finally{anchor?.remove();}
 }
 function nutrientCard([key,label,unit]){
  const coverage=report.coverage[key];
  return <article key={key} aria-label={label+' del periodo'}><h4>{label}</h4><strong>{report.nutrients[key]===null?'Sin dato completo':number(report.nutrients[key])+' '+unit}</strong><p>{coverage.known} de {report.entries} comidas con dato{coverage.known>0&&report.nutrients[key]===null?'; subtotal conocido: '+number(report.partialTotals[key])+' '+unit:''}.</p></article>;
 }
 return <section id="pro-weekly-report" className="proWeeklyReport" aria-label="Informe semanal DIETEAR PRO" tabIndex={-1}>
  <small>VISTA PREVIA · DIETEAR PRO</small><h3>Tu semana, conectada</h3>
  <p>Consulta siete días de alimentación, actividad y descanso. Puedes probar este informe sin pago mientras preparamos PRO; no activa una suscripción.</p>
  <label>Último día del informe<input type="date" aria-label="Último día del informe" value={endDay} onChange={event=>{setEndDay(event.target.value);setMessage('');}}/></label>
  {!report?<p role="status">Elige una fecha válida para consultar el periodo.</p>:<>
   <p role="status">Del {report.startDay} al {report.endDay}: {report.entries} {report.entries===1?'comida confirmada':'comidas confirmadas'} en {report.recordedDays} de 7 días.</p>
   <h4>Nutrientes de las comidas anotadas</h4><p>Estos totales describen tus registros, no todas las comidas que hayas tomado. Si falta un dato, mostramos la cobertura y el subtotal conocido.</p>
   <div className="nutritionCards">{DIARY_NUTRIENTS.map(nutrientCard)}</div>
   <details><summary>Más nutrientes registrados</summary><div className="nutritionCards">{REPORT_NUTRIENTS.slice(DIARY_NUTRIENTS.length).map(nutrientCard)}</div><p>Se muestran únicamente los valores que tengan tus registros. El sodio se expresa en mg; no equivale a gramos de sal.</p></details>
   <h4>Tu movimiento y descanso anotados</h4>
   <div className="nutritionCards">{PROGRESS_METRICS.map(([key,label,unit])=><article key={key} aria-label={label+' del periodo'}><h4>{label}</h4><strong>{report.progress[key].total===null?'Sin registros':number(report.progress[key].total)+' '+unit}</strong><p>Datos en {report.progress[key].recordedDays} de 7 días.</p></article>)}<article aria-label="Descanso del periodo"><h4>Descanso</h4><strong>{report.progress.sleepRecordedNights} {report.progress.sleepRecordedNights===1?'noche anotada':'noches anotadas'}</strong><p>La tabla conserva la última anotación de cada día.</p></article></div>
   <label>Dato de la gráfica semanal<select aria-label="Dato de la gráfica semanal" value={metric} onChange={event=>setMetric(event.target.value)}>{chartMetrics.map(([key,label,unit])=><option key={key} value={key}>{label} ({unit})</option>)}</select></label>
   <figure className="weeklyChart" aria-label={'Evolución semanal de '+metricLabel}>
    <figcaption>{metricLabel} · {metricUnit}. Una barra por fecha; «—» indica información incompleta.</figcaption>
    <div className="weeklyBars">{points.map(point=><div key={point.day} className="weeklyPoint" aria-label={point.day+': '+(point.value===null?'sin dato completo':number(point.value)+' '+metricUnit)}><b>{point.value===null?'—':number(point.value)}</b><div className="weeklyBarTrack"><span style={{height:point.value===null?'0%':(point.value/maximum*100)+'%'}}/></div><small>{point.day.slice(8)+'/'+point.day.slice(5,7)}</small></div>)}</div>
   </figure>
   <div className="weeklyReportTable" role="region" aria-label="Detalle diario del informe" tabIndex={0}><table><caption>Resumen diario. «—» indica un dato incompleto o sin registrar; ≥ indica un mínimo anotado.</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Comidas</th>{DIARY_NUTRIENTS.map(([key,label,unit])=><th scope="col" key={key}>{label} ({unit})</th>)}{PROGRESS_METRICS.map(([key,label,unit])=><th scope="col" key={key}>{label} ({unit})</th>)}<th scope="col">Sueño (h)</th></tr></thead><tbody>{report.days.map(day=><tr key={day.day}><th scope="row">{day.day}</th><td>{day.entries}</td>{DIARY_NUTRIENTS.map(([key])=><td key={key}>{day.nutrients[key]===null?'—':number(day.nutrients[key])}</td>)}{PROGRESS_METRICS.map(([key])=><td key={key}>{day.progress[key]===null?'—':number(day.progress[key])}</td>)}<td>{day.progress.sleepHours===null?'—':(day.progress.sleepAtLeast?'≥ ':'')+number(day.progress.sleepHours)}</td></tr>)}</tbody></table></div>
   <p>Los días sin anotar no cuentan como consumo ni actividad cero. Las estimaciones por foto siguen siendo orientativas. El ejercicio no se descuenta de la ingesta. Este informe utiliza registros locales; todavía no importa datos de relojes.</p>
   <div className="branchActions"><button type="button" onClick={()=>download('json')}>Descargar informe JSON</button><button type="button" onClick={()=>download('csv')}>Descargar informe CSV</button></div>
   <div className="branchActions"><button type="button" onClick={()=>onOpen('alimentacion','Analizar alimento')}>Registrar una comida</button><button type="button" onClick={()=>onOpen('progreso','Pasos y actividad')}>Registrar actividad</button><button type="button" onClick={()=>onOpen('progreso','Sueño y descanso')}>Registrar descanso</button></div>
  </>}
  {message&&<p role="status">{message}</p>}
  <p>La descarga se prepara en este dispositivo. No envía el informe a ningún servicio. Incluye fechas y datos personales de alimentación y hábitos: guárdalo donde tú decidas. No es una copia de seguridad completa.</p>
 </section>;
}
