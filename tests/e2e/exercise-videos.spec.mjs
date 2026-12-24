import {test,expect} from '@playwright/test';
test('exercise videos require explicit loading, do not log activity, and close on guide changes',async({page},testInfo)=>{
 const requested=[];
 await page.route('https://www.youtube-nocookie.com/**',route=>{requested.push(route.request().url());return route.fulfill({contentType:'text/html',body:'<p>Reproductor simulado para comprobar la integración</p>'});});
 await page.addInitScript(()=>{if(!localStorage.getItem('exercise-video-fixture')){localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));localStorage.setItem('exercise-video-fixture','1');}});
 await page.goto('/');await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();
 const root=page.getByRole('region',{name:'Encuentra tu forma de moverte',exact:true});
 await root.getByRole('button',{name:'Inicial',exact:true}).click();
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Flexiones en la pared →',exact:true}).click();
 const video=root.getByRole('region',{name:'Vídeo de Flexiones en la pared',exact:true});
 await expect(video.getByRole('link',{name:/Abrir en YouTube/})).toHaveAttribute('href','https://www.youtube.com/watch?v=kmzcmFZ9NyY');
 await expect(root.locator('iframe')).toHaveCount(0);expect(requested).toEqual([]);
 await video.getByRole('button',{name:'Cargar vídeo externo'}).click();
 await expect(root.locator('iframe')).toHaveCount(1);await expect.poll(()=>requested.length).toBe(1);
 await expect(root.locator('iframe')).toHaveAttribute('src',/youtube-nocookie\.com\/embed\/kmzcmFZ9NyY/);
 await page.setViewportSize({width:320,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 await testInfo.attach('video-ejercicio-integracion',{body:await page.screenshot(),contentType:'image/png'});
 await video.getByRole('button',{name:'Cerrar vídeo'}).click();await expect(root.locator('iframe')).toHaveCount(0);
 await video.getByRole('button',{name:'Cargar vídeo externo'}).click();await expect(root.locator('iframe')).toHaveCount(1);
 await root.locator('.exerciseGuideIndex').getByRole('button',{name:'Paseo a tu ritmo →',exact:true}).click();
 await expect(root.locator('iframe')).toHaveCount(0);await expect(root.getByRole('region',{name:'Vídeo de Paseo a tu ritmo'}).getByRole('link',{name:/Ver vídeo en la fuente original/})).toHaveAttribute('href','https://fundaciondelcorazon.com/ejercicio/deportes/1461-caminar-recomendaciones-basicas.html');
 await expect(root.getByRole('region',{name:'Vídeo de Paseo a tu ritmo'}).getByRole('button',{name:'Cargar vídeo externo'})).toHaveCount(0);
 for(const [title,href] of [["Paso lateral con apoyo","https://es.physitrack.com/home-exercise-video/paso-lateral-a-lo-largo-de-un-soporte"],["Postura de la montaña","https://www.youtube.com/watch?v=sRtUvttf3vo"],["Flexión de codos con banda","https://es.physitrack.com/home-exercise-video/flexi%25c3%25b3n-de-codo-bilateral-contra-resistencia--%2528b%25c3%25adceps-braquial%252c-braquiorradial%252c-braquial%2529"]]){
  await root.locator('.exerciseGuideIndex').getByRole('button',{name:title+' →',exact:true}).click();
  const linked=root.getByRole('region',{name:'Vídeo de '+title,exact:true});
  await expect(linked.getByRole('link',{name:/Ver vídeo en la fuente original/})).toHaveAttribute('href',href);
  await expect(linked.getByRole('link',{name:/Ver vídeo en la fuente original/})).toHaveAttribute('rel','noopener noreferrer');
  await expect(linked.getByRole('button',{name:'Cargar vídeo externo'})).toHaveCount(0);
  await expect(root.locator('iframe')).toHaveCount(0);
 }
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2')).data.history)).toEqual([]);
});
