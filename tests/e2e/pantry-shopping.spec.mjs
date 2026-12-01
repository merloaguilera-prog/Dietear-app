import {test,expect} from '@playwright/test';
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data);
const nav=(page,name)=>page.locator('nav').getByRole('button',{name,exact:true});
async function closeHelp(page){const close=page.getByRole('button',{name:'Cerrar ayuda de datos'});if(await close.isVisible())await close.click();}
async function openFeature(page,feature){await closeHelp(page);await nav(page,'Alimentación').click();await page.locator('.featureGrid').getByRole('button',{name:new RegExp(feature)}).click();}
async function seed(page,data,legacyDates={}){
 await page.clock.install({time:new Date('2026-11-30T12:00:00')});
 await page.addInitScript(({data,legacyDates})=>{
  if(localStorage.getItem('pantry-fixture'))return;
  localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:'2026-11-30T12:00:00Z',data}));
  localStorage.setItem('dietear-expiry-dates',JSON.stringify(legacyDates));
  localStorage.setItem('pantry-fixture','seeded');
 },{data,legacyDates});
 await page.goto('/');
}
const rice={id:'rice',name:'Arroz',qty:200,unit:'g',expiryDate:'2026-11-30',dateType:'useBy'};
const purchase={text:'Arroz',qty:600,unit:'g',days:['LUN'],done:false};

test('pantry migrates legacy dates and persists independent quantities and dates for duplicate products',async({page},testInfo)=>{
 await seed(page,{fridge:[{name:'Arroz'}],profile:{}},{arroz:'2026-11-30'});
 await openFeature(page,'Mi Nevera');
 const first=page.getByRole('group',{name:'Arroz · envase 1',exact:true});
 await expect(first.getByText('Confirma el tipo de fecha',{exact:true})).toBeVisible();
 await first.getByLabel('Tipo de fecha de Arroz · envase 1',{exact:true}).selectOption('useBy');
 await first.getByLabel('Cantidad de Arroz · envase 1',{exact:true}).fill('0,2');
 await first.getByLabel('Unidad de Arroz · envase 1',{exact:true}).selectOption('kg');
 await closeHelp(page);
 await page.getByLabel('Alimento para Mi Nevera',{exact:true}).fill('Arroz');
 await page.locator('.fridgeAdd').getByRole('button',{name:'＋ Añadir',exact:true}).click();
 const second=page.getByRole('group',{name:'Arroz · envase 2',exact:true});
 await second.getByLabel('Cantidad de Arroz · envase 2',{exact:true}).fill('300');
 await second.getByLabel('Tipo de fecha de Arroz · envase 2',{exact:true}).selectOption('bestBefore');
 await second.getByLabel('Fecha de Arroz · envase 2',{exact:true}).fill('2026-12-10');
 await closeHelp(page);
 await expect.poll(async()=>(await saved(page)).fridge[1]?.expiryDate).toBe('2026-12-10');
 const ids=(await saved(page)).fridge.map(item=>item.id);expect(new Set(ids).size).toBe(2);
 await page.reload();await openFeature(page,'Mi Nevera');
 await expect(first.getByLabel('Cantidad de Arroz · envase 1',{exact:true})).toHaveValue('0,2');
 await expect(second.getByLabel('Fecha de Arroz · envase 2',{exact:true})).toHaveValue('2026-12-10');
 expect((await saved(page)).fridge.map(item=>item.id)).toEqual(ids);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-expiry-dates')))).toEqual({arroz:'2026-11-30'});
 await page.setViewportSize({width:320,height:800});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 await testInfo.attach('nevera-envases',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});
});

test('expired use-by food cannot supply recipe suggestions; best-before requires an explicit review',async({page})=>{
 await seed(page,{fridge:[{id:'tomato',name:'Tomate',qty:200,unit:'g',expiryDate:'2026-11-29',dateType:'useBy'}],profile:{}});
 await openFeature(page,'Mi Nevera');
 const group=page.getByRole('group',{name:'Tomate · envase 1',exact:true});
 await expect(group.getByText('Caducidad superada: no utilizar',{exact:true})).toBeVisible();
 await expect(page.locator('.fridgeIdeaGrid article')).toHaveCount(0);
 await group.getByLabel('Tipo de fecha de Tomate · envase 1',{exact:true}).selectOption('bestBefore');
 await expect(page.locator('.fridgeIdeaGrid article')).toHaveCount(0);
 await group.getByRole('checkbox').check();
 await expect(page.locator('.fridgeIdeaGrid article').first()).toBeVisible();
 await group.getByLabel('Tipo de fecha de Tomate · envase 1',{exact:true}).selectOption('useBy');
 await expect(page.locator('.fridgeIdeaGrid article')).toHaveCount(0);
 await expect.poll(async()=>(await saved(page)).fridge[0].bestBeforeChecked).toBe(false);
});

test('budget stays partial until every purchase price matches its current quantity and buying preserves the quote',async({page},testInfo)=>{
 await seed(page,{fridge:[rice],shopping:[{...purchase,estimatedPrice:'6'},{text:'Leche sin lactosa',qty:1,unit:'l',done:false}],profile:{shoppingBudget:'40'}});
 await openFeature(page,'Mi Compra');
 const budget=page.getByRole('region',{name:'Presupuesto de la compra',exact:true});
 await expect(budget).toContainText('Subtotal conocido:');await expect(budget).toContainText('6,00');
 await expect(budget).not.toContainText('Margen estimado');
 await page.getByText('Añadir precios estimados',{exact:true}).click();
 await page.getByLabel('Precio estimado de Leche sin lactosa',{exact:true}).fill('2,50');await closeHelp(page);
 await expect(budget).toContainText('Estimación completa:');await expect(budget).toContainText('8,50');
 await page.getByRole('button',{name:'🧊 Descontar cantidades de Mi Nevera',exact:true}).click();
 await expect(budget).not.toContainText('Margen estimado');
 const row=page.locator('.shoppingRow').filter({hasText:'Arroz'});
 await expect(row).toContainText('400 g');
 await expect(page.getByLabel('Precio estimado de Arroz',{exact:true})).toHaveValue('');
 await page.getByLabel('Precio estimado de Arroz',{exact:true}).fill('4');await closeHelp(page);
 await expect(budget).toContainText('6,50');await expect(budget).toContainText('33,50');
 await row.locator('button').first().click();
 await expect.poll(async()=>(await saved(page)).shopping[0].done).toBe(true);
 expect((await saved(page)).shopping[0]).toMatchObject({qty:600,purchaseQty:400,estimatedPrice:'4',priceForQty:400});
 await expect(row).toContainText('400 g');await expect(budget).toContainText('6,50');
 await page.reload();await openFeature(page,'Mi Compra');await expect(budget).toContainText('6,50');
 await testInfo.attach('compra-presupuesto',{body:await page.screenshot({fullPage:true}),contentType:'image/png'});
});

test('midnight expiry restores the purchase quantity and invalidates the previous price without losing data',async({page})=>{
 await seed(page,{fridge:[rice],shopping:[{...purchase,estimatedPrice:'4',priceForQty:400,priceForUnit:'g'}],profile:{shoppingBudget:'40',shoppingUsePantry:true}});
 await openFeature(page,'Mi Compra');
 const row=page.locator('.shoppingRow').filter({hasText:'Arroz'});
 const budget=page.getByRole('region',{name:'Presupuesto de la compra',exact:true});
 await expect(row).toContainText('400 g');await expect(budget).toContainText('Estimación completa:');
 await page.clock.fastForward(24*60*60*1000);
 await expect(row).toContainText('600 g');await expect(budget).toContainText('Subtotal conocido:');await expect(budget).not.toContainText('Margen estimado');
 expect((await saved(page)).shopping[0].estimatedPrice).toBe('4');
 await openFeature(page,'Mi Nevera');await expect(page.getByText('Caducidad superada: no utilizar',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Retirar Arroz · envase 1',exact:true}).click();
 await expect.poll(async()=>(await saved(page)).fridge.length).toBe(0);
 expect((await saved(page)).shopping[0].qty).toBe(600);
 await openFeature(page,'Mi Compra');await expect(row).toContainText('600 g');
});
