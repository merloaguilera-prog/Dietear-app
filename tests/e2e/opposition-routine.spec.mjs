import {test,expect} from '@playwright/test';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
async function open(page){
 await page.addInitScript(()=>{if(!localStorage.getItem('oppositions-fixture')){localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));localStorage.setItem('oppositions-fixture','1');}});
 await page.goto('/');await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();await page.getByRole('button',{name:'Oposiciones',exact:true}).click();
 await page.getByText('Mi preparación para oposiciones',{exact:true}).click();
 return page.getByRole('region',{name:'Preparación general para oposiciones',exact:true});
}
test('opposition preparation exposes all four corps, voluntary recovery and a single explicit history entry',async({page})=>{
 const root=await open(page);
 await expect(root.getByRole('combobox',{name:'Cuerpo al que te presentas'}).locator('option')).toHaveCount(4);
 await root.getByRole('combobox',{name:'Cuerpo al que te presentas'}).selectOption('bomberos');
 await root.getByText(/Consultar técnicas generales/).click();await root.getByText('Ascenso de escaleras',{exact:true}).click();
 await expect(root.getByText(/Calienta caminando en llano y comprueba/)).toBeVisible();
 await root.getByRole('button',{name:'Comenzar preparación'}).click();
 await root.getByRole('button',{name:'Completar paso'}).click();
 await root.getByRole('button',{name:'Pausar preparación'}).click();
 await expect(root.getByRole('button',{name:'Continuar cuando esté preparado/a'})).toBeDisabled();
 await root.getByRole('button',{name:'Reanudar preparación'}).click();
 await root.getByRole('button',{name:'Continuar cuando esté preparado/a'}).click();
 await expect(root.getByRole('status')).toContainText('Paso 2');
 await root.getByRole('button',{name:'Terminar por hoy'}).click();
 expect((await saved(page)).history).toEqual([]);
 await root.getByLabel('Minutos realizados').fill('5');
 await root.getByRole('button',{name:'Guardar minutos'}).click();
 await expect.poll(async()=>(await saved(page)).history).toMatchObject([{type:'actividad',value:5,label:'Preparación general · Bomberos · 5 min'}]);
 await expect(root.getByRole('button',{name:'Guardar minutos'})).toBeDisabled();
 await page.setViewportSize({width:320,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
test('improve mode must obtain readiness before beginning',async({page})=>{
 await open(page);await page.getByRole('button',{name:'Mejorar',exact:true}).click();await page.getByText('Mi preparación para oposiciones',{exact:true}).click();
 const root=page.getByRole('region',{name:'Preparación general para oposiciones'});await expect(root.getByRole('button',{name:'Comenzar preparación'})).toBeDisabled();
});
