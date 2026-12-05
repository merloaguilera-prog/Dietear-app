import {mediterraneanMenuView} from './mediterranean-menu-view-model.mjs';

// Safe, serializable response contract for the future web and Android UI.
// An editorial preview is never exposed by this public-facing adapter.
export function mediterraneanPublicDayResponse(day){
 if(!Number.isInteger(day)||day<1||day>12)
  return {ok:false,status:400,error:'invalid-day',meals:[]};
 const view=mediterraneanMenuView({day,mode:'public'});
 if(view.status!=='published')
  return {ok:false,status:503,error:'menu-awaiting-verification',day,meals:[]};
 return {ok:true,status:200,day,meals:view.meals.map(({id,slot,name,minutes,nutrition,allergens,photo})=>
  ({id,slot,name,minutes,nutrition,allergens,photo}))};
}
