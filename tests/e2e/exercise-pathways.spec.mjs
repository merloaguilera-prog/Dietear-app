import {test,expect} from '@playwright/test';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
const gallery=page=>page.getByRole('region',{name:'Encuentra tu forma de moverte',exact:true});
async function openActivity(page){await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();}
async function closeHelp(page){const button=page.getByRole('button',{name:'Cerrar ayuda de datos',exact:true});if(await button.isVisible())await button.click();}
async function seed(page,data){await page.addInitScript(data=>{if(localStorage.getItem('exercise-fixture'))return;localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:'2026-11-30T12:00:00Z',data}));localStorage.setItem('exercise-fixture','1');},data);await page.goto('/');await openActivity(page);}
async function speech(page){await page.addInitScript(()=>{
 window.__spoken=[];window.__speechStops=0;
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(utterance){window.__spoken.push({text:utterance.text,rate:utterance.rate});queueMicrotask(()=>utterance.onstart?.());},cancel(){window.__speechStops++;},getVoices(){return [{lang:'es-ES',name:'Prueba'}];}}});
 window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
});}

test('five pathways, mode and seated filter persist while existing activity survives reopening',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 const history=[{id:'old',type:'actividad',date:new Date().toISOString(),value:7,label:'Caminar · 7 min'}];
 await seed(page,{profile:{exerciseLevel:'suave'},history});const root=gallery(page);
 await expect(root.getByRole('group',{name:'Nivel de las guías',exact:true}).getByRole('button')).toHaveCount(5);
 await root.getByRole('button',{name:'Inicial',exact:true}).click();await root.getByRole('button',{name:'Mantener',exact:true}).click();
 await root.getByLabel('Posición de los ejercicios',{exact:true}).selectOption('sentado');await closeHelp(page);
 await expect(root.locator('.exerciseGuideIndex').getByRole('button',{name:'Movilidad de tobillos sentada →',exact:true})).toBeVisible();
 await expect(root.locator('.exerciseGuideIndex').getByRole('button',{name:'Sentarse y levantarse →',exact:true})).toHaveCount(0);
 await expect.poll(async()=>(await saved(page)).profile.exercisePosition).toBe('sentado');expect((await saved(page)).history).toEqual(history);
 await page.reload();await openActivity(page);
 await expect(gallery(page).getByRole('button',{name:'Inicial',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(gallery(page).getByRole('button',{name:'Mantener',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(gallery(page).getByLabel('Posición de los ejercicios',{exact:true})).toHaveValue('sentado');expect((await saved(page)).history).toEqual(history);
 await page.setViewportSize({width:320,height:850});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 expect(errors).toEqual([]);
 await testInfo.attach('ejercicios-sentados',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});
});

test('direct guide access opens below its photograph, focuses instructions and stops speech when closed',async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:testInfo.project.name==='android-layout'?'reduce':'no-preference'});
 await speech(page);await seed(page,{profile:{},history:[]});const root=gallery(page);
 await root.getByRole('button',{name:'Inicial',exact:true}).click();
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Flexiones en la pared →',exact:true}).click();
 const guide=root.getByRole('region',{name:'Guía de Flexiones en la pared',exact:true});await expect(guide).toBeFocused();
 await expect(guide.getByRole('heading',{name:'Flexiones en la pared',exact:true})).toBeInViewport();
 await expect(root.locator('.exerciseGuide')).toHaveCount(1);
 await testInfo.attach('guia-abierta',{body:await page.screenshot(),contentType:'image/png'});
 const reading=guide.getByRole('region',{name:'Lectura de Flexiones en la pared',exact:true});
 await reading.getByLabel('Velocidad de lectura de Flexiones en la pared',{exact:true}).selectOption('2');await closeHelp(page);await reading.getByRole('button',{name:'Escuchar',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.__spoken.at(-1)?.rate)).toBe(2);
 const stops=await page.evaluate(()=>window.__speechStops);
 const strength=root.locator('.exercisePhotoCard').filter({has:page.getByRole('heading',{name:'Fuerza en casa',exact:true})});
 await strength.getByText('Ver 4 movimientos',{exact:true}).click();await expect(guide).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>window.__speechStops)).toBeGreaterThan(stops);expect((await saved(page)).history).toEqual([]);
 await expect.poll(async()=>(await saved(page)).profile.readingRate).toBe(2);
});

test('improve asks about effort, fatigue and discomfort without silently increasing level or saving answers',async({page})=>{
 await seed(page,{profile:{},history:[]});const root=gallery(page);await root.getByRole('button',{name:'Oposiciones',exact:true}).click();
 await expect(root.getByRole('complementary',{name:'Límites de la preparación de oposiciones',exact:true})).toContainText('verificación de convocatorias sigue pendiente');
 await root.getByRole('button',{name:'Mejorar',exact:true}).click();const check=root.getByRole('region',{name:'Antes de aumentar la dificultad',exact:true});
 await expect(check.getByRole('status')).toContainText('Valora las tres preguntas');
 await check.getByLabel('Esfuerzo en tu última práctica',{exact:true}).selectOption('facil');await check.getByLabel('Fatiga actual',{exact:true}).selectOption('recuperada');await check.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('no');await closeHelp(page);
 await expect(check.getByRole('status')).toContainText('No se ha cambiado tu nivel ni tu pauta');
 await check.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('si');await closeHelp(page);await expect(check.getByRole('status')).toContainText('detén el ejercicio');
 expect((await saved(page)).profile.exerciseLevel).toBe('oposiciones');expect((await saved(page)).history).toEqual([]);expect(JSON.stringify((await saved(page)).profile)).not.toContain('discomfort');
 await page.reload();await openActivity(page);await expect(gallery(page).getByLabel('Dolor o mareo al practicar',{exact:true})).toHaveValue('');
 await expect(gallery(page).getByRole('button',{name:'Oposiciones',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('empty filters can be reset and a new floor guide prepares a manual record without inventing activity',async({page})=>{
 await seed(page,{profile:{},history:[]});const root=gallery(page);
 await root.getByLabel('Posición de los ejercicios',{exact:true}).selectOption('suelo');await closeHelp(page);
 await expect(root.locator('.exerciseGuideIndex')).toContainText('No hay guías para esta combinación');await expect(root.locator('.exercisePhotoCard')).toHaveCount(0);
 await root.getByRole('button',{name:'Ver todas las posiciones',exact:true}).click();await root.getByRole('button',{name:'Intermedio',exact:true}).click();
 await root.getByLabel('Posición de los ejercicios',{exact:true}).selectOption('suelo');await closeHelp(page);
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Puente de glúteos →',exact:true}).click();
 await expect(root.getByRole('region',{name:'Guía de Puente de glúteos',exact:true})).toBeFocused();
 await expect(root.locator('.exercisePhotoCard')).toHaveCount(1);expect((await saved(page)).history).toEqual([]);
 await root.getByRole('button',{name:'Registrar minutos realizados →',exact:true}).click();
 await expect(page.locator('.activityLogger select')).toHaveValue('Yoga / movilidad');expect((await saved(page)).history).toEqual([]);
 await page.locator('.activityLogger').getByRole('button',{name:'15 min',exact:true}).click();await page.getByRole('button',{name:'Guardar actividad →',exact:true}).click();
 await expect.poll(async()=>(await saved(page)).history.filter(item=>item.type==='actividad').length).toBe(1);
 expect((await saved(page)).history.find(item=>item.type==='actividad').value).toBe(15);
 await page.getByRole('button',{name:'💎 Abrir mi informe semanal',exact:true}).click();
 await expect(page.getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('15 min');
});


test('one chosen guide opens at a time and returning lets the user switch without recording activity',async({page},testInfo)=>{
 await seed(page,{profile:{},history:[]});const root=gallery(page);
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Movilidad suave sentada →',exact:true}).click();
 const first=root.getByRole('region',{name:'Guía de Movilidad suave sentada',exact:true});await expect(first).toBeFocused();await expect(root.locator('.exerciseGuide')).toHaveCount(1);
 await expect(first.getByRole('heading',{name:'Movilidad suave sentada',exact:true})).toBeInViewport();
 await testInfo.attach('primera-guia',{body:await page.screenshot(),contentType:'image/png'});
 await first.getByRole('button',{name:'← Elegir otra guía',exact:true}).click();
 const choice=root.locator('.exerciseGuideIndex').getByRole('button',{name:'Movilidad suave sentada →',exact:true});await expect(choice).toBeFocused();await expect(choice).toBeInViewport();
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Movilidad de tobillos sentada →',exact:true}).click();
 await expect(root.getByRole('region',{name:'Guía de Movilidad de tobillos sentada',exact:true})).toBeFocused();await expect(root.locator('.exerciseGuide')).toHaveCount(1);
 await expect(first).toHaveCount(0);expect((await saved(page)).history).toEqual([]);
});
