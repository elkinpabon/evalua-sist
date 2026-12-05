import test from "node:test";
import assert from "node:assert/strict";
import { questionText } from "../lib/question-text.mjs";

test("mantiene el caso y el enunciado juntos sin la numeración del banco", () => {
  assert.equal(
    questionText(
      "Pregunta 12: [Caso de estudio: 45 000 socios.] Pregunta 5. Según ISO 29148, ¿qué falta?",
    ),
    "[Caso de estudio: 45 000 socios.] Según ISO 29148, ¿qué falta?",
  );
  assert.equal(
    questionText("5) ¿Qué opción corresponde?"),
    "¿Qué opción corresponde?",
  );
});
test("conserva cifras y referencias que forman parte del contenido", () => {
  for (const text of [
    "3.14 es una aproximación de π.",
    "¿Qué dice la pregunta 5?",
    "Pregunta al usuario por su edad.",
  ])
    assert.equal(questionText(text), text);
});
