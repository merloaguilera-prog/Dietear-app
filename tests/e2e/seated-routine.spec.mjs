import {test,expect} from '@playwright/test';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
const routine=page=>page.getByRole('region',{name:'Rutina de movilidad sentada',exact:true});
async function openActivity(page){await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();}
async function closeHelp(page){const close=page.getByRole('button',{name:'Cerrar ayuda de datos',exact:true});if(await close.isVisible())await close.click();}
async function openRoutine(page){await page.getByText('Mi rutina sentada · movilidad suave',{exact:true}).click();}
async function seed(page){
 await page.addInitScript(()=>{
  if(localStorage.getItem('seated-fixture'))return;
  localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));
  localStorage.setItem('seated-fixture','1');
 });
 await page.goto('/');await openActivity(page);await openRoutine(page);
}

test('seated settings and weekly days persist with no automatic activity and fit a narrow screen',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await seed(page);const root=routine(page);
 await root.getByLabel('Repeticiones por movimiento',{exact:true}).selectOption('1');await closeHelp(page);
 await root.getByLabel('Descanso entre movimientos',{exact:true}).selectOption('90');await closeHelp(page);
 await root.getByLabel('Lunes',{exact:true}).check();await closeHelp(page);await root.getByLabel('Jueves',{exact:true}).check();await closeHelp(page);
 await expect.poll(async()=>(await saved(page)).profile.mobilityPlan).toEqual({repetitions:1,restSeconds:90,days:[0,3]});
 expect((await saved(page)).history).toEqual([]);
 await page.reload();await openActivity(page);await openRoutine(page);
 await expect(routine(page).getByLabel('Repeticiones por movimiento',{exact:true})).toHaveValue('1');
 await expect(routine(page).getByLabel('Descanso entre movimientos',{exact:true})).toHaveValue('90');
 await expect(routine(page).getByLabel('Jueves',{exact:true})).toBeChecked();
 await page.setViewportSize({width:320,height:850});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 expect(errors).toEqual([]);await testInfo.attach('rutina-sentada-configuracion',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});
 await page.getByLabel('Posición de los ejercicios',{exact:true}).selectOption('suelo');await closeHelp(page);await expect(routine(page)).toHaveCount(0);
 expect((await saved(page)).history).toEqual([]);
});

test('rest pauses in the background, can be extended and never advances a movement on its own',async({page})=>{
 await seed(page);await page.clock.install();const root=routine(page);
 await root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true}).click();
 await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Movilidad suave sentada',exact:true})).toBeFocused();
 await root.getByRole('button',{name:'Pasar al descanso',exact:true}).click();
 await page.clock.runFor(5000);const before=Number((await root.getByRole('timer').innerText()).replace(' s',''));
 expect(before).toBeLessThanOrEqual(56);expect(before).toBeGreaterThanOrEqual(54);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(root.getByRole('status')).toContainText('Rutina en pausa');const paused=await root.getByRole('timer').innerText();
 await page.clock.fastForward(120000);await expect(root.getByRole('timer')).toHaveText(paused);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
 await root.getByRole('button',{name:'Añadir 30 segundos de descanso',exact:true}).click();
 expect(Number((await root.getByRole('timer').innerText()).replace(' s',''))).toBe(Number(paused.replace(' s',''))+30);
 await root.getByRole('button',{name:'Reanudar rutina',exact:true}).click();await page.clock.fastForward(120000);
 await expect(root.getByRole('timer')).toHaveText('0 s');await expect(root.getByRole('heading',{name:'Descansa a tu ritmo',exact:true})).toBeVisible();
 await root.getByRole('button',{name:'Continuar cuando esté preparado/a',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Movilidad de tobillos sentada',exact:true})).toBeFocused();
 expect((await saved(page)).history).toEqual([]);
 await page.locator('nav').getByRole('button',{name:'Hoy',exact:true}).click();await openActivity(page);await openRoutine(page);
 await expect(routine(page).getByRole('button',{name:'Comenzar mi rutina sentada',exact:true})).toBeVisible();expect((await saved(page)).history).toEqual([]);
});

test('a partial session saves only explicitly confirmed minutes once and reaches the weekly report',async({page})=>{
 await seed(page);const root=routine(page);
 await root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true}).click();
 await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 await root.getByRole('button',{name:'Terminar por hoy',exact:true}).click();
 expect((await saved(page)).history).toEqual([]);
 await root.getByRole('button',{name:'Guardar minutos realizados',exact:true}).click();
 await expect(root.getByRole('status')).toContainText('Indica entre 0,5 y 60 minutos');
 await root.getByLabel('Minutos realizados',{exact:true}).fill('3,5');await closeHelp(page);
 await root.getByRole('button',{name:'Guardar minutos realizados',exact:true}).click();
 await expect(root.getByRole('button',{name:'Actividad guardada',exact:true})).toBeDisabled();
 await expect.poll(async()=>(await saved(page)).history.length).toBe(1);
 expect((await saved(page)).history[0]).toMatchObject({type:'actividad',value:3.5,label:'Movilidad suave sentada · 3.5 min'});
 await page.reload();await openActivity(page);expect((await saved(page)).history).toHaveLength(1);
 await page.getByRole('button',{name:'💎 Abrir mi informe semanal',exact:true}).click();
 await expect(page.getByRole('article',{name:'Actividad anotada del periodo',exact:true})).toContainText('3,5 min');
});

test('improving requires reviewing readiness and leaving the selected level never saves a session',async({page})=>{
 await seed(page);await page.getByRole('button',{name:'Mejorar',exact:true}).click();await openRoutine(page);
 const root=routine(page),start=root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true});await expect(start).toBeDisabled();
 const check=page.getByRole('region',{name:'Antes de aumentar la dificultad',exact:true});
 await check.getByLabel('Esfuerzo en tu última práctica',{exact:true}).selectOption('facil');await closeHelp(page);
 await check.getByLabel('Fatiga actual',{exact:true}).selectOption('recuperada');await closeHelp(page);
 await check.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('no');await closeHelp(page);await expect(start).toBeEnabled();
 await start.click();await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 await check.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('si');await closeHelp(page);
 await expect(root.getByRole('status')).toContainText('Rutina en pausa');await expect(root.getByRole('button',{name:'Reanudar rutina',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Inicial',exact:true}).click();await expect(routine(page)).toHaveCount(0);
 expect((await saved(page)).history).toEqual([]);expect((await saved(page)).profile.exerciseLevel).toBe('inicial');
});

test('a complete seated routine includes recovery and leaves recording voluntary',async({page})=>{
 await seed(page);const root=routine(page);
 await root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true}).click();
 await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 for(const name of ['Movilidad suave sentada','Movilidad de tobillos sentada','Apertura suave del pecho']){
  await expect(root.getByRole('heading',{name,exact:true})).toBeFocused();
  await root.getByRole('button',{name:'Pasar al descanso',exact:true}).click();
  await root.getByRole('button',{name:'Continuar cuando esté preparado/a',exact:true}).click();
 }
 await expect(root.getByRole('heading',{name:'Termina con calma',exact:true})).toBeFocused();
 await root.getByRole('button',{name:'Completar rutina',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Has terminado por hoy',exact:true})).toBeFocused();
 await expect(root.getByLabel('Minutos realizados',{exact:true})).toHaveValue('');
 expect((await saved(page)).history).toEqual([]);expect((await saved(page)).profile.exerciseLevel||'suave').toBe('suave');
});

test('ankle-only routine shows the matching demonstration and completes independently',async({page})=>{
 await seed(page);
 const root=routine(page);
 await root.getByLabel('Sesión sentada',{exact:true}).selectOption('tobillos');await closeHelp(page);
 await root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true}).click();
 await expect(root.getByLabel('Sesión sentada',{exact:true})).toBeDisabled();
 await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Movilidad de tobillos sentada'})).toBeVisible();
 await expect(root.getByRole('link',{name:/Ver vídeo de tobillos/})).toHaveAttribute('href',/t=710s$/);
 await expect(root.getByRole('img',{name:'Punta del pie hacia arriba y hacia abajo'})).toBeVisible();
 const player=root.locator('iframe[title="Vídeo de tobillos"]');
 await expect(player).toHaveCount(0);
 await page.route('https://www.youtube-nocookie.com/**',route=>route.fulfill({body:'Video fixture'}));
 await root.getByRole('button',{name:'Cargar vídeo de tobillos (YouTube)',exact:true}).click();
 await expect(player).toHaveAttribute('src',/embed\/bAsTJg24gck\?start=710$/);
 await root.getByRole('button',{name:'Pausar rutina',exact:true}).click();
 await expect(player).toHaveCount(0);
 await root.getByRole('button',{name:'Reanudar rutina',exact:true}).click();
 await expect(player).toHaveCount(0);
 await root.getByRole('button',{name:'Cargar vídeo de tobillos (YouTube)',exact:true}).click();
 await expect(player).toHaveCount(1);

 await root.getByRole('button',{name:'Pasar al descanso',exact:true}).click();
 await expect(player).toHaveCount(0);
 await root.getByRole('button',{name:'Continuar cuando esté preparado/a',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Termina con calma'})).toBeVisible();
 await root.getByRole('button',{name:'Completar rutina',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Has terminado por hoy'})).toBeVisible();
 expect((await saved(page)).history).toEqual([]);
});

test('six-movement mobility session shows a guide at every stage and saves only confirmed minutes',async({page})=>{
 await seed(page);
 const root=routine(page);
 await root.getByLabel('Sesión sentada',{exact:true}).selectOption('variada');
 await closeHelp(page);
 await root.getByRole('button',{name:'Comenzar mi rutina sentada',exact:true}).click();
 await root.getByRole('button',{name:'Estoy preparado/a',exact:true}).click();
 for(const movement of ['hombros','tobillos','extensión de rodilla','marcha sentada','giro del tronco','apertura del pecho']){
  await expect(root.getByRole('img')).toHaveCount(1);
  await expect(root.getByRole('button',{name:'Cargar vídeo de '+movement+' (YouTube)',exact:true})).toBeVisible();
  await root.getByRole('button',{name:'Pasar al descanso',exact:true}).click();
  await root.getByRole('button',{name:'Continuar cuando esté preparado/a',exact:true}).click();
 }
 await root.getByRole('button',{name:'Completar rutina',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Has terminado por hoy',exact:true})).toBeVisible();
 await expect(root.locator('iframe')).toHaveCount(0);
 expect((await saved(page)).history).toEqual([]);
 await root.getByLabel('Minutos realizados',{exact:true}).fill('4,5');
 await closeHelp(page);
 await root.getByRole('button',{name:'Guardar minutos realizados',exact:true}).click();
 await expect.poll(async()=>(await saved(page)).history).toMatchObject([{type:'actividad',value:4.5}]);
 await page.reload();
 await expect.poll(async()=>(await saved(page)).history).toMatchObject([{type:'actividad',value:4.5}]);
});
