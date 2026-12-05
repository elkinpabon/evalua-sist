// Only remove labels at the start; numbers inside a case or standard are content.
function withoutLabel(value) {
  return value
    .trim()
    .replace(
      /^(?:pregunta\s+(?:n[.º°o]*\s*)?\d+\s*[.):–—-]\s*|\d+[.)]\s+(?=¿))/iu,
      "",
    );
}

export function questionText(stem) {
  const text = withoutLabel(stem);
  return text.replace(/^(\[Caso de estudio[\s\S]*?\]\s*)([\s\S]+)$/i,
    (_, context, prompt) => context + withoutLabel(prompt));
}
