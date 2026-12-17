"use client";
import { useRef, useState } from "react";
import { Icon, Login, Sidebar } from "./chrome";
import { Progress, Reader, RoundList } from "./practice";
import { Analytics } from "./analytics";
import { Profile } from "./profile";
import { FailedReview } from "./failed-review";
import { findRoundNumber } from "../lib/round-numbers.mjs";
import {
  api,
  type Bank,
  type Dashboard,
  type Round,
  type Section,
  type User,
} from "./model";

const empty: Dashboard = { banks: [], rounds: [] };
export default function Studio({
  user: initialUser,
  initial,
}: {
  user: User | null;
  initial: Dashboard | null;
}) {
  const [user, setUser] = useState(initialUser);
  const [data, setData] = useState(initial ?? empty),
    [section, setSection] = useState<Section>("Panel");
  const [round, setRound] = useState<Round | null>(null),
    [busy, setBusy] = useState(false);
  const [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const first = initial?.banks[0];
  const [bank, setBank] = useState(first?.id ?? 0),
    [count, setCount] = useState(String(Math.min(70, first?.quantity ?? 70)));
  const [practiceType,setPracticeType]=useState<"general"|"errores">("general");
  const active = data.banks.find((b) => b.id === bank);
  const pending = data.rounds.find((r) => !r.finished_at);
  const lock = useRef(false),
    requestId = useRef<string | null>(null);
  async function perform(work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await work();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "No hay conexión. Vuelve a intentarlo.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function pick(b: Bank) {
    setBank(b.id);
    setPracticeType("general");
    setCount(String(Math.min(70, b.quantity)));
    requestId.current = null;
  }
  async function navigate(s: Section) {
    if (round) {
      const fresh=await api("dashboard");
      setData(fresh);
      if (practiceType==="errores") {
        const available=fresh.banks.find(b=>b.id===bank)?.needsReview??0;
        if (!available) {setPracticeType("general");setCount(String(Math.min(70,fresh.banks.find(b=>b.id===bank)?.quantity??1)));}
        else setCount(current=>String(Math.min(Number(current)||available,available)));
      }
    }
    setRound(null);
    setSection(s);
    window.scrollTo(0, 0);
  }
  async function open(id: number) {
    const result = await api("round", { id });
    let rounds = data.rounds;
    if (findRoundNumber(rounds, id) === null) {
      const fresh = await api("dashboard");
      setData(fresh);
      rounds = fresh.rounds;
    }
    setRound({...result, number: findRoundNumber(rounds, id)});
    window.scrollTo(0, 0);
  }
  const openSaved = (id: number) => void perform(() => open(id));
  const alert = error ? (
    <p className="message bad" role="alert">
      {error}
    </p>
  ) : notice ? (
    <p className="message good" role="status">
      {notice}
    </p>
  ) : null;
  if (!user) return <Login perform={perform} busy={busy} alert={alert} />;
  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        busy={busy}
        section={round ? null : section}
        navigate={(s) => void perform(() => navigate(s))}
        logout={() =>
          void perform(async () => {
            await api("logout");
            location.replace("/");
          })
        }
      />
      <main className="desk" aria-busy={busy}>
        <div className="desk-inner">
          {alert}
          {round ? (
            <Reader
              key={round.id}
              round={round}
              update={setRound}
              busy={busy}
              perform={perform}
              admin={user.role === "admin"}
              exit={(s) => void perform(() => navigate(s))}
            />
          ) : (
            <div key={section} className="page-in">
              <header className="page-heading">
                <h1>
                  {section === "Panel"
                    ? "Mi estudio"
                    : section === "Bancos"
                      ? "Mis bancos"
                      : section === "Avances"
                        ? "Registro de avances"
                        : section === "Perfil"
                          ? "Mi perfil"
                          : "Historial de rondas"}
                </h1>
              </header>
              {section === "Panel" ? (
                <>
                  {pending && (
                    <section className="place-marker">
                      <div className="round-tab">
                        <span>Ronda</span>
                        <strong>{pending.number}</strong>
                      </div>
                      <div className="resume-copy">
                        <p>Donde te quedaste</p>
                        <h2>{pending.title}</h2>
                        <progress
                          aria-label="Progreso de la ronda pendiente"
                          max={pending.total}
                          value={pending.answered}
                        />
                        <small>
                          {pending.answered} de {pending.total} respondidas
                        </small>
                      </div>
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() => openSaved(pending.id)}
                      >
                        Retomar ronda
                      </button>
                    </section>
                  )}
                  <div className="workbench">
                    <section className="launcher">
                      <h2>Nueva ronda</h2>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void perform(async () => {
                            requestId.current ??= crypto.randomUUID();
                            const { id } = await api("start", {
                              bank,
                              count: Number(count),
                              requestId: requestId.current,
                              mode: practiceType,
                            });
                            await open(id);
                            requestId.current = null;
                          });
                        }}
                      >
                        <label>
                          Banco de preguntas
                          <select
                            value={bank}
                            disabled={!data.banks.length}
                            onChange={(e) => {
                              const b = data.banks.find(
                                (b) => b.id === Number(e.target.value),
                              );
                              if (b) pick(b);
                            }}
                          >
                            {!active && (
                              <option value={0}>Sube tu primer TXT</option>
                            )}
                            {data.banks.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>Tipo de práctica
                          <select value={practiceType} onChange={e=>{
                            const mode=e.target.value as "general"|"errores";
                            setPracticeType(mode);
                            setCount(String(Math.min(70,mode==="errores"?(active?.needsReview??0):(active?.quantity??0))));
                            requestId.current=null;
                          }}>
                            <option value="general">Todas las preguntas</option>
                            <option value="errores" disabled={!active?.needsReview}>Repaso para dominar ({active?.needsReview??0})</option>
                          </select>
                        </label>
                        <div className="count-row">
                          <label>
                            Preguntas por ronda
                            <input
                              type="number"
                              required
                              min={1}
                              max={(practiceType==="errores"?active?.needsReview:active?.quantity) || 1}
                              value={count}
                              onChange={(e) => {
                                setCount(e.target.value);
                                requestId.current = null;
                              }}
                            />
                          </label>
                          <small>
                            {practiceType==="errores"
                              ? `${active?.needsReview??0} preguntas pendientes de dominar`
                              : `${active?.seen??0} de ${active?.quantity??0} preguntas vistas`}
                            <br />
                            {practiceType==="errores"?"Prioridad a las que necesitan más práctica":"Prioridad a las menos vistas"}
                          </small>
                        </div>
                        <button
                          className={pending ? "secondary" : "primary"}
                          disabled={busy || !active}
                        >
                          Comenzar ronda
                        </button>
                      </form>
                      {active&&<FailedReview key={active.id} bank={active} perform={perform} busy={busy}/>}
                    </section>
                    <Progress data={data} />
                  </div>
                  <section className="recent">
                    <div className="section-title">
                      <h2>Rondas recientes</h2>
                      <button
                        className="text-button"
                        onClick={() =>
                          void perform(() => navigate("Historial"))
                        }
                      >
                        Ver historial <Icon name="angle-right" />
                      </button>
                    </div>
                    <RoundList
                      rows={data.rounds.slice(0, 4)}
                      busy={busy}
                      open={openSaved}
                    />
                  </section>
                </>
              ) : section === "Perfil" ? (
                <Profile
                  user={user}
                  busy={busy}
                  perform={perform}
                  saved={(profile) => {
                    setUser({ ...user, ...profile });
                    setNotice("Perfil guardado.");
                  }}
                />
              ) : section === "Avances" ? (
                <Analytics data={data} open={openSaved} busy={busy} />
              ) : section === "Historial" ? (
                <RoundList rows={data.rounds} busy={busy} open={openSaved} />
              ) : (
                <>
                  <div className="books">
                    {data.banks.map((b) => (
                      <article key={b.id} className="bank">
                        <Icon name="book" />
                        <small>{b.quantity} preguntas</small>
                        <h2>{b.title}</h2>
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() => {
                            pick(b);
                            void perform(() => navigate("Panel"));
                          }}
                        >
                          Practicar <Icon name="angle-right" />
                        </button>
                      </article>
                    ))}
                  </div>
                  {user.role === "admin" && (
                    <section className="importer">
                      <div>
                        <span className="signet">
                          <Icon name="file-import" />
                        </span>
                        <h2>Importar un TXT</h2>
                        <p>
                          Guarda el archivo una vez y úsalo en todas tus rondas.
                        </p>
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const form = e.currentTarget,
                            fields = new FormData(form);
                          void perform(async () => {
                            const file = fields.get("file");
                            if (
                              !(file instanceof File) ||
                              !/\.txt$/i.test(file.name) ||
                              file.size > 2000000
                            )
                              throw Error("Selecciona un TXT de hasta 2 MB.");
                            const { id } = await api("upload", {
                              title:
                                fields.get("title") ||
                                file.name.replace(/\.txt$/i, ""),
                              text: await file.text(),
                            });
                            const next = await api("dashboard");
                            setData(next);
                            const saved = next.banks.find((b) => b.id === id);
                            if (saved) pick(saved);
                            form.reset();
                            setNotice("Banco guardado y listo para practicar.");
                          });
                        }}
                      >
                        <label>
                          Nombre del banco (opcional)
                          <input
                            name="title"
                            maxLength={180}
                            placeholder="Nombre del archivo"
                          />
                        </label>
                        <label>
                          Archivo TXT
                          <input
                            type="file"
                            name="file"
                            accept=".txt,text/plain"
                            required
                          />
                        </label>
                        <details>
                          <summary>Formato del cuestionario</summary>
                          <pre>
                            {
                              "¿Cuánto es 2 + 2?\nA. 2\nB. 3\nC. 4\nD. 5\nANSWER: C\nJUSTIFICACIÓN: Dos pares suman cuatro."
                            }
                          </pre>
                          <small>
                            La justificación es opcional. También se admite
                            ANSWER c).
                          </small>
                        </details>
                        <button className="primary" disabled={busy}>
                          <Icon name="upload" />
                          Guardar banco
                        </button>
                      </form>
                    </section>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
