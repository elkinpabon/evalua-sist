import test from "node:test";
import assert from "node:assert/strict";
import { selectFailedQuestions, selectQuestions } from "../lib/question-selection.mjs";

test("prioriza las preguntas menos vistas y nunca repite dentro de la ronda", () => {
  const questions = [
    { id: 1, appearances: 2 }, { id: 2, appearances: 0 },
    { id: 3, appearances: 1 }, { id: 4, appearances: 0 },
    { id: 5, appearances: 1 },
  ];
  const selected = selectQuestions(questions, 3, () => 0);
  assert.equal(new Set(selected.map(q => q.id)).size, 3);
  assert.equal(selected.filter(q => q.appearances === 0).length, 2);
  assert.equal(selected.filter(q => q.appearances === 1).length, 1);
  assert.equal(questions[0].id, 1);
});

test("rellena una ronda con las preguntas menos repetidas si no quedan nuevas", () => {
  const selected = selectQuestions([{id:1,appearances:5},{id:2,appearances:2},{id:3,appearances:3}], 2);
  assert.deepEqual(selected.map(q => q.id).sort(), [2,3]);
});

test("el repaso incluye solo fallos y prioriza las preguntas más falladas", () => {
  const questions=[{id:1,failures:0},{id:2,failures:1},{id:3,failures:4},{id:4,failures:2}];
  assert.deepEqual(selectFailedQuestions(questions,2,()=>0).map(q=>q.id).sort(),[3,4]);
  assert.deepEqual(selectFailedQuestions(questions,4,()=>0).map(q=>q.id).sort(),[2,3,4]);
});
