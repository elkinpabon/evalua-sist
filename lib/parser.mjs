export class InputError extends Error {}

export function parseBank(text) {
  const result = [];
  let stem = [], choices = [], answer = null, reason = [];
  function finish() {
    if (!stem.length || choices.length !== 4 || answer === null)
      throw new InputError(`Pregunta ${result.length + 1}: se necesita un enunciado, cuatro opciones A–D y una clave ANSWER.`);
    result.push({ stem: stem.join('\n'), choices, answer, reason: reason.join('\n') });
    stem = []; choices = []; answer = null; reason = [];
  }
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const explanation = /^(?:JUSTIFICACI[ÓO]N|EXPLANATION):\s*(.+)$/i.exec(line);
    if (answer !== null) {
      if (explanation) { reason.push(explanation[1]); continue; }
      finish();
    }
    const key = /^ANSWER\s*:?\s*([A-D])[.)]?$/i.exec(line);
    const option = /^([A-D])[.)]\s+(.+)$/i.exec(line);
    if (key) answer = key[1].toUpperCase().charCodeAt(0) - 65;
    else if (option) {
      if (option[1].toUpperCase().charCodeAt(0) - 65 !== choices.length)
        throw new InputError(`Pregunta ${result.length + 1}: revisa el orden de las opciones.`);
      choices.push(option[2]);
    } else if (choices.length) choices[choices.length - 1] += '\n' + line;
    else stem.push(line);
  }
  if (stem.length || choices.length || answer !== null) finish();
  if (!result.length || result.length > 1000) throw new InputError('El banco debe contener de 1 a 1000 preguntas.');
  return result;
}
