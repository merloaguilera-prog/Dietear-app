import test from 'node:test';
import assert from 'node:assert/strict';
import { createBeginnerSession, advanceBeginnerSession, summarizeBeginnerSession } from '../lib/exercise-beginner-session.mjs';

test('each of nine plans starts with five distinct exercises', () => {
  for (const mode of ['empezar', 'mantener', 'mejorar']) {
    for (let index = 1; index <= 3; index++) {
      const session = createBeginnerSession('inicial-' + mode + '-' + index);
      assert.equal(session.phase, 'ready');
      assert.equal(session.exercises.length, 5);
      assert.equal(new Set(session.exercises.map(x => x.id)).size, 5);
      assert.ok(session.exercises.every(x => x.steps.length >= 3));
    }
  }
});

test('start, complete, rest and finish keep a correct history', () => {
  let session = createBeginnerSession('inicial-empezar-1');
  session = advanceBeginnerSession(session, 'start');
  for (let i = 0; i < 5; i++) {
    session = advanceBeginnerSession(session, 'tick', 60);
    session = advanceBeginnerSession(session, 'complete');
    if (i < 4) session = advanceBeginnerSession(session, 'next');
  }
  assert.equal(session.phase, 'finished');
  assert.deepEqual(summarizeBeginnerSession(session), {
    planId: 'inicial-empezar-1', mode: 'empezar',
    completedExercises: 5, totalExercises: 5, minutes: 5, finished: true
  });
});

test('clamps user-selected repetitions and rests; rejects invalid transitions', () => {
  const session = createBeginnerSession('inicial-mantener-2', { repetitions: 99, restSeconds: 0 });
  assert.equal(session.repetitions, 5);
  assert.equal(session.restSeconds, 30);
  assert.throws(() => advanceBeginnerSession(session, 'complete'));
  assert.throws(() => advanceBeginnerSession(session, 'tick', -1));
  assert.throws(() => createBeginnerSession('unknown'));
});
