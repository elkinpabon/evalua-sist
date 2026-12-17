import test from "node:test";
import assert from "node:assert/strict";
import { summarizeMastery } from "../lib/mastery.mjs";
import { selectFailedQuestions } from "../lib/question-selection.mjs";

test("dos aciertos consecutivos después del último fallo dominan la pregunta",()=>{
  const m=summarizeMastery([
    {id:1,correct:1},{id:1,correct:1},{id:1,correct:0},
    {id:2,correct:0},{id:2,correct:1},{id:2,correct:1},{id:2,correct:0},
    {id:3,correct:1},{id:3,correct:0},{id:4,correct:1}
  ]);
  assert.deepEqual(m.map(q=>[q.id,q.failures,q.streak,q.mastered]),[[1,1,2,true],[2,2,0,false],[3,1,1,false]]);
  assert.deepEqual(selectFailedQuestions(m,1,()=>0).map(q=>q.id),[2]);
  assert.deepEqual(selectFailedQuestions(m,3,()=>0).map(q=>q.id).sort(),[2,3]);
});
