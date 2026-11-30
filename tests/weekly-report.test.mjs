import test from 'node:test';
import assert from 'node:assert/strict';
import {createMealRecord} from '../lib/meal-diary.mjs';
import {weeklyNutritionReport,weeklyReportCsv} from '../lib/weekly-report.mjs';
const meal=(id,date,energyKcal)=>createMealRecord({confirmed:true,name:'Nombre privado',mealType:'lunch',servings:2,nutrients:{energyKcal,proteinG:5}},{id,date:date+'T12:00:00'});
test('weekly reports include seven calendar dates and only deduplicated confirmed meals in range',()=>{
 const a=meal('a','2026-11-25',100),old=meal('old','2026-11-18',200),future=meal('future','2026-11-26',300);
 const report=weeklyNutritionReport([a,a,old,future,{...a,id:'bad',food:{...a.food,confirmed:false}},{type:'actividad',value:900,date:a.date}], '2026-11-25');
 assert.equal(report.startDay,'2026-11-19');assert.equal(report.days.length,7);assert.equal(report.entries,1);assert.equal(report.recordedDays,1);assert.equal(report.nutrients.energyKcal,200);
 assert.equal(report.days[0].nutrients.energyKcal,null);assert.equal(report.days[6].nutrients.proteinG,10);
 assert.ok(!JSON.stringify(report).includes('Nombre privado'));
});
test('missing nutrients remain unknown with partial totals and entry coverage',()=>{
 const report=weeklyNutritionReport([meal('a','2026-11-24',100),meal('b','2026-11-25',null)],'2026-11-25');
 assert.equal(report.nutrients.energyKcal,null);assert.equal(report.partialTotals.energyKcal,200);assert.deepEqual(report.coverage.energyKcal,{known:1,total:2});
 assert.equal(report.nutrients.proteinG,20);
});
test('empty reports keep all days and distinguish missing data from zero',()=>{
 const report=weeklyNutritionReport([],'2024-03-01');assert.equal(report.startDay,'2024-02-24');assert.equal(report.days[5].day,'2024-02-29');assert.equal(report.nutrients.energyKcal,null);assert.equal(report.recordedDays,0);
});
test('invalid dates are rejected and CSV preserves unknown fields and coverage',()=>{
 for(const date of ['',null,'2026-02-30','01/02/2026'])assert.throws(()=>weeklyNutritionReport([],date),RangeError);
 const report=weeklyNutritionReport([meal('a','2026-11-25',null)],'2026-11-25');const csv=weeklyReportCsv(report);
 assert.equal(csv.split('\r\n').filter(Boolean).length,8);const lines=csv.replace(/^\uFEFF/,'').trim().split('\r\n').map(line=>line.split(';'));const headers=lines[0],row=lines.at(-1);assert.equal(row[headers.indexOf('energyKcal_kcal')],'');assert.equal(row[headers.indexOf('energyKcal_entradas_con_dato')],'0');assert.equal(row[headers.indexOf('proteinG_g')],'10');assert.ok(!csv.includes('Nombre privado'));
});
test('activity counters include corrections, deduplicate shared IDs and never turn unrecorded days into zero',()=>{
 const date='2026-11-25T12:00:00',activity={id:1,date,type:'actividad',value:20};
 const report=weeklyNutritionReport([activity,activity,{...activity,type:'paseo'},{id:2,date,type:'actividad',value:-5},{id:3,date,type:'pasos',value:500},{id:4,date,type:'agua',value:.25},{id:5,date,type:'agua',value:.5},{id:6,date,type:'agua',value:-.25},{id:null,date,type:'actividad',value:500}], '2026-11-25');
 assert.deepEqual(report.progress.activityMinutes,{total:15,recordedDays:1});
 assert.deepEqual(report.progress.steps,{total:500,recordedDays:1});
 assert.deepEqual(report.progress.waterL,{total:.5,recordedDays:1});
 assert.equal(report.days[0].progress.activityMinutes,null);
 assert.equal(report.days[6].progress.activityMinutes,15);
 assert.equal(report.nutrients.energyKcal,null,'exercise is never treated as intake or a negative calorie');
});
test('sleep uses the latest annotation for each day and preserves the 10+ lower bound',()=>{
 const report=weeklyNutritionReport([
 {id:'early',date:'2026-11-25T08:00:00',type:'bienestar',value:7,label:'Sueño 7 h · Bien'},
 {id:'late',date:'2026-11-25T10:00:00',type:'bienestar',value:10,label:'Sueño 10+ h · Bien'},
 {id:'invalid',date:'2026-11-25T12:00:00',type:'bienestar',value:25,label:'Sueño 25 h'},
 {id:'other',date:'2026-11-25T12:00:00',type:'bienestar',value:5,label:'Nota privada'}], '2026-11-25');
 assert.equal(report.progress.sleepRecordedNights,1);
 assert.equal(report.days[6].progress.sleepHours,10);assert.equal(report.days[6].progress.sleepAtLeast,true);
 const lines=weeklyReportCsv(report).replace(/^\uFEFF/,'').trim().split('\r\n').map(line=>line.split(';'));
 assert.equal(lines.at(-1)[lines[0].indexOf('sueno_cota_inferior')],'1');
});
test('report days follow local calendar dates across timezones and DST boundaries',()=>{
 const previous=process.env.TZ;
 try {
  for(const [timezone,day] of [['Europe/Madrid','2026-10-26'],['America/New_York','2026-10-25']]){
   process.env.TZ=timezone;
   const record=createMealRecord({confirmed:true,name:'Comida',mealType:'dinner',nutrients:{energyKcal:100}},{id:'tz',date:'2026-10-25T23:30:00Z'});
   const report=weeklyNutritionReport([record],'2026-10-26');
   assert.equal(report.days.length,7);assert.equal(report.days.find(item=>item.entries===1).day,day);
  }
 } finally {if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
test('all currently tracked nutrients export complete and partial values without names, notes, formulas or clinical records',()=>{
 const a=meal('a','2026-11-25',100);a.food.name='=HYPERLINK("private")';a.food.notes='Private medical note';a.food.nutrients.sodiumMg=100;
 const b=meal('b','2026-11-25',null);
 const report=weeklyNutritionReport([a,b,{id:'health',date:a.date,type:'diagnostico',value:1,label:'Private diagnosis'}],'2026-11-25');
 const csv=weeklyReportCsv(report),json=JSON.stringify(report);
 for(const value of ['HYPERLINK','Private medical note','Private diagnosis']){assert.ok(!csv.includes(value));assert.ok(!json.includes(value));}
 const lines=csv.replace(/^\uFEFF/,'').trim().split('\r\n').map(line=>line.split(';')),headers=lines[0],row=lines.at(-1);
 assert.equal(row[headers.indexOf('energyKcal_kcal')],'');
 assert.equal(row[headers.indexOf('energyKcal_subtotal_conocido_kcal')],'200');
 assert.equal(row[headers.indexOf('sodiumMg_mg')],'');assert.equal(row[headers.indexOf('sodiumMg_subtotal_conocido_mg')],'200');
 assert.equal(row[headers.indexOf('sodiumMg_entradas_con_dato')],'1');
});
