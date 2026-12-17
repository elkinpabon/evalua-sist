import { rows } from "./db.mjs";

// Input must be ordered newest first. Old answers use the round start as
// an approximate timestamp because their actual answer time was not saved.
export function summarizeMastery(history) {
  const stats = new Map();
  for (const attempt of history) {
    let entry=stats.get(attempt.id);
    if (!entry) {
      entry={id:attempt.id,bank_id:attempt.bank_id,stem:attempt.stem,failures:0,streak:0,streakEnded:false};
      stats.set(attempt.id,entry);
    }
    if (Number(attempt.correct)===0) {entry.failures++;entry.streakEnded=true;}
    else if (!entry.streakEnded) entry.streak++;
  }
  return [...stats.values()].filter(q=>q.failures>0).map(({streakEnded,...q})=>({...q,mastered:q.streak>=2}));
}

export async function masteryForUser(user, bank = null, executor) {
  const params = bank === null ? [user] : [user,bank];
  const attempts=await rows(`SELECT q.id,q.bank_id,q.stem,(i.chosen=q.answer) AS correct
    FROM rounds r JOIN round_items i ON i.round_id=r.id
    JOIN questions q ON q.id=i.question_id AND q.bank_id=i.bank_id
    WHERE r.user_id=? AND i.chosen IS NOT NULL ${bank===null?"":"AND q.bank_id=?"}
    ORDER BY q.id,COALESCE(i.answered_at,r.started_at) DESC,r.started_at DESC,r.id DESC`,params,executor);
  return summarizeMastery(attempts);
}
