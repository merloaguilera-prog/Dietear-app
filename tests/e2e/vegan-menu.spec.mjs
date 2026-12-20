import {test,expect} from '@playwright/test';

test('vegan twelve-day ideas open an existing recipe without automatically writing a plan',async({page})=>{
 await page.goto('/');
 await page.locator('nav').getByRole('button',{name:'Alimentación',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Todo Dietas/}).click();
 await page.locator('.dietVisualGrid').getByRole('button',{name:/Vegana/}).click();
 const book=page.getByRole('region',{name:'Libro de recetas: Vegana',exact:true});
 await expect(book.locator('.recipeIdea')).toHaveCount(20);
 const menu=book.locator('.veganMenuIdeas');
 await menu.locator('summary').click();
 const select=menu.getByRole('combobox',{name:'Día del menú vegano'});
 await expect(select.locator('option')).toHaveCount(12);
 await expect(menu.locator('li')).toHaveCount(5);
 await select.selectOption('6');
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 await menu.getByRole('button',{name:/Berenjena asada con lentejas y tomate/}).click();
 const card=book.locator('#recipe-receta-69');
 await expect(card).toBeVisible();
 await expect(card.getByRole('heading',{name:'Preparación',exact:true})).toBeVisible();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 expect(after).toEqual(before);
});
