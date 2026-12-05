import {mediterraneanDayPreview,mediterraneanPublishedDay} from './mediterranean-day-view.mjs';
import {mediterraneanReleaseGate} from './mediterranean-release-gate.mjs';

const SLOTS=['desayuno','mediaManana','almuerzo','merienda','cena'];

// A single view-model boundary for web and Android wrappers. Draft cards are
// restricted to editorial mode; public mode cannot bypass the release gate.
export function mediterraneanMenuView({day=1,mode='public'}={}){
 if(mode!=='public'&&mode!=='editorial')throw new RangeError('Modo de menú desconocido');
 const gate=mediterraneanReleaseGate();
 if(mode==='public'&&!gate.publishable){
  return {status:'unavailable',day,reason:'awaiting-content-verification',meals:[],publishable:false};
 }
 const preview=mode==='editorial'?mediterraneanDayPreview(day):mediterraneanPublishedDay(day);
 if(!preview)throw new Error('Menú mediterráneo no disponible');
 return {status:mode==='editorial'?'editorial-preview':'published',day:preview.day,
  season:preview.season,diet:preview.diet,slots:[...SLOTS],meals:preview.meals,
  publishable:mode==='public'&&gate.publishable};
}
