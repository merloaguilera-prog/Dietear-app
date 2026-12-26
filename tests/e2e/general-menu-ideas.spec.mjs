import {test,expect} from '@playwright/test';

test('Mediterranean general ideas open an existing recipe and keep the saved agenda untouched',async({page},testInfo)=>{
 await page.goto('/');
 await page.locator('nav').getByRole('button',{name:'Alimentación',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Todo Dietas/}).click();
 await page.locator('.dietVisualGrid').getByRole('button',{name:/Mediterránea/}).click();
 const book=page.getByRole('region',{name:'Libro de recetas: Mediterránea',exact:true});
 const menu=book.locator('.generalMenuIdeas');
 await menu.locator('summary').click();
 const select=menu.getByRole('combobox',{name:'Día de las ideas'});
 await expect(select.locator('option')).toHaveCount(12);
 for(const day of ['0','6','11']){
  await select.selectOption(day);
  await expect(menu.locator('li button')).toHaveCount(5);
  expect(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await testInfo.attach('mediterranean-ideas-day-'+(Number(day)+1),{body:await menu.screenshot({animations:'disabled'}),contentType:'image/png'});
 }
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 await menu.locator('li').last().getByRole('button').click();
 const card=book.locator('#recipe-receta-54');
 await expect(card).toBeVisible();
 await expect(card.getByRole('heading',{name:'Preparación',exact:true})).toBeVisible();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 expect(after).toEqual(before);
});

test('ingredient-screened gluten ideas clearly disclose limits and show twelve days',async({page})=>{
 await page.goto('/');
 await page.locator('nav').getByRole('button',{name:'Alimentación',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Crear mi dieta/}).click();
 await page.locator('.createDietChoices').getByRole('button',{name:/Sin gluten/i}).click();
 const book=page.getByRole('region',{name:'Libro de recetas: Sin gluten',exact:true});
 const menu=book.locator('.generalMenuIdeas');
 await menu.locator('summary').click();
 await expect(menu.getByText('Cribado orientativo, no certificación.')).toBeVisible();
 const select=menu.getByRole('combobox',{name:'Día de las ideas'});
 await expect(select.locator('option')).toHaveCount(12);
 await select.selectOption('11');
 await expect(menu.locator('li button')).toHaveCount(5);
});
