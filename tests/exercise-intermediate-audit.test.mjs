import test from 'node:test';
import assert from 'node:assert/strict';
import {auditIntermediateCatalogue} from '../lib/exercise-intermediate-audit.mjs';

test('intermediate release gate reports pending editorial review instead of falsely approving',()=>{
 const report=auditIntermediateCatalogue();
 assert.equal(report.exerciseCount,30);
 assert.equal(report.planCount,9);
 assert.equal(report.ready,false);
 assert.equal(report.errors.filter(error=>error.includes('editorial review pending')).length,30);
 assert.equal(report.errors.filter(error=>error.includes('Unknown exercise')).length,0);
 assert.equal(report.errors.filter(error=>error.includes('Repeated exercise')).length,0);
});

