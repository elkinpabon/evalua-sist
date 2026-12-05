import type { ReactNode } from "react";
import { useState } from "react";
import { api, type Perform, type Section, type User } from "./model";
import Atlas from "./atlas";
import { Avatar } from "./profile";

export function Icon({ name }: { name: string }) {
  return <i aria-hidden="true" className={`pi pi-${name}`} />;
}
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <b />
        <b />
        <b />
      </span>
      EducaSist
    </span>
  );
}
const sections: { label: Section; icon: string }[] = [
  { label: "Panel", icon: "th-large" },
  { label: "Avances", icon: "chart-bar" },
  { label: "Bancos", icon: "objects-column" },
  { label: "Historial", icon: "history" },
  { label: "Perfil", icon: "user-edit" },
];
export function Sidebar({
  user,
  section,
  navigate,
  logout,
  busy,
}: {
  user: User;
  section: Section | null;
  navigate: (s: Section) => void;
  logout: () => void;
  busy: boolean;
}) {
  return (
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Secciones">
        {sections.map((s) => (
          <button
            key={s.label}
            disabled={busy}
            aria-current={s.label === section ? "page" : undefined}
            onClick={() => navigate(s.label)}
          >
            <Icon name={s.icon} />
            {s.label}
          </button>
        ))}
      </nav>
      <div className="profile">
        <Avatar id={user.avatar} />
        <div>
          <strong>{user.displayName}</strong>
          <small>
            {user.role === "admin" ? "Administrador" : "Estudiante"}
          </small>
        </div>
        <button
          className="icon-button"
          aria-label="Cerrar sesión"
          onClick={logout}
          disabled={busy}
        >
          <Icon name="sign-out" />
        </button>
      </div>
    </aside>
  );
}
export function Login({
  perform,
  busy,
  alert,
}: {
  perform: Perform;
  busy: boolean;
  alert: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <main className="login-page">
      <section className="jacket">
        <Brand />
        <div className="jacket-title">
          <h1>
            Practica
            <br />
            cuando quieras.
          </h1>
          <p className="login-copy">Sube tus cuestionarios, arma una ronda y vuelve a las preguntas que quieras repasar.</p>
        </div>
        <Atlas />
        <div className="jacket-foot">
          <Icon name="bookmark" /> Simulador de evaluación
        </div>
      </section>
      <section className="login-panel">
        <div className="login-form">
          <span className="signet">
            <Icon name="key" />
          </span>
          <h2>Iniciar sesión</h2>
          <p>Entra para retomar tu práctica.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void perform(async () => {
                await api("login", {
                  name: form.get("name"),
                  password: form.get("password"),
                });
                location.replace("/");
              });
            }}
          >
            <label>
              Usuario
              <input name="name" autoComplete="username" required />
            </label>
            <div className="field">
              <label htmlFor="password">Contraseña</label>
              <span className="password-field">
                <input
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  aria-label={
                    visible ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  aria-pressed={visible}
                  onClick={() => setVisible(!visible)}
                >
                  <Icon name={visible ? "eye-slash" : "eye"} />
                </button>
              </span>
            </div>
            {alert}
            <button className="primary" disabled={busy}>
              {busy ? "Entrando…" : "Entrar"}
              <Icon name="arrow-right" />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
