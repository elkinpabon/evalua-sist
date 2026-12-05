import { useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ProgressBar } from "primereact/progressbar";
import { Tag } from "primereact/tag";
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
        Evaluar banco
        <select value={bank} onChange={(e) => setBank(Number(e.target.value))}>
          <option value={0}>Todos los bancos</option>
          {data.banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </label>
      <dl className="indicators">
        <div>
          <dt>Precisión</dt>
          <dd>{answered ? `${percent(correct, answered)} %` : "—"}</dd>
          <small>
            {correct} aciertos de {answered} respuestas
          </small>
        </div>
        <div>
          <dt>Respuestas incorrectas</dt>
          <dd>{answered - correct}</dd>
          <small>Excluye las pendientes</small>
        </div>
        <div>
          <dt>Rondas completadas</dt>
          <dd>
            {completed.length} / {rounds.length}
          </dd>
          <small>{rounds.length - completed.length} en curso</small>
        </div>
      </dl>
      <section className="score-chart">
        <h2>Evolución de resultados</h2>
        <p>Porcentaje de aciertos en las últimas siete rondas completadas.</p>
        {scores.length ? (
          <ol>
            {scores.map((r) => (
              <li key={r.id}>
                <span>Ronda {r.id}</span>
                <ProgressBar
                  aria-label={`Puntuación de la ronda ${r.id}`}
                  value={percent(r.correct, r.total)}
                  showValue={false}
                />
                <b>{percent(r.correct, r.total)} %</b>
              </li>
            ))}
          </ol>
        ) : (
          <div className="empty">
            Completa una ronda para ver tu primera puntuación.
          </div>
        )}
      </section>
      <h2>Avance por ronda</h2>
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
              disabled={busy}
              onClick={() => open(r.id)}
            >
              #{r.id}
              <span className="pi pi-angle-right" aria-hidden="true" />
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
                aria-label={`Avance de la ronda ${r.id}`}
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
          body={(r: SessionRow) => (
            <Tag
              className={r.finished_at ? "tag-finished" : "tag-pending"}
              value={r.finished_at ? "Completa" : "En curso"}
            />
          )}
        />
      </DataTable>
    </section>
  );
}
