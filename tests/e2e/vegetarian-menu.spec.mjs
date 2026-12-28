import {test,expect} from '@playwright/test';

test('vegetarian twelve-day ideas show distinct recipes, open existing cards, and leave the plan unchanged',async({page},testInfo)=>{
 await page.goto('/');
 await page.locator('nav').getByRole('button',{name:'Alimentación',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Todo Dietas/}).click();
 await page.locator('.dietVisualGrid').getByRole('button',{name:/Vegetariana/}).click();
 const book=page.getByRole('region',{name:'Libro de recetas: Vegetariana',exact:true});
 await expect(book.locator('.recipeIdea')).toHaveCount(20);
 const menu=book.locator('.vegetarianMenuIdeas');
 await menu.locator('summary').click();
 const select=menu.getByRole('combobox',{name:'Día del menú vegetariano'});
 await expect(select.locator('option')).toHaveCount(12);
 const names=[];
 for(let day=0;day<12;day++){
  await select.selectOption(String(day));
  await expect(menu.locator('li')).toHaveCount(5);
  await expect(menu.locator('li button')).toHaveCount(5);
  names.push(...await menu.locator('li button').allTextContents());
  if([0,6,11].includes(day)){
   expect(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   await testInfo.attach('vegetarian-day-'+(day+1),{body:await menu.screenshot({animations:'disabled'}),contentType:'image/png'});
   const dinner=menu.locator('li').last().getByRole('button');
   await dinner.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
   await expect(dinner).toBeInViewport({ratio:1});
   await expect.poll(()=>dinner.evaluate(el=>{
    const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return hit===el||el.contains(hit);
   })).toBe(true);
  }
 }
 expect(new Set(names).size).toBe(60);
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 await menu.locator('li').last().getByRole('button').click();
 const card=book.locator('#recipe-receta-74');
 await expect(card).toBeVisible();
 await expect(card.getByRole('heading',{name:'Preparación',exact:true})).toBeVisible();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2'))?.data?.planner);
 expect(after).toEqual(before);
});
