import test from 'node:test';
import assert from 'node:assert/strict';
import {EXERCISE_GUIDES,EXERCISE_SOURCES,guidesForLevel} from '../lib/exercise-foundation.mjs';
import {EXERCISE_LEVELS,exercisePreferences,progressionAdvice} from '../lib/exercise-preferences.mjs';
import {sanitizeSavedState} from '../lib/state-validation.js';
import {exerciseCategories} from '../lib/exercise-catalog.js';

test('expanded guides cover every category with unique IDs, instructions, alternatives and primary references',()=>{
 assert.equal(EXERCISE_GUIDES.length,14);
 assert.equal(new Set(EXERCISE_GUIDES.map(guide=>guide.id)).size,EXERCISE_GUIDES.length);
 for(const category of exerciseCategories)assert.ok(EXERCISE_GUIDES.some(guide=>guide.category===category.id),category.id);
 for(const guide of EXERCISE_GUIDES){
  assert.ok(guide.steps.length>=3);assert.ok(guide.adaptations.length);assert.ok(guide.practice);assert.ok(guide.equipment);assert.ok(guide.goal);
  assert.ok(guide.levels.every(level=>EXERCISE_LEVELS.includes(level)));assert.ok(guide.positions.length);
  assert.match(EXERCISE_SOURCES[guide.source].url,/^https:\/\//);
 }
 for(const id of ['flexion-pared','elevacion-talones','puente-gluteos'])assert.ok(EXERCISE_GUIDES.some(guide=>guide.id===id));
});

test('seated filter excludes standing transfers and floor exercises while empty combinations stay empty',()=>{
 const seated=guidesForLevel('inicial','sentado').map(guide=>guide.id);
 assert.ok(seated.includes('tobillos-sentada'));assert.ok(seated.includes('flexion-codos-banda'));
 assert.ok(!seated.includes('sentarse-levantarse'));assert.ok(!seated.includes('paseo-comodo'));assert.ok(!seated.includes('puente-gluteos'));
 assert.deepEqual(guidesForLevel('suave','suelo'),[]);
 assert.deepEqual(guidesForLevel('intermedio','suelo').map(guide=>guide.id),['puente-gluteos']);
 assert.throws(()=>guidesForLevel('intermedio','cualquiera'),RangeError);
});

test('new preferences survive state validation without changing history or legacy level IDs',()=>{
 const history=[{id:'old',type:'actividad',date:'2026-11-29T12:00:00Z',value:15,label:'Caminar'}];
 for(const exerciseLevel of EXERCISE_LEVELS){
  const result=sanitizeSavedState({profile:{name:'Prueba',exerciseLevel,exerciseMode:'mantener',exercisePosition:'sentado',readingRate:3},history});
  assert.equal(result.profile.exerciseLevel,exerciseLevel);assert.equal(result.profile.exerciseMode,'mantener');assert.equal(result.profile.exercisePosition,'sentado');assert.equal(result.profile.readingRate,3);assert.deepEqual(result.history,history);
 }
 assert.deepEqual(sanitizeSavedState({profile:{name:'Anterior'}}).profile,{name:'Anterior'});
});

test('damaged exercise preferences normalize without turning arbitrary values into filters',()=>{
 const input={exerciseLevel:['avanzado'],exerciseMode:{modo:'mejorar'},exercisePosition:'__proto__'};
 assert.deepEqual(exercisePreferences(input),{exerciseLevel:'suave',exerciseMode:'empezar',exercisePosition:'todas'});
 assert.deepEqual(sanitizeSavedState({profile:input}).profile,exercisePreferences(input));
});

test('pain or dizziness overrides an easy effort and recovery when considering progression',()=>{
 const input={effort:'facil',fatigue:'recuperada',discomfort:'si'};
 assert.equal(progressionAdvice(input).status,'stop');assert.match(progressionAdvice(input).text,/detén el ejercicio/);
 assert.deepEqual(input,{effort:'facil',fatigue:'recuperada',discomfort:'si'});
});

test('high fatigue, difficult effort and missing answers never encourage progression',()=>{
 for(const input of [{effort:'facil',fatigue:'alta',discomfort:'no'},{effort:'dificil',fatigue:'recuperada',discomfort:'no'}])assert.equal(progressionAdvice(input).status,'rest');
 for(const input of [{},{effort:'facil',fatigue:'recuperada'},{effort:'desconocido',fatigue:'recuperada',discomfort:'no'}])assert.equal(progressionAdvice(input).status,'incomplete');
});

test('complete answers provide review or maintenance advice without prescribing a load or switching levels',()=>{
 assert.equal(progressionAdvice({effort:'adecuado',fatigue:'recuperada',discomfort:'no'}).status,'maintain');
 const advice=progressionAdvice({effort:'facil',fatigue:'recuperada',discomfort:'no'});
 assert.equal(advice.status,'review');assert.match(advice.text,/No se ha cambiado tu nivel ni tu pauta/);
 assert.deepEqual(Object.keys(advice).sort(),['status','text']);
});
