import {test,expect} from '@playwright/test';
import {EXERCISE_VIDEOS,videoUrls} from '../../lib/exercise-videos.mjs';
import {EXERCISE_GUIDES} from '../../lib/exercise-foundation.mjs';

test('all eight external guide embeds have opt-in, a matching source link and no history entry',async({page})=>{
 test.setTimeout(120000);
 const requests=[];await page.route('https://www.youtube-nocookie.com/**',r=>{requests.push(r.request().url());return r.fulfill({contentType:'text/html',body:'<p>Fixture for consent and routing only</p>'});});
 await page.addInitScript(()=>{if(!localStorage.getItem('external-fixture')){localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));localStorage.setItem('external-fixture','1');}});
 await page.goto('/');await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();
 const root=page.getByRole('region',{name:'Encuentra tu forma de moverte',exact:true});
 const labels={suave:'Movilidad suave',inicial:'Inicial',intermedio:'Intermedio',avanzado:'Avanzado',oposiciones:'Oposiciones'};
 const entries=Object.entries(EXERCISE_VIDEOS).filter(([,video])=>video.id);
 expect(entries).toHaveLength(8);
 for(const [id,video] of entries){
  const guide=EXERCISE_GUIDES.find(g=>g.id===id);await root.getByRole('button',{name:labels[guide.levels[0]],exact:true}).click();
  await root.locator('.exerciseGuideIndex').getByRole('button',{name:guide.title+' →',exact:true}).click();
  const region=root.getByRole('region',{name:'Vídeo de '+guide.title,exact:true});const urls=videoUrls(video);
  await expect(region.getByRole('link',{name:/Abrir en YouTube/})).toHaveAttribute('href',urls.watch);
  await expect(root.locator('iframe')).toHaveCount(0);const before=requests.length;
  await region.getByRole('button',{name:'Cargar vídeo externo'}).click();await expect(root.locator('iframe')).toHaveCount(1);
  await expect(region.locator('iframe')).toHaveAttribute('src',urls.embed);await expect.poll(()=>requests.length).toBe(before+1);
  await region.getByRole('button',{name:'Cerrar vídeo'}).click();await expect(root.locator('iframe')).toHaveCount(0);
 }
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2')).data.history)).toEqual([]);
});
