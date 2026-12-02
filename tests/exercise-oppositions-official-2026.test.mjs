import test from 'node:test';
import assert from 'node:assert/strict';
import {getOfficialOppositionTargets,OFFICIAL_OPPOSITION_PROFILES_2026} from '../lib/exercise-oppositions-official-2026.mjs';
test('official targets differ only when documented in the chosen call',()=>{
 const male=getOfficialOppositionTargets('gc-cabos-guardias-2026','hombres','under35');
 const female=getOfficialOppositionTargets('gc-cabos-guardias-2026','mujeres','under35');
 assert.equal(male.events.find(e=>e.id==='carrera-resistencia').limit,565);
 assert.equal(female.events.find(e=>e.id==='carrera-resistencia').limit,674);
 assert.equal(getOfficialOppositionTargets('gc-cabos-guardias-2026','mujeres','40plus').events.find(e=>e.id==='natacion').limit,88);
});
test('national police 2026 presents different bar exercises by category',()=>{
 const male=getOfficialOppositionTargets('pn-basica-2026','hombres');
 const female=getOfficialOppositionTargets('pn-basica-2026','mujeres');
 assert.ok(male.events.some(e=>e.id==='dominadas'));
 assert.ok(!male.events.some(e=>e.id==='suspension-barra'));
 assert.ok(female.events.some(e=>e.id==='suspension-barra'));
 assert.ok(!female.events.some(e=>e.id==='dominadas'));
});
test('invalid category or missing age band cannot return a misleading score',()=>{
 assert.throws(()=>getOfficialOppositionTargets('gc-cabos-guardias-2026','mujeres'),RangeError);
 assert.throws(()=>getOfficialOppositionTargets('pn-basica-2026','other'),RangeError);
 assert.ok(OFFICIAL_OPPOSITION_PROFILES_2026.every(p=>p.source.startsWith('https://')));
});
