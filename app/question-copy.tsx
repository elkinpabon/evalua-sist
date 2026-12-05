import { Fragment } from "react";

// Plain text stays escaped by React. Authors can also mark a term or code explicitly.
export function InlineText({ text }: { text: string }) {
  const pieces = text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|«[^»\n]+»)/g);
  return pieces.map((piece, i) => {
    if (piece.startsWith("`") && piece.endsWith("`") && piece.length > 2)
      return <code key={i}>{piece.slice(1, -1)}</code>;
    if (piece.startsWith("**") && piece.endsWith("**") && piece.length > 4)
      return <strong key={i}>{piece.slice(2, -2)}</strong>;
    if (piece.startsWith("«") && piece.endsWith("»"))
      return <em key={i}>{piece}</em>;
    return <Fragment key={i}>{piece}</Fragment>;
  });
}

export function QuestionCopy({ text }: { text: string }) {
  const parts = text.split(/(¿[^¿?]+\?)/g);
  return (
    <div className="prompt-copy">
      {parts.map((part, i) => {
        if (!part.trim()) return null;
        const focus = parts.length === 1 || part.startsWith("¿");
        return (
          <p key={i} className={focus ? "prompt-focus" : "prompt-detail"}>
            {focus ? (
              <strong>
                <InlineText text={part.trim()} />
              </strong>
            ) : (
              <InlineText text={part.trim()} />
            )}
          </p>
        );
      })}
    </div>
  );
}
