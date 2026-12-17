import type { Emblem } from "./emblems";
export type User = {
  id: number;
  username: string;
  role: "admin" | "student";
  displayName: string;
  avatar: Emblem;
};
export type Bank = { id: number; title: string; quantity: number; seen:number; failed:number; needsReview:number };
export type FailedQuestion = { id:number; stem:string; failures:number; streak:number; mastered:boolean };
export type SessionRow = {
  number: number;
  bank_id: number;
  id: number;
  title: string;
  started_at: string;
  finished_at: string | null;
  answered: number;
  correct: number;
  total: number;
};
export type Dashboard = { banks: Bank[]; rounds: SessionRow[] };
export type Question = {
  position: number;
  stem: string;
  choices: string[];
  chosen: number | null;
  answer: number | null;
  reason: string | null;
};
export type Round = {
  number: number | null;
  id: number;
  title: string;
  finished_at: string | null;
  items: Question[];
};
export type Section = "Panel" | "Bancos" | "Historial" | "Avances" | "Perfil";
export type Perform = (work: () => Promise<void>) => Promise<void>;

type Replies = {
  failed: FailedQuestion[];
  profile: Pick<User, "displayName" | "avatar">;
  login: { ok: true };
  logout: { ok: true };
  start: { id: number };
  upload: { id: number };
  dashboard: Dashboard;
  round: Round;
  answer: Round;
  reason: Round;
};
export async function api<K extends keyof Replies>(
  action: K,
  body: Record<string, unknown> = {},
): Promise<Replies[K]> {
  const response = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 401 && action !== "login") {
    location.replace("/");
    throw new Error("La sesión ha vencido.");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "No se ha podido completar la operación.");
  }
  return response.json();
}
export const percent = (correct: number, total: number) =>
  total ? Math.round((100 * correct) / total) : 0;
export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("es-EC", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value.replace(" ", "T") + "Z"));
}
