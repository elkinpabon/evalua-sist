import { createHash } from 'node:crypto';
import { rows, transaction } from './db.mjs';
import { InputError, parseBank } from './parser.mjs';
import { selectFailedQuestions, selectQuestions } from './question-selection.mjs';
import { masteryForUser } from './mastery.mjs';
import { randomOptionOrder } from './option-order.mjs';

export async function saveBank(user, title, text, reasons = []) {
  const questions = parseBank(text);
  const digest = createHash('sha256').update(text).digest('hex');
  const existing = () => rows('SELECT id FROM banks WHERE owner_id=? AND digest=?', [user, digest]);
  const [bank] = await existing();
  if (bank) return bank.id;
  try {
    return await transaction(async c => {
      const { insertId } = await rows('INSERT INTO banks(owner_id,title,digest,source,quantity) VALUES (?,?,?,?,?)',
        [user, title, digest, text, questions.length], c);
      for (let start = 0; start < questions.length; start += 40) {
        const values = questions.slice(start,start+40).map((q,i) =>
          [insertId,start+i+1,q.stem,JSON.stringify(q.choices),q.answer,q.reason || reasons[start+i] || '']);
        await c.query('INSERT INTO questions(bank_id,ordinal,stem,choices,answer,reason) VALUES ?', [values]);
      }
      return insertId;
    });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return (await existing())[0].id;
    throw e;
  }
}

export async function newRound(user, bank, count, requestId, mode = 'general') {
  if (!Number.isInteger(count) || count < 1 || !Number.isSafeInteger(bank) ||
      !/^[a-f0-9-]{36}$/i.test(requestId || '') || !['general','errores'].includes(mode)) throw new InputError('Configuración de ronda inválida.');
  return transaction(async c => {
    const banks = await rows('SELECT id FROM banks WHERE id=? AND owner_id=? FOR UPDATE',[bank,user],c);
    if (!banks.length) throw new InputError('Banco no disponible.');
    const [existing] = await rows('SELECT id FROM rounds WHERE user_id=? AND request_id=?',[user,requestId],c);
    if (existing) return existing.id;
    const items = await rows(`SELECT q.id, COUNT(r.id) AS appearances,
      SUM(CASE WHEN r.id IS NOT NULL AND i.chosen IS NOT NULL AND i.chosen<>q.answer THEN 1 ELSE 0 END) AS failures
      FROM questions q
      LEFT JOIN round_items i ON i.question_id=q.id AND i.bank_id=q.bank_id
      LEFT JOIN rounds r ON r.id=i.round_id AND r.user_id=?
      WHERE q.bank_id=? GROUP BY q.id`,[user,bank],c);
    const mastery = mode === 'errores' ? await masteryForUser(user,bank,c) : [];
    const available = mode === 'errores' ? mastery.filter(q=>!q.mastered).length : items.length;
    if (count > available) throw new InputError(mode === 'errores' ? 'La cantidad supera las preguntas pendientes de dominar. Actualiza el panel.' : 'La ronda supera el tamaño del banco.');
    const selected = mode === 'errores' ? selectFailedQuestions(mastery,count) : selectQuestions(items,count);
    const {insertId} = await rows('INSERT INTO rounds(user_id,bank_id,request_id) VALUES (?,?,?)',[user,bank,requestId],c);
    await c.query('INSERT INTO round_items(round_id,bank_id,position,question_id,option_order) VALUES ?',
      [selected.map((q,i)=>[insertId,bank,i+1,q.id,randomOptionOrder()])]);
    return insertId;
  });
}
