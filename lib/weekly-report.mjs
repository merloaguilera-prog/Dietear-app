import {mealRecords, localDay, DIARY_NUTRIENTS} from './meal-diary.mjs';
import {summarizeNutrition} from './nutrition-summary.mjs';

export const REPORT_NUTRIENTS = [...DIARY_NUTRIENTS,
  ['saturatedFatG','Grasas saturadas','g'],['sugarsG','Azúcares','g'],['sodiumMg','Sodio','mg'],
  ['calciumMg','Calcio','mg'],['ironMg','Hierro','mg'],['vitaminCMg','Vitamina C','mg']];
export const PROGRESS_METRICS = [['activityMinutes','Actividad anotada','min'],['steps','Pasos anotados','pasos'],['waterL','Agua anotada','L']];
const round = value => Math.round(value * 100) / 100;
const emptyProgress = () => ({activityMinutes:null,steps:null,waterL:null,sleepHours:null,sleepAtLeast:false});

// Manual counters are deltas, including explicit corrections. They are not
// wearable totals, completed workouts, or evidence that an unrecorded day was zero.
function recordedProgress(history, dates) {
  const days = new Map(dates.map(day => [day,{...emptyProgress(),sleepTimestamp:-Infinity}]));
  const seen = new Set();
  for (const entry of Array.isArray(history) ? history : []) {
    if (!entry || !['actividad','paseo','pasos','agua','bienestar'].includes(entry.type)) continue;
    if (!(typeof entry.id === 'string' && entry.id.trim() || typeof entry.id === 'number' && Number.isFinite(entry.id))) continue;
    if (typeof entry.date !== 'string' || !Number.isFinite(new Date(entry.date).getTime())) continue;
    const day = days.get(localDay(entry.date));
    if (!day || typeof entry.value !== 'number' || !Number.isFinite(entry.value)) continue;
    const key = entry.type === 'paseo' || entry.type === 'actividad' ? 'activityMinutes' : entry.type === 'pasos' ? 'steps' : 'waterL';
    const id = (entry.type === 'bienestar' ? 'sleep' : key) + ':' + entry.id;
    if (seen.has(id)) continue;
    if (entry.type === 'bienestar') {
      if (entry.value <= 0 || entry.value > 24 || !/^Sueño\s/u.test(entry.label || '')) continue;
      const timestamp = new Date(entry.date).getTime();
      if (timestamp > day.sleepTimestamp) {
        day.sleepHours = entry.value;
        day.sleepAtLeast = /^Sueño\s+10\+\s+h/u.test(entry.label || '');
        day.sleepTimestamp = timestamp;
      }
    } else {
      if (entry.type === 'pasos' && !Number.isInteger(entry.value)) continue;
      day[key] = (day[key] ?? 0) + entry.value;
    }
    seen.add(id);
  }
  return new Map([...days].map(([date,{sleepTimestamp,...day}]) => [date,{
    ...day,...Object.fromEntries(PROGRESS_METRICS.map(([key]) => [key,day[key] === null ? null : round(Math.max(0,day[key]))]))
  }]));
}

export function weeklyNutritionReport(history, endDay) {
  if(typeof endDay!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(endDay))throw new RangeError('Elige una fecha válida.');
  const end=new Date(endDay+'T12:00:00Z');
  if(!Number.isFinite(end.getTime())||end.toISOString().slice(0,10)!==endDay)throw new RangeError('Elige una fecha válida.');
  const dates=Array.from({length:7},(_,index)=>{const date=new Date(end);date.setUTCDate(date.getUTCDate()-6+index);return date.toISOString().slice(0,10);});
  const records=mealRecords(history).filter(record=>dates.includes(localDay(record.date)));
  const progress=recordedProgress(history,dates);
  const summary=items=>summarizeNutrition(items.map(record=>record.food));
  const progressTotals=Object.fromEntries(PROGRESS_METRICS.map(([key])=>{
    const values=[...progress.values()].map(day=>day[key]).filter(value=>value!==null);
    return [key,{total:values.length?round(values.reduce((sum,value)=>sum+value,0)):null,recordedDays:values.length}];
  }));
  return {format:'dietear-weekly-summary',version:2,startDay:dates[0],endDay,
    scope:'Resumen de comidas confirmadas y anotaciones locales de actividad, pasos, agua y sueño; no equivale a ingesta total, medición automática ni valoración clínica.',
    days:dates.map(day=>({day,...summary(records.filter(record=>localDay(record.date)===day)),progress:progress.get(day)})),
    progress:{...progressTotals,sleepRecordedNights:[...progress.values()].filter(day=>day.sleepHours!==null).length},
    recordedDays:new Set(records.map(record=>localDay(record.date))).size,
    ...summary(records)};
}

export function weeklyReportCsv(report) {
  const header=['fecha','comidas_registradas',...REPORT_NUTRIENTS.flatMap(([key,,unit])=>[key+'_'+unit,key+'_subtotal_conocido_'+unit,key+'_entradas_con_dato']),
    'actividad_min_anotados','pasos_anotados','agua_L_anotada','sueno_h_anotadas','sueno_cota_inferior'];
  const rows=report.days.map(day=>[day.day,day.entries,...REPORT_NUTRIENTS.flatMap(([key])=>[day.nutrients[key]??'',day.coverage[key].known?day.partialTotals[key]:'',day.coverage[key].known]),
    day.progress.activityMinutes??'',day.progress.steps??'',day.progress.waterL??'',day.progress.sleepHours??'',day.progress.sleepHours===null?'':day.progress.sleepAtLeast?1:0]);
  const cell=value=>typeof value==='number'?String(value).replace('.',','):value;
  return '\uFEFF'+[header,...rows].map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
}
