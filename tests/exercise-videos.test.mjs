import test from 'node:test';
import assert from 'node:assert/strict';
import {EXERCISE_GUIDES} from '../lib/exercise-foundation.mjs';
import {EXERCISE_VIDEOS,exerciseVideoFor,videoUrls} from '../lib/exercise-videos.mjs';
test('all twelve guide mappings match real guide IDs; preserve eight existing embeds and four link-only sources',()=>{
 assert.equal(Object.keys(EXERCISE_VIDEOS).length,12);
 assert.deepEqual(Object.keys(EXERCISE_VIDEOS).sort(),EXERCISE_GUIDES.map(g=>g.id).sort());
 let embedded=0,external=0;
 for(const [id,video] of Object.entries(EXERCISE_VIDEOS)){
  assert.ok(EXERCISE_GUIDES.some(g=>g.id===id));assert.ok(video.publisher);
  assert.ok(video.language);
  const {embed,watch}=videoUrls(video);
  if(video.externalUrl){external++;assert.equal(embed,null);assert.equal(watch,video.externalUrl);assert.equal(new URL(watch).protocol,'https:');}
  else{embedded++;assert.equal(new URL(embed).origin,'https://www.youtube-nocookie.com');assert.equal(new URL(watch).origin,'https://www.youtube.com');assert.equal(new URL(embed).searchParams.get('autoplay'),'0');}
 }
 assert.equal(embedded,8);assert.equal(external,4);assert.equal(exerciseVideoFor('no-existe'),null);assert.equal(exerciseVideoFor('__proto__'),null);
});
test('seated chapters have explicit bounds and external fallback at correct start',()=>{
 const chapters=['movilidad-sentada','tobillos-sentada','apertura-pecho'].map(exerciseVideoFor);
 assert.equal(new Set(chapters.map(v=>v.start)).size,3);
 for(const v of chapters){assert.ok(v.end>v.start);const {embed,watch}=videoUrls(v);assert.equal(new URL(embed).searchParams.get('end'),String(v.end));assert.equal(new URL(watch).searchParams.get('t'),v.start+'s');}
 assert.throws(()=>videoUrls({id:'https://other.invalid'}),TypeError);
});

test('link-only sources never load iframe and reject insecure or untrusted origins',()=>{
 for(const id of ['paseo-comodo','paso-lateral','montana','flexion-codos-banda'])assert.equal(videoUrls(exerciseVideoFor(id)).embed,null);
 for(const externalUrl of ['http://es.physitrack.com/example','https://evil.invalid/example','javascript:alert(1)','https://user@es.physitrack.com/example'])assert.throws(()=>videoUrls({externalUrl}),TypeError);
});
