import { useCallback, useEffect, useState } from "react";

import { Icon } from "./chrome";
import { questionText } from "../lib/question-text.mjs";
import { QuestionCopy, InlineText } from "./question-copy";
import { useAnswerSound } from "./answer-sound";
import { RoundResults } from "./round-results";
import {
  api,
  dateLabel,
  percent,
  type Dashboard,
  type Perform,
  type Round,
  type SessionRow,
} from "./model";

const ADVANCE_SECONDS = 3;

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
              Ronda {r.number} · {dateLabel(r.started_at)} · {r.answered}/{r.total}{" "}
              respondidas
            </small>
          </div>
          <button
            className="secondary"
            disabled={busy}
            onClick={() => open(r.id)}
          >
            {r.finished_at
              ? `${r.correct}/${r.total} · Resultados`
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
                title={`Ronda ${r.number}: ${percent(r.correct, r.total)} %`}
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
  const [showResults, setShowResults] = useState(Boolean(round.finished_at));
  const [quick, setQuick] = useState(() => {
    try {
      return localStorage.getItem("educasist.mode") === "quick";
    } catch {
      return false;
    }
  });
  const [autoNext, setAutoNext] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(ADVANCE_SECONDS);
  const q = round.items[index],
    done = q.chosen !== null;
  const answered = round.items.filter((q) => q.chosen !== null).length;
  const sound = useAnswerSound();
  const letter = (i: number) => String.fromCharCode(65 + i);
  const flip = useCallback((i: number) => {
    setAutoNext(null);
    setIndex(i);
    setSelected(null);
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (autoNext === null) return;
    const nextIndex = autoNext;
    const deadline = performance.now() + ADVANCE_SECONDS * 1000;
    let timer: number;
    function tick() {
      const remaining = deadline - performance.now();
      if (remaining <= 0) {
        flip(nextIndex);
        return;
      }
      const seconds = Math.ceil(remaining / 1000);
      setSecondsLeft(seconds);
      timer = window.setTimeout(tick, remaining - (seconds - 1) * 1000);
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [autoNext, flip]);
  function changeMode(nextQuick: boolean) {
    setQuick(nextQuick);
    setAutoNext(null);
    setSelected(null);
    try {
      localStorage.setItem("educasist.mode", nextQuick ? "quick" : "manual");
    } catch {}
  }
  function submit(choice: number) {
    void perform(async () => {
      sound.prepare();
      const graded = await api("answer", {
        id: round.id,
        position: q.position,
        choice,
      });
      update({...graded, number: round.number});
      const item = graded.items[index];
      if (item.chosen !== null) {
        sound.play(item.answer === item.chosen);
        if (graded.finished_at) {
          setAutoNext(null);
          setShowResults(true);
        } else if (quick && index + 1 < graded.items.length) {
          setSecondsLeft(ADVANCE_SECONDS);
          setAutoNext(index + 1);
        }
      }
    });
  }
  if (showResults && round.finished_at) {
    return <RoundResults round={round} exit={()=>exit("Historial")} review={i=>{flip(i);setShowResults(false);}}/>;
  }
  return (
    <div className="reading-layout">
      <aside className="round-guide">
        <span className="context">
          <Icon name="book" /> Cuaderno de ronda
        </span>
        <h2>Ronda {round.number ?? "en curso"}</h2>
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
          <div className="message good">
            Ronda completada:{" "}
            {round.items.filter((i) => i.answer === i.chosen).length} aciertos
            de {round.items.length}.
            <button className="text-button" onClick={()=>setShowResults(true)}>Ver resultados</button>
          </div>
        )}
        <div className="question-header">
          <h1>Pregunta {index + 1}</h1>
          <span>de {round.items.length}</span>
          <button
            type="button"
            role="switch"
            aria-checked={quick}
            className="mode-toggle"
            title="Modo rápido: corrige al tocar y avanza en 3 segundos"
            onClick={() => changeMode(!quick)}
            disabled={busy}
          >
            <span className="mode-track" aria-hidden="true" />
            Modo rápido
          </button>
        </div>
        <progress
          aria-label="Preguntas contestadas"
          max={round.items.length}
          value={answered}
        />
        <section className="question-body" key={q.position}>
          <QuestionCopy text={questionText(q.stem)} />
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
                  onClick={() => {
                    setSelected(i);
                    if (quick) submit(i);
                  }}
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
          {!done && !quick && (
            <button
              className="primary"
              disabled={selected === null || busy}
              onClick={() => {
                if (selected !== null) submit(selected);
              }}
            >
              Comprobar respuesta <Icon name="check" />
            </button>
          )}
          {done && (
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
                  onFocus={() => setAutoNext(null)}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const reason = new FormData(e.currentTarget).get("reason");
                    void perform(async () =>
                        update({
                          ...await api("reason", {
                          id: round.id,
                          position: q.position,
                          reason,
                          }),
                          number: round.number,
                        }),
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
          {autoNext !== null && (
            <div className="next-countdown" role="timer" aria-label="Tiempo hasta la siguiente pregunta">
              <Icon name="clock" /> Siguiente pregunta en <strong>{secondsLeft} s</strong>
            </div>
          )}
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
                onClick={() => setShowResults(true)}
              >
                  Ver resultados
              </button>
            )
          )}
        </div>
      </article>
    </div>
  );
}
