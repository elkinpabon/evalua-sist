import { rows, transaction } from './db.mjs';
import { InputError } from './parser.mjs';
import { numberRounds } from './round-numbers.mjs';
import { masteryForUser } from './mastery.mjs';
import { displayQuestion, originalChoice } from './option-order.mjs';

export async function dashboard(user) {
  const [banks, rounds, mastery] = await Promise.all([
    rows(`SELECT b.id,b.title,b.quantity,
      (SELECT COUNT(DISTINCT i.question_id) FROM round_items i JOIN rounds r ON r.id=i.round_id
       WHERE r.user_id=b.owner_id AND i.bank_id=b.id) AS seen
      FROM banks b WHERE b.owner_id=? ORDER BY b.id DESC`,[user]),
    rows(`SELECT r.id,r.bank_id,b.title,r.started_at,r.finished_at,COUNT(*) AS total,
      COUNT(i.chosen) AS answered,CAST(COALESCE(SUM(i.chosen=q.answer),0) AS UNSIGNED) AS correct
      FROM rounds r JOIN banks b ON b.id=r.bank_id JOIN round_items i ON i.round_id=r.id
      JOIN questions q ON q.id=i.question_id WHERE r.user_id=?
      GROUP BY r.id,r.bank_id,b.title,r.started_at,r.finished_at ORDER BY r.id DESC`,[user]),
    masteryForUser(user)
  ]);
  return {banks:banks.map(b=>({...b,
    failed:mastery.filter(q=>q.bank_id===b.id).length,
    needsReview:mastery.filter(q=>q.bank_id===b.id&&!q.mastered).length
  })), rounds:numberRounds(rounds)};
}
export async function failedQuestions(user,bank) {
  if (!Number.isSafeInteger(bank) || bank < 1) throw new InputError('Banco no disponible.');
  const [owner] = await rows('SELECT id FROM banks WHERE id=? AND owner_id=?',[bank,user]);
  if (!owner) throw new InputError('Banco no disponible.');
  return (await masteryForUser(user,bank)).sort((a,b)=>
    Number(a.mastered)-Number(b.mastered) || a.streak-b.streak || b.failures-a.failures || a.id-b.id);
}
export async function getRound(user,id) {
  const [round] = await rows('SELECT r.id,b.title,r.finished_at FROM rounds r JOIN banks b ON b.id=r.bank_id WHERE r.id=? AND r.user_id=?',[id,user]);
  if (!round) throw new InputError('Ronda no disponible.');
  const items=await rows(`SELECT i.position,i.option_order,q.stem,q.choices,i.chosen,
    IF(i.chosen IS NULL,NULL,q.answer) AS answer,IF(i.chosen IS NULL,NULL,q.reason) AS reason
    FROM round_items i JOIN questions q ON q.id=i.question_id WHERE i.round_id=? ORDER BY i.position`,[id]);
  round.items=items.map(displayQuestion);
  return round;
}
export async function respond(user,id,position,choice) {
  if (!Number.isInteger(choice) || choice<0 || choice>3 || !Number.isInteger(position)) throw new InputError('Opción inválida.');
  await transaction(async c => {
    const [r]=await rows('SELECT id FROM rounds WHERE id=? AND user_id=? FOR UPDATE',[id,user],c);
    if (!r) throw new InputError('Ronda no disponible.');
    const [item]=await rows('SELECT chosen,option_order FROM round_items WHERE round_id=? AND position=?',[id,position],c);
    if (!item) throw new InputError('Pregunta no disponible.');
    const original=originalChoice(item.option_order,choice);
    if (item.chosen!==null && Number(item.chosen)!==original) throw new InputError('Esta respuesta ya no se puede cambiar.');
    if (item.chosen!==null) return;
    await rows('UPDATE round_items SET chosen=?,answered_at=UTC_TIMESTAMP(6) WHERE round_id=? AND position=?',[original,id,position],c);
    const [pending]=await rows('SELECT 1 FROM round_items WHERE round_id=? AND chosen IS NULL LIMIT 1',[id],c);
    if (!pending) await rows('UPDATE rounds SET finished_at=UTC_TIMESTAMP() WHERE id=?',[id],c);
  });
}
