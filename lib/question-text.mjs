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
  const match = /^\[(Caso de estudio[\s\S]*?)\]\s*(\S[\s\S]*)$/i.exec(text);
  return {
    context: match?.[1] ?? "",
    prompt: match ? withoutLabel(match[2]) : text,
  };
}
