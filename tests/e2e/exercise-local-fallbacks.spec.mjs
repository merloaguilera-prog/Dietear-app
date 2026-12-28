import {test,expect} from '@playwright/test';
import {EXERCISE_VIDEOS} from '../../lib/exercise-videos.mjs';
import {EXERCISE_GUIDES} from '../../lib/exercise-foundation.mjs';

test('eight formerly external-only guides play their own native videos without third-party traffic',async({page},testInfo)=>{
 test.setTimeout(180000);
 const remote=[];await page.route('https://www.youtube-nocookie.com/**',r=>{remote.push(r.request().url());return r.fulfill({contentType:'text/html',body:'<p>Reproductor simulado; reproducción externa no validada</p>'});});
 await page.addInitScript(()=>{if(!localStorage.getItem('fallback-fixture')){localStorage.setItem('dietear-state-v2',JSON.stringify({version:2,savedAt:new Date().toISOString(),data:{profile:{},history:[]}}));localStorage.setItem('fallback-fixture','1');}});
 await page.goto('/');await page.locator('nav').getByRole('button',{name:'Progreso',exact:true}).click();
 await page.locator('.featureGrid').getByRole('button',{name:/Pasos y actividad/}).click();
 const root=page.getByRole('region',{name:'Encuentra tu forma de moverte',exact:true});
 const labels={suave:'Movilidad suave',inicial:'Inicial',intermedio:'Intermedio',avanzado:'Avanzado',oposiciones:'Oposiciones'};
 const entries=Object.entries(EXERCISE_VIDEOS).filter(([,v])=>v.id);
 expect(entries).toHaveLength(8);
 for(const [id] of entries){
  const guide=EXERCISE_GUIDES.find(g=>g.id===id);
  await root.getByRole('button',{name:labels[guide.levels[0]],exact:true}).click();
  await root.locator('.exerciseGuideIndex').getByRole('button',{name:guide.title+' →',exact:true}).click();
  const region=root.getByRole('region',{name:'Vídeo de '+guide.title,exact:true});
  await expect(root.locator('iframe')).toHaveCount(0);await expect(root.locator('video')).toHaveCount(0);
  await region.getByRole('button',{name:'Cargar demostración',exact:true}).click();
  const player=region.locator('video');await expect(player.locator('source').first()).toHaveAttribute('src','/exercise-videos/'+id+'.mp4');
  await expect.poll(()=>player.evaluate(el=>el.readyState),{timeout:15000}).toBeGreaterThanOrEqual(1);
  await player.evaluate(el=>el.play());await expect.poll(()=>player.evaluate(el=>el.currentTime),{timeout:10000}).toBeGreaterThan(.2);
  expect(remote).toEqual([]);await expect(root.locator('iframe')).toHaveCount(0);
  await region.getByRole('button',{name:'Cerrar demostración',exact:true}).click();await expect(root.locator('video')).toHaveCount(0);
 }
 // Test the fallback path from an opt-in third-party player to a working native clip.
 const guide=EXERCISE_GUIDES.find(g=>g.id==='flexion-pared');
 await root.getByRole('button',{name:'Inicial',exact:true}).click();await root.locator('.exerciseGuideIndex').getByRole('button',{name:guide.title+' →',exact:true}).click();
 const region=root.getByRole('region',{name:'Vídeo de '+guide.title,exact:true});
 await region.getByRole('button',{name:'Cargar vídeo externo',exact:true}).click();await expect(root.locator('iframe')).toHaveCount(1);await expect.poll(()=>remote.length).toBe(1);
 await region.getByRole('button',{name:'Cargar demostración',exact:true}).click();await expect(root.locator('iframe')).toHaveCount(0);
 const player=region.locator('video');await expect.poll(()=>player.evaluate(el=>el.readyState),{timeout:15000}).toBeGreaterThanOrEqual(1);
 await player.evaluate(el=>el.play());await expect.poll(()=>player.evaluate(el=>el.currentTime),{timeout:10000}).toBeGreaterThan(.2);
 await testInfo.attach('video-propio-alternativa',{body:await page.screenshot(),contentType:'image/png'});
 await region.getByRole('button',{name:'Cerrar demostración',exact:true}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('dietear-state-v2')).data.history)).toEqual([]);
});

