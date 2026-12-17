import { rows, transaction } from './db.mjs';
import { InputError } from './parser.mjs';
import { numberRounds } from './round-numbers.mjs';

export async function dashboard(user) {
  const [banks, rounds] = await Promise.all([
    rows(`SELECT b.id,b.title,b.quantity,
      (SELECT COUNT(DISTINCT i.question_id) FROM round_items i JOIN rounds r ON r.id=i.round_id
       WHERE r.user_id=b.owner_id AND i.bank_id=b.id) AS seen,
      (SELECT COUNT(DISTINCT i.question_id) FROM round_items i JOIN rounds r ON r.id=i.round_id
       JOIN questions q ON q.id=i.question_id WHERE r.user_id=b.owner_id AND i.bank_id=b.id
       AND i.chosen IS NOT NULL AND i.chosen<>q.answer) AS failed
      FROM banks b WHERE b.owner_id=? ORDER BY b.id DESC`,[user]),
    rows(`SELECT r.id,r.bank_id,b.title,r.started_at,r.finished_at,COUNT(*) AS total,
      COUNT(i.chosen) AS answered,CAST(COALESCE(SUM(i.chosen=q.answer),0) AS UNSIGNED) AS correct
      FROM rounds r JOIN banks b ON b.id=r.bank_id JOIN round_items i ON i.round_id=r.id
      JOIN questions q ON q.id=i.question_id WHERE r.user_id=?
      GROUP BY r.id,r.bank_id,b.title,r.started_at,r.finished_at ORDER BY r.id DESC`,[user])
  ]);
  return {banks, rounds:numberRounds(rounds)};
}
export async function failedQuestions(user,bank) {
  if (!Number.isSafeInteger(bank) || bank < 1) throw new InputError('Banco no disponible.');
  const [owner] = await rows('SELECT id FROM banks WHERE id=? AND owner_id=?',[bank,user]);
  if (!owner) throw new InputError('Banco no disponible.');
  return rows(`SELECT q.id,q.stem,COUNT(*) AS failures FROM questions q
    JOIN round_items i ON i.question_id=q.id AND i.bank_id=q.bank_id
    JOIN rounds r ON r.id=i.round_id
    WHERE q.bank_id=? AND r.user_id=? AND i.chosen IS NOT NULL AND i.chosen<>q.answer
    GROUP BY q.id,q.stem ORDER BY failures DESC,q.id`,[bank,user]);
}
export async function getRound(user,id) {
  const [round] = await rows('SELECT r.id,b.title,r.finished_at FROM rounds r JOIN banks b ON b.id=r.bank_id WHERE r.id=? AND r.user_id=?',[id,user]);
  if (!round) throw new InputError('Ronda no disponible.');
  round.items=await rows(`SELECT i.position,q.stem,q.choices,i.chosen,
    IF(i.chosen IS NULL,NULL,q.answer) AS answer,IF(i.chosen IS NULL,NULL,q.reason) AS reason
    FROM round_items i JOIN questions q ON q.id=i.question_id WHERE i.round_id=? ORDER BY i.position`,[id]);
  return round;
}
export async function respond(user,id,position,choice) {
  if (!Number.isInteger(choice) || choice<0 || choice>3 || !Number.isInteger(position)) throw new InputError('Opción inválida.');
  await transaction(async c => {
    const [r]=await rows('SELECT id FROM rounds WHERE id=? AND user_id=? FOR UPDATE',[id,user],c);
    if (!r) throw new InputError('Ronda no disponible.');
    const [item]=await rows('SELECT chosen FROM round_items WHERE round_id=? AND position=?',[id,position],c);
    if (!item || (item.chosen!==null && item.chosen!==choice)) throw new InputError('Esta respuesta ya no se puede cambiar.');
    if (item.chosen!==null) return;
    await rows('UPDATE round_items SET chosen=? WHERE round_id=? AND position=?',[choice,id,position],c);
    const [pending]=await rows('SELECT 1 FROM round_items WHERE round_id=? AND chosen IS NULL LIMIT 1',[id],c);
    if (!pending) await rows('UPDATE rounds SET finished_at=UTC_TIMESTAMP() WHERE id=?',[id],c);
  });
}
