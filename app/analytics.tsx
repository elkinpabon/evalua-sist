import { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressBar } from "primereact/progressbar";
import { percent, type Dashboard, type SessionRow } from "./model";

export function Analytics({
  data,
  open,
  busy,
}: {
  data: Dashboard;
  open: (id: number) => void;
  busy: boolean;
}) {
  const [bank, setBank] = useState(0);
  const rounds = data.rounds.filter((r) => !bank || r.bank_id === bank);
  const completed = rounds
    .filter((r) => r.finished_at)
    .sort(
      (a, b) => a.finished_at!.localeCompare(b.finished_at!) || a.id - b.id,
    );
  const answered = rounds.reduce((n, r) => n + Number(r.answered), 0),
    correct = rounds.reduce((n, r) => n + Number(r.correct), 0);
  const scores = completed.slice(-7);
  return (
    <section className="analytics">
      <label className="bank-filter">
        Banco de preguntas
        <select value={bank} onChange={(e) => setBank(Number(e.target.value))}>
          <option value={0}>Todos los bancos</option>
          {data.banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </label>
      <section className="response-balance">
        <h2>Balance de respuestas</h2>
        {answered ? (
          <>
            <p>
              <strong>{percent(correct, answered)} %</strong> de aciertos en{" "}
              {answered} {answered === 1 ? "respuesta" : "respuestas"}
            </p>
            <div className="balance-strip" aria-hidden="true">
              <span style={{ width: `${(100 * correct) / answered}%` }} />
            </div>
            <ul className="balance-key">
              <li>
                Aciertos: <b>{correct}</b>
              </li>
              <li>
                Errores: <b>{answered - correct}</b>
              </li>
            </ul>
          </>
        ) : (
          <p>Aún no hay respuestas para este banco.</p>
        )}
      </section>
      <p className="results-note">
        Rondas completas: {completed.length} de {rounds.length}. En curso:{" "}
        {rounds.length - completed.length}.
      </p>
      <DataTable
        key={bank}
        value={rounds}
        dataKey="id"
        className="metrics-table"
        paginator={rounds.length > 8}
        rows={8}
        paginatorTemplate="PrevPageLink CurrentPageReport NextPageLink"
        currentPageReportTemplate="{currentPage} / {totalPages}"
        emptyMessage="Todavía no hay rondas para este banco."
      >
        <Column
          header="Ronda"
          body={(r: SessionRow) => (
            <button
              className="text-button"
              aria-label={`Abrir ronda ${r.number}`}
              disabled={busy}
              onClick={() => open(r.id)}
            >
              {r.number}
            </button>
          )}
        />
        <Column
          header="Progreso"
          body={(r: SessionRow) => (
            <div className="mini-progress">
              <small>
                {r.answered} / {r.total}
              </small>
              <ProgressBar
                  aria-label={`Avance de la ronda ${r.number}`}
                value={percent(r.answered, r.total)}
                showValue={false}
              />
            </div>
          )}
        />
        <Column
          header="Aciertos"
          body={(r: SessionRow) => `${r.correct} / ${r.answered}`}
        />
        <Column
          header="Estado"
          body={(r: SessionRow) => (r.finished_at ? "Completa" : "En curso")}
        />
      </DataTable>
      <section className="score-chart">
        <h2>Resultados de las últimas rondas</h2>
        {scores.length ? (
          <ol>
            {scores.map((r) => (
              <li key={r.id}>
                <span>Ronda {r.number}</span>
                <ProgressBar
                  aria-label={`Puntuación de la ronda ${r.number}`}
                  value={percent(r.correct, r.total)}
                  showValue={false}
                />
                <b>{percent(r.correct, r.total)} %</b>
              </li>
            ))}
          </ol>
        ) : (
          <p>
            Cuando termines una ronda, aquí verás su porcentaje de aciertos.
          </p>
        )}
      </section>
    </section>
  );
}
