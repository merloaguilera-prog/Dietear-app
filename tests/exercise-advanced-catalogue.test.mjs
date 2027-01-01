import assert from "node:assert/strict";
import { test } from "node:test";
import { ADVANCED_EXERCISES, ADVANCED_ROUTINES } from "../lib/exercise-advanced-catalogue.mjs";

test("advanced catalogue gives every movement a unique id and an easier alternative", () => {
  assert.equal(ADVANCED_EXERCISES.length, new Set(ADVANCED_EXERCISES.map(({ id }) => id)).size);
  for (const exercise of ADVANCED_EXERCISES) {
    assert.ok(exercise.title && exercise.instruction && exercise.adaptation);
  }
});

test("advanced routines offer all nine combinations with appropriate ordered phases", () => {
  const exercises = new Map(ADVANCED_EXERCISES.map(exercise => [exercise.id, exercise]));
  const combinations = [];
  for (const routine of ADVANCED_ROUTINES) {
    combinations.push(`${routine.mode}/${routine.focus}`);
    assert.equal(routine.requiresReadinessCheck, routine.mode === "mejorar");
    assert.deepEqual(routine.sections.map(({ name }) => name), ["calentamiento", "principal", "vuelta-calma"]);
    const ids = routine.sections.flatMap(({ exerciseIds }) => exerciseIds);
    assert.equal(ids.length, new Set(ids).size);
    for (const section of routine.sections) {
      assert.ok(section.exerciseIds.length > 0);
      for (const id of section.exerciseIds) {
        const group = exercises.get(id)?.group;
        if (section.name === "principal") assert.ok(["fuerza", "resistencia"].includes(group));
        else assert.equal(group, section.name);
      }
    }
  }
  assert.deepEqual(combinations.sort(), ["empezar", "mantener", "mejorar"].flatMap(mode =>
    ["fuerza", "hipertrofia", "resistencia"].map(focus => `${mode}/${focus}`)
  ));
});

