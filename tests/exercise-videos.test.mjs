import test from 'node:test';
import assert from 'node:assert/strict';
import {EXERCISE_GUIDES} from '../lib/exercise-foundation.mjs';
import {EXERCISE_VIDEOS,exerciseVideoFor,videoUrls} from '../lib/exercise-videos.mjs';
test('eight curated guide mappings match actual guide IDs; missing videos stay pending',()=>{
 assert.equal(Object.keys(EXERCISE_VIDEOS).length,8);
 for(const [id,video] of Object.entries(EXERCISE_VIDEOS)){
  assert.ok(EXERCISE_GUIDES.some(g=>g.id===id));assert.ok(video.publisher);
  assert.ok(['español','inglés'].includes(video.language));
  const {embed,watch}=videoUrls(video);assert.equal(new URL(embed).origin,'https://www.youtube-nocookie.com');assert.equal(new URL(watch).origin,'https://www.youtube.com');
  assert.equal(new URL(embed).searchParams.get('autoplay'),'0');
 }
 assert.equal(exerciseVideoFor('paseo-comodo'),null);assert.equal(exerciseVideoFor('__proto__'),null);
});
test('seated chapters have explicit bounds and external fallback at correct start',()=>{
 const chapters=['movilidad-sentada','tobillos-sentada','apertura-pecho'].map(exerciseVideoFor);
 assert.equal(new Set(chapters.map(v=>v.start)).size,3);
 for(const v of chapters){assert.ok(v.end>v.start);const {embed,watch}=videoUrls(v);assert.equal(new URL(embed).searchParams.get('end'),String(v.end));assert.equal(new URL(watch).searchParams.get('t'),v.start+'s');}
 assert.throws(()=>videoUrls({id:'https://other.invalid'}),TypeError);
});
