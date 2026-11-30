import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createMealRecord} from '../../lib/meal-diary.mjs';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
const nav=(page,name)=>page.locator('nav').getByRole('button',{name,exact:true});
async function closeHelp(page){const close=page.getByRole('button',{name:'Cerrar ayuda de datos'});if(await close.isVisible())await close.click();}
async function openFeature(page,tab,feature){await closeHelp(page);await nav(page,tab).click();await page.locator('.featureGrid').getByRole('button',{name:new RegExp(feature)}).click();}
async function openWeekly(page){await openFeature(page,'Para mí','Premium');await expect(page.getByRole('region',{name:'Informe semanal DIETEAR PRO',exact:true})).toBeFocused();}
const report=page=>page.getByRole('region',{name:'Informe semanal DIETEAR PRO',exact:true});
const meal=(id,day,nutrients,servings=1)=>createMealRecord({confirmed:true,name:'Nombre privado de la comida',mealType:'lunch',servings,nutrients,notes:'Nota clínica privada'},{id,date:day+'T12:00:00'});
const fixture=()=>{
 const a=meal('a','2026-11-29',{energyKcal:200,proteinG:10,sodiumMg:100},2),b=meal('b','2026-11-30',{energyKcal:null,proteinG:5});
 const activity={id:10,date:'2026-11-30T12:00:00',type:'actividad',value:20,label:'Ejercicio privado'};
 return {profile:{name:'Nombre privado del perfil',healthNotes:'Diagnóstico privado'},history:[a,a,b,{...b,id:'unconfirmed',food:{...b.food,confirmed:false}},activity,activity,{id:11,date:activity.date,type:'actividad',value:-5},{id:12,date:activity.date,type:'pasos',value:5000},{id:13,date:activity.date,type:'agua',value:1.5},{id:14,date:activity.date,type:'bienestar',value:10,label:'Sueño 10+ h · Bien'},meal('old','2026-11-01',{energyKcal:900})]};
};
async function seed(page,data){
 await page.clock.install({time:new Date('2026-11-30T12:00:00')});
 await page.addInitScript(data=>{
  if(localStorage.getItem('weekly-fixture'))return;
  localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:'2026-11-30T12:00:00Z',data}));
  localStorage.setItem('weekly-fixture','seeded');
 },data);
 await page.goto('/');
}
async function download(page,kind){const pending=page.waitForEvent('download');await report(page).getByRole('button',{name:'Descargar informe '+kind.toUpperCase(),exact:true}).click();const file=await pending;expect(file.suggestedFilename()).toBe('dietear-informe-2026-11-24-2026-11-30.'+kind);return readFile(await file.path(),'utf8');}

test('weekly report shows partial nutrition, separate progress units and private local downloads',async({page},testInfo)=>{
 const posts=[];page.on('request',request=>{if(request.method()==='POST'&&new URL(request.url()).pathname.startsWith('/api/'))posts.push(request.url());});
 await seed(page,fixture());await openWeekly(page);
 const region=report(page);
 await expect(region.getByRole('heading',{name:'Tu semana, conectada',exact:true})).toBeInViewport();
 await expect(region).toContainText('Del 2026-11-24 al 2026-11-30: 2 comidas confirmadas en 2 de 7 días.');
 await expect(region.getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('Sin dato completo');
 await expect(region.getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('subtotal conocido: 400 kcal');
 await expect(region.getByRole('article',{name:'Proteínas del periodo',exact:true})).toContainText('25 g');
 await expect(region.getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('15 min');
 await expect(region.getByRole('article',{name:'Agua anotada del periodo',exact:true})).toContainText('1,5 L');
 await expect(region.getByRole('figure',{name:'Evolución semanal de Calorías',exact:true}).locator('.weeklyPoint')).toHaveCount(7);
 await region.getByLabel('Dato de la gráfica semanal',{exact:true}).selectOption('activityMinutes');
 await expect(region.getByRole('figure',{name:'Evolución semanal de Actividad anotada',exact:true})).toContainText('15');
 const json=JSON.parse(await download(page,'json')),csv=await download(page,'csv');
 expect(json.entries).toBe(2);expect(json.nutrients.energyKcal).toBe(null);expect(json.partialTotals.energyKcal).toBe(400);
 expect(json.progress.activityMinutes.total).toBe(15);expect(json.days.at(-1).progress.sleepAtLeast).toBe(true);
 expect(csv).toContain('sodiumMg_subtotal_conocido_mg');expect(csv).toContain('sueno_cota_inferior');
 for(const secret of ['Nombre privado','Nota clínica privada','Diagnóstico privado','Ejercicio privado']){expect(JSON.stringify(json)).not.toContain(secret);expect(csv).not.toContain(secret);}
 expect(posts).toEqual([]);
 await testInfo.attach('informe-semanal',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});
});

test('date changes recompute the seven-day window without editing records and an empty date prevents export',async({page})=>{
 await seed(page,fixture());await openWeekly(page);const count=(await saved(page)).history.length,region=report(page);
 await region.getByLabel('Último día del informe',{exact:true}).fill('2026-11-29');await closeHelp(page);
 await expect(region).toContainText('Del 2026-11-23 al 2026-11-29: 1 comida confirmada en 1 de 7 días.');
 await expect(region.getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('400 kcal');
 await expect(region.getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('Sin registros');
 expect((await saved(page)).history.length).toBe(count);
 await region.getByLabel('Último día del informe',{exact:true}).fill('');await closeHelp(page);
 await expect(region).toContainText('Elige una fecha válida');
 await expect(region.getByRole('button',{name:'Descargar informe JSON',exact:true})).toHaveCount(0);
});

test('report links record real activity, sleep and meals and return to the shared summary',async({page})=>{
 await seed(page,{profile:{},history:[]});await openWeekly(page);await report(page).getByRole('button',{name:'Registrar actividad',exact:true}).click();
 await page.locator('.activityLogger').getByRole('button',{name:'15 min',exact:true}).click();await page.getByRole('button',{name:'Guardar actividad →',exact:true}).click();
 await page.getByRole('button',{name:'💎 Abrir mi informe semanal',exact:true}).click();
 await expect(report(page).getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('15 min');
 await report(page).getByRole('button',{name:'Registrar descanso',exact:true}).click();
 await page.getByLabel('Horas de sueño',{exact:true}).selectOption('8');await page.getByRole('button',{name:'Guardar bienestar →',exact:true}).click();
 await page.getByRole('button',{name:'💎 Abrir mi informe semanal',exact:true}).click();
 await expect(report(page).getByRole('article',{name:'Descanso del periodo',exact:true})).toContainText('1 noche anotada');
 await report(page).getByRole('button',{name:'Registrar una comida',exact:true}).click();
 await page.getByLabel('Nombre de la comida',{exact:true}).fill('Mi comida de prueba');
 await page.getByLabel('Calorías por ración',{exact:true}).fill('250');await closeHelp(page);
 await page.getByLabel('He revisado la comida y las cantidades',{exact:true}).check();await page.getByRole('button',{name:'Confirmar y guardar comida',exact:true}).click();
 await openFeature(page,'Progreso','Mis gráficas');await page.getByRole('button',{name:'💎 Abrir mi informe semanal',exact:true}).click();
 await expect(report(page).getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('250 kcal');
 await expect(report(page).getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('15 min');
 await page.reload();await openWeekly(page);await expect(report(page).getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('250 kcal');
});

test('zero recorded energy differs from missing days and the report fits a 320px screen',async({page})=>{
 await seed(page,{profile:{},history:[meal('zero','2026-11-30',{energyKcal:0})]});await page.setViewportSize({width:320,height:850});await openWeekly(page);
 const region=report(page),figure=region.getByRole('figure',{name:'Evolución semanal de Calorías',exact:true});
 await expect(region.getByRole('article',{name:'Calorías del periodo',exact:true})).toContainText('0 kcal');
 await expect(figure.locator('.weeklyPoint').filter({hasText:'—'})).toHaveCount(6);
 await expect(figure.locator('.weeklyPoint').last()).toHaveAttribute('aria-label','2026-11-30: 0 kcal');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 const table=region.getByRole('region',{name:'Detalle diario del informe',exact:true});await expect(table).toHaveAttribute('tabindex','0');
});
