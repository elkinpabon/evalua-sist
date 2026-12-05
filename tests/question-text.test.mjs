import test from "node:test";
import assert from "node:assert/strict";
import { questionText } from "../lib/question-text.mjs";

test("separa el caso y quita la numeración original antes o después del contexto", () => {
  assert.deepEqual(
    questionText(
      "Pregunta 12: [Caso de estudio: 45 000 socios.] Pregunta 5. Según ISO 29148, ¿qué falta?",
    ),
    {
      context: "Caso de estudio: 45 000 socios.",
      prompt: "Según ISO 29148, ¿qué falta?",
    },
  );
  assert.equal(
    questionText("5) ¿Qué opción corresponde?").prompt,
    "¿Qué opción corresponde?",
  );
});
test("conserva cifras y referencias que forman parte del contenido", () => {
  for (const text of [
    "3.14 es una aproximación de π.",
    "¿Qué dice la pregunta 5?",
    "Pregunta al usuario por su edad.",
  ])
    assert.equal(questionText(text).prompt, text);
});
