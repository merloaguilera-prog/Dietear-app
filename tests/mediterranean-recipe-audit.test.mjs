import test from 'node:test';
import assert from 'node:assert/strict';
import {auditMediterraneanRecipes} from '../lib/mediterranean-recipe-audit.mjs';
test('all 60 Mediterranean recipes are audited and drafts are not prematurely marked ready',()=>{
 const report=auditMediterraneanRecipes();
 assert.equal(report.recipeCount,60);
 assert.equal(report.ready,false);
 assert.ok(Array.isArray(report.errors));
 assert.ok(Array.isArray(report.warnings));
 for(const issue of [...report.errors,...report.warnings]){
  assert.ok(issue.id.startsWith('med-inv-'));
  assert.ok(issue.problem);
 }
});
