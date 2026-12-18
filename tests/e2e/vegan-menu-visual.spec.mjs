import {test,expect} from '@playwright/test';

test('vegan menu mobile visual evidence',async({page},testInfo)=>{
 await page.goto('/');
 await page.locator('nav').getByRole('button',{name:'Alimentación',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Todo Dietas/}).click();
 await page.locator('.dietVisualGrid').getByRole('button',{name:/Vegana/}).click();
 const menu=page.getByRole('region',{name:'Libro de recetas: Vegana',exact:true}).locator('.veganMenuIdeas');
 await menu.locator('summary').click();
 const select=menu.getByRole('combobox',{name:'Día del menú vegano'});
 for(const day of ['0','6','11']){
  await select.selectOption(day);
  await expect(menu.locator('li')).toHaveCount(5);
  await expect(menu.locator('li button')).toHaveCount(5);
  await expect(menu).toBeVisible();
  expect(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await testInfo.attach('vegan-day-'+(Number(day)+1),{body:await menu.screenshot({animations:'disabled'}),contentType:'image/png'});
  // The fixed bottom navigation must not intercept the last recipe after scrolling.
  const dinner=menu.locator('li').last().getByRole('button');
  await dinner.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
  await expect(dinner).toBeInViewport({ratio:1});
  await expect.poll(()=>dinner.evaluate(el=>{
   const rect=el.getBoundingClientRect();
   const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
   return hit===el||el.contains(hit);
  })).toBe(true);
  await testInfo.attach('vegan-dinner-reachable-'+(Number(day)+1),{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
 }
 await menu.locator('li').last().getByRole('button').click();
 const card=page.locator('#recipe-receta-52');
 await expect(card).toBeVisible();
 await expect(card.getByRole('heading',{name:'Preparación',exact:true})).toBeVisible();
});
