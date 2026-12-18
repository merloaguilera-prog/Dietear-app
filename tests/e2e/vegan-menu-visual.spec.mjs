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
 }
});
