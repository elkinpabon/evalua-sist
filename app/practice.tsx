import { useState } from "react";
import { Icon } from "./chrome";
import { questionText } from "../lib/question-text.mjs";
import { QuestionCopy, InlineText } from "./question-copy";
import { useAnswerSound } from "./answer-sound";
import {
  api,
  dateLabel,
  percent,
  type Dashboard,
  type Perform,
  type Round,
  type SessionRow,
} from "./model";

export function RoundList({
  rows,
  open,
  busy,
}: {
  rows: SessionRow[];
  open: (id: number) => void;
  busy: boolean;
}) {
  if (!rows.length)
    return (
      <div className="empty">
        <Icon name="history" />
        <div>
          <strong>Aún no tienes rondas</strong>
          <p>Tu primera práctica aparecerá aquí al comenzar.</p>
        </div>
      </div>
    );
  return (
    <ul className="round-list">
      {rows.map((r) => (
        <li key={r.id}>
          <span className="round-icon">
            <Icon name={r.finished_at ? "check-circle" : "clock"} />
          </span>
          <div className="round-info">
            <strong>{r.title}</strong>
            <small>
              Ronda {r.id} · {dateLabel(r.started_at)} · {r.answered}/{r.total}{" "}
              respondidas
            </small>
          </div>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => open(r.id)}
          >
            {r.finished_at
              ? `${percent(r.correct, r.total)} % · Revisar`
              : "Retomar"}
            <Icon name="angle-right" />
          </button>
        </li>
      ))}
    </ul>
  );
}
export function Progress({ data }: { data: Dashboard }) {
  const completed = data.rounds.filter((r) => r.finished_at);
  const answered = data.rounds.reduce((sum, r) => sum + Number(r.answered), 0);
  const correct = data.rounds.reduce((sum, r) => sum + Number(r.correct), 0);
  const recent = completed.slice(0, 7).reverse();
  return (
    <section className="progress-panel">
      <h2>Mi progreso</h2>
      <div className="accuracy">
        <strong>{answered ? `${percent(correct, answered)}` : "—"}</strong>
        {answered > 0 && <span>%</span>}
      </div>
      <p>Aciertos sobre respuestas</p>
      {recent.length > 0 && (
        <figure className="trend">
          <figcaption>Últimas rondas completadas</figcaption>
          <div>
            {recent.map((r) => (
              <span
                key={r.id}
                title={`Ronda ${r.id}: ${percent(r.correct, r.total)} %`}
              >
                <b
                  style={{
                    height: `${Math.max(3, percent(r.correct, r.total))}%`,
                  }}
                />
              </span>
            ))}
          </div>
        </figure>
      )}
      <dl>
        <div>
          <dt>Respondidas</dt>
          <dd>{answered}</dd>
        </div>
        <div>
          <dt>Rondas completas</dt>
          <dd>{completed.length}</dd>
        </div>
      </dl>
    </section>
  );
}
export function Reader({
  round,
  update,
  exit,
  busy,
  perform,
  admin,
}: {
  round: Round;
  update: (r: Round) => void;
  exit: (section: "Panel" | "Historial") => void;
  busy: boolean;
  perform: Perform;
  admin: boolean;
}) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      round.items.findIndex((q) => q.chosen === null),
    ),
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [expandCase] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 981px)").matches,
  );
  const q = round.items[index],
    done = q.chosen !== null;
  const answered = round.items.filter((q) => q.chosen !== null).length;
  const { context, prompt } = questionText(q.stem);
  const sound = useAnswerSound();
  const letter = (i: number) => String.fromCharCode(65 + i);
  function flip(i: number) {
    setIndex(i);
    setSelected(null);
    window.scrollTo(0, 0);
  }
  return (
    <div className="reading-layout">
      <aside className="round-guide">
        <span className="context">
          <Icon name="book" /> Cuaderno de ronda
        </span>
        <h2>Ronda {round.id}</h2>
        <p>{round.title}</p>
        <dl>
          <div>
            <dt>Respondidas</dt>
            <dd>
              {answered} / {round.items.length}
            </dd>
          </div>
          <div>
            <dt>Pendientes</dt>
            <dd>{round.items.length - answered}</dd>
          </div>
        </dl>
        {context && (
          <details key={q.position} open={expandCase} className="case-note">
            <summary>Contexto del caso</summary>
            <p>
              <InlineText text={context} />
            </p>
          </details>
        )}
      </aside>
      <article className="reader">
        <div className="reader-tools">
          <button
            className="text-button"
            disabled={busy}
            onClick={() => exit("Panel")}
          >
            <Icon name="arrow-left" /> Volver al panel
          </button>
          <button
            className="sound-button"
            aria-label="Sonido de respuestas"
            aria-pressed={sound.enabled}
            onClick={sound.toggle}
            disabled={busy}
          >
            <Icon name={sound.enabled ? "volume-up" : "volume-off"} />
            {sound.enabled ? "Sonido activo" : "Sin sonido"}
          </button>
        </div>
        {round.finished_at && (
          <p className="message good">
            Ronda completada:{" "}
            {round.items.filter((i) => i.answer === i.chosen).length} aciertos
            de {round.items.length}.
          </p>
        )}
        <div className="question-header">
          <h1>Pregunta {index + 1}</h1>
          <span>de {round.items.length}</span>
        </div>
        <progress
          aria-label="Preguntas contestadas"
          max={round.items.length}
          value={answered}
        />
        <section className="question-body" key={q.position}>
          <QuestionCopy text={prompt} />
          <div className="options" role="group" aria-label="Opciones">
            {q.choices.map((value, i) => {
              const correct = done && q.answer === i,
                wrong = done && q.chosen === i && !correct;
              return (
                <button
                  key={i}
                  disabled={busy || done}
                  aria-pressed={(q.chosen ?? selected) === i}
                  className={`option ${correct ? "right" : wrong ? "wrong" : !done && selected === i ? "selected" : ""}`}
                  onClick={() => setSelected(i)}
                >
                  <b>{letter(i)}</b>
                  <span>
                    <InlineText text={value} />
                  </span>
                  {(correct || wrong) && (
                    <Icon name={correct ? "check" : "times"} />
                  )}
                </button>
              );
            })}
          </div>
          {!done ? (
            <button
              className="primary"
              disabled={selected === null || busy}
              onClick={() =>
                perform(async () => {
                  sound.prepare();
                  const graded = await api("answer", {
                    id: round.id,
                    position: q.position,
                    choice: selected,
                  });
                  update(graded);
                  const item = graded.items[index];
                  if (item.chosen !== null)
                    sound.play(item.answer === item.chosen);
                })
              }
            >
              Comprobar respuesta <Icon name="check" />
            </button>
          ) : (
            <aside className="feedback" aria-live="polite">
              <h3>
                {q.chosen === q.answer
                  ? "Respuesta correcta"
                  : `La respuesta correcta es ${letter(q.answer!)}`}
              </h3>
              <p>
                <InlineText
                  text={
                    q.reason ||
                    "El TXT incluye la clave, pero no una justificación para esta pregunta."
                  }
                />
              </p>
              {!q.reason && admin && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const reason = new FormData(e.currentTarget).get("reason");
                    void perform(async () =>
                      update(
                        await api("reason", {
                          id: round.id,
                          position: q.position,
                          reason,
                        }),
                      ),
                    );
                  }}
                >
                  <label>
                    Añadir justificación
                    <textarea name="reason" maxLength={4000} required />
                  </label>
                  <button className="secondary" disabled={busy}>
                    Guardar explicación
                  </button>
                </form>
              )}
            </aside>
          )}
        </section>
        <div className="pager">
          <button
            className="secondary"
            disabled={busy || !index}
            onClick={() => flip(index - 1)}
          >
            <Icon name="angle-left" />
            Anterior
          </button>
          {index + 1 < round.items.length ? (
            <button
              className="primary"
              disabled={busy || !done}
              onClick={() => flip(index + 1)}
            >
              Siguiente
              <Icon name="angle-right" />
            </button>
          ) : (
            done && (
              <button
                className="primary"
                disabled={busy}
                onClick={() => exit("Historial")}
              >
                Ver historial
              </button>
            )
          )}
        </div>
      </article>
    </div>
  );
}
