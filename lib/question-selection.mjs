import { randomInt } from "node:crypto";

function shuffle(items, random = randomInt) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Prefer questions appearing least often, randomizing ties and the final order.
export function selectQuestions(questions, count, random = randomInt) {
  const groups = new Map();
  for (const question of questions) {
    const appearances = Number(question.appearances);
    if (!groups.has(appearances)) groups.set(appearances, []);
    groups.get(appearances).push(question);
  }
  const chosen = [];
  for (const appearances of [...groups.keys()].sort((a, b) => a - b)) {
    chosen.push(...shuffle(groups.get(appearances), random).slice(0, count - chosen.length));
    if (chosen.length === count) break;
  }
  return shuffle(chosen, random);
}

export function selectFailedQuestions(questions, count, random = randomInt) {
  const eligible = questions.filter(q => Number(q.failures) > 0);
  const groups = new Map();
  for (const q of eligible) {
    const failures = Number(q.failures);
    if (!groups.has(failures)) groups.set(failures, []);
    groups.get(failures).push(q);
  }
  const chosen = [];
  for (const failures of [...groups.keys()].sort((a,b)=>b-a)) {
    chosen.push(...shuffle(groups.get(failures),random).slice(0,count-chosen.length));
    if (chosen.length === count) break;
  }
  return shuffle(chosen,random);
}
