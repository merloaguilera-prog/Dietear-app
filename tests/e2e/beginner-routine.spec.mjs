import {test,expect} from '@playwright/test';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
async function openActivity(page){
 await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();
}
async function closeHelp(page){const close=page.getByRole('button',{name:'Cerrar ayuda de datos',exact:true});if(await close.isVisible())await close.click();}
async function seed(page){
 await page.addInitScript(()=>{if(localStorage.getItem('beginner-fixture'))return;
  localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));
  localStorage.setItem('beginner-fixture','1');
 });
 await page.goto('/');await openActivity(page);
 await page.getByRole('button',{name:'Inicial',exact:true}).click();
 await page.getByText('Mi primera rutina de principiante',{exact:true}).click();
}
test('beginner routine is reachable, pauses, loads video only on request, and saves once with its own label',async({page},testInfo)=>{
 test.setTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const requests=[];await page.route('https://www.youtube-nocookie.com/**',r=>{requests.push(r.request().url());return r.fulfill({contentType:'text/html',body:'<p>Fixture</p>'});});
 await seed(page);
 const root=page.getByRole('region',{name:'Primera rutina de principiante',exact:true});
 await expect(root.getByRole('combobox',{name:'Sesión de principiante'}).locator('option')).toHaveCount(3);
 await root.getByLabel('Descanso entre pasos').selectOption('30');await closeHelp(page);await page.clock.install();
 await root.getByRole('button',{name:'Comenzar rutina',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Marcha suave en el sitio'})).toBeVisible();
 await root.getByRole('button',{name:'Completar paso',exact:true}).click();
 await expect(root.getByRole('button',{name:'Continuar',exact:true})).toBeDisabled();
 await page.clock.runFor(5000);
 await root.getByRole('button',{name:'Pausar rutina',exact:true}).click();
 const paused=await root.getByRole('timer').innerText();await page.clock.fastForward(60000);
 await expect(root.getByRole('timer')).toHaveText(paused);
 await root.getByRole('button',{name:'Reanudar rutina',exact:true}).click();await page.clock.runFor(31000);
 await expect(root.getByRole('button',{name:'Continuar',exact:true})).toBeEnabled();
 await root.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Sentarse y levantarse'})).toBeVisible();
 expect(requests).toEqual([]);await root.getByRole('button',{name:'Cargar vídeo externo',exact:true}).click();
 await expect.poll(()=>requests.length).toBe(1);
 await root.getByRole('button',{name:'Pausar rutina',exact:true}).click();
 await expect(root.locator('iframe')).toHaveCount(0);
 await root.getByRole('button',{name:'Terminar por hoy',exact:true}).click();
 await expect(root.getByRole('heading',{name:'Sesión terminada'})).toBeVisible();
 expect((await saved(page)).history).toEqual([]);
 await root.getByLabel('Minutos realizados').fill('4,5');await closeHelp(page);
 await root.getByRole('button',{name:'Guardar minutos',exact:true}).click();
 await expect.poll(async()=>(await saved(page)).history).toMatchObject([{type:'actividad',value:4.5,label:'Rutina de principiante · 4.5 min'}]);
 await expect(root.getByRole('button',{name:'Guardar minutos',exact:true})).toBeDisabled();
 await page.setViewportSize({width:320,height:850});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 await testInfo.attach('principiante-sesion',{body:await page.screenshot(),contentType:'image/png'});
 await page.reload();await expect.poll(async()=>(await saved(page)).history).toMatchObject([{type:'actividad',value:4.5}]);
 expect(errors).toEqual([]);
});
test('beginner Improve mode blocks start when the readiness check is incomplete or painful',async({page})=>{
 await seed(page);
 await page.getByRole('button',{name:'Mejorar',exact:true}).click();
 await page.getByText('Mi primera rutina de principiante',{exact:true}).click();
 const root=page.getByRole('region',{name:'Primera rutina de principiante',exact:true});
 await expect(root.getByRole('button',{name:'Comenzar rutina',exact:true})).toBeDisabled();
 await page.getByLabel('Esfuerzo en tu última práctica',{exact:true}).selectOption('facil');await closeHelp(page);
 await page.getByLabel('Fatiga actual',{exact:true}).selectOption('recuperada');await closeHelp(page);
 await page.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('si');await closeHelp(page);
 await expect(root.getByRole('button',{name:'Comenzar rutina',exact:true})).toBeDisabled();
 await page.getByLabel('Dolor o mareo al practicar',{exact:true}).selectOption('no');await closeHelp(page);
 await expect(root.getByRole('button',{name:'Comenzar rutina',exact:true})).toBeEnabled();
 expect((await saved(page)).history).toEqual([]);
});
