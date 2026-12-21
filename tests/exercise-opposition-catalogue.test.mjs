import assert from "node:assert/strict";
import { test } from "node:test";
import { OPPOSITION_ROUTES, OPPOSITION_MODES } from "../lib/exercise-opposition-catalogue.mjs";

test("opposition routes have distinct identifiers, ordered session phases and adaptations", () => {
  assert.deepEqual(OPPOSITION_ROUTES.map(route => route.id), ["carrera", "agilidad", "fuerza", "natacion"]);
  for (const route of OPPOSITION_ROUTES) {
    for (const field of ["title", "warmup", "practice", "cooldown", "adaptation"]) {
      assert.ok(route[field].trim(), `${route.id}: ${field}`);
    }
  }
});

test("opposition preparation provides guidance for all three existing modes", () => {
  assert.deepEqual(Object.keys(OPPOSITION_MODES), ["empezar", "mantener", "mejorar"]);
  assert.ok(Object.values(OPPOSITION_MODES).every(value => value.trim()));
});
