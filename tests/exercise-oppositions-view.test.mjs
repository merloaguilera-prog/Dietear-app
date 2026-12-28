import test from 'node:test';
import assert from 'node:assert/strict';
import {oppositionPreparation,oppositionStartAllowed,PHASE_NAMES} from '../lib/exercise-oppositions-view.mjs';

test('all four corps and three modes expose the general preparation with adaptations and no official marks',()=>{
 for(const corps of ['policia-nacional','policia-local','guardia-civil','bomberos'])for(const mode of ['empezar','mantener','mejorar']){
  const p=oppositionPreparation(corps,mode);
  assert.ok(p.steps.length>5&&p.events.length>0&&p.notice.length>20);
  assert.equal(p.steps[0].phase,'calentamiento');assert.equal(p.steps.at(-1).phase,'vuelta-calma');
  assert.ok(p.steps.every(s=>s.instruction&&s.adaptation&&PHASE_NAMES[s.phase]));
  assert.ok(p.events.every(e=>!e.officialTechniqueVerified&&e.videoStatus==='pending'));
  assert.ok(p.steps.every(s=>s.sourceGuideId===null||['sentadilla','flexion-pared','puente-gluteos'].includes(s.sourceGuideId)));
 }
});
test('improving is gated and an unknown selection fails closed',()=>{
 for(const status of ['stop','rest','incomplete'])assert.equal(oppositionStartAllowed('mejorar',status),false);
 assert.equal(oppositionStartAllowed('empezar','incomplete'),true);
 assert.throws(()=>oppositionPreparation('desconocido','empezar'),RangeError);
});
