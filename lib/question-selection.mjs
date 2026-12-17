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
  const eligible = questions.filter(q => Number(q.failures) > 0 && !q.mastered);
  const groups = new Map();
  for (const q of eligible) {
    const key = `${Number(q.streak ?? 0)}:${Number(q.failures)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(q);
  }
  const chosen = [];
  const order=[...groups.keys()].sort((a,b)=>{
    const [streakA,failA]=a.split(":").map(Number),[streakB,failB]=b.split(":").map(Number);
    return streakA-streakB || failB-failA;
  });
  for (const key of order) {
    chosen.push(...shuffle(groups.get(key),random).slice(0,count-chosen.length));
    if (chosen.length === count) break;
  }
  return shuffle(chosen,random);
}
