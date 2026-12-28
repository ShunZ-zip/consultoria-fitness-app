"use client";
// "O que fazer agora": junta as pendências do aluno (treino, check-in, avaliação, mensagens e cobranças).
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../lib/client";
import Icon, { type IconName } from "./Icon";

export interface TodoWorkout { id: string; name: string; lastRunAt?: string | null }
interface Todo { href: string; icon: IconName; title: string; detail: string; pending: boolean }

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function TodoSummary({ workouts }: { workouts: TodoWorkout[] | null }) {
  const [other, setOther] = useState<Todo[] | null>(null);
  useEffect(() => {
    let live = true;
    const get = (path: string) => api(path).then((r) => (r.ok ? r.data : null)).catch(() => null);
    Promise.all([get("/me/checkin"), get("/me/assessments"), get("/chat/unread"), get("/me/billing")]).then(([ck, av, chat, bill]) => {
      if (!live) return;
      const todos: Todo[] = [];
      if (ck) todos.push({ href: "/aluno/checkin", icon: "pulse", title: "Check-in semanal", pending: ck.due, detail: ck.due ? "Para responder" : "Em dia" });
      const open = (av ?? []).filter((x: { status: string }) => x.status === "pending").length;
      if (av) todos.push({ href: "/aluno/avaliacoes", icon: "clipboard", title: "Avaliação", pending: open > 0, detail: open ? plural(open, "para preencher", "para preencher") : "Nada pendente" });
      if (chat?.count) todos.push({ href: "/aluno/chat", icon: "chat", title: "Conversa", pending: true, detail: plural(chat.count, "mensagem nova", "mensagens novas") });
      const owed = (bill?.charges ?? []).filter((c: { status: string }) => ["pending", "overdue", "failed"].includes(c.status)).length;
      if (owed) todos.push({ href: "/aluno/pagamentos", icon: "card", title: "Pagamentos", pending: true, detail: plural(owed, "cobrança em aberto", "cobranças em aberto") });
      setOther(todos);
    });
    return () => { live = false; };
  }, []);

  // sugere o treino há mais tempo sem ser feito (os nunca feitos vêm primeiro)
  const next = [...(workouts ?? [])].sort((a, b) => (a.lastRunAt ?? "").localeCompare(b.lastRunAt ?? ""))[0];
  const today = new Date().toDateString();
  const trained = (workouts ?? []).some((w) => w.lastRunAt && new Date(w.lastRunAt).toDateString() === today);
  if (!other || !workouts) return <p className="muted" role="status">Carregando suas pendências…</p>;
  const todos: Todo[] = [
    ...(next ? [{ href: `/aluno/treino/${next.id}`, icon: "dumbbell" as IconName, title: "Treino", pending: !trained, detail: trained ? "Você já treinou hoje" : next.name }] : []),
    ...other,
  ].sort((a, b) => Number(b.pending) - Number(a.pending));
  const count = todos.filter((t) => t.pending).length;

  return (
    <section aria-labelledby="todo-h">
      <h2 id="todo-h">{count ? `Para fazer (${count})` : "Tudo em dia"}</h2>
      <ul className="todo-list">
        {todos.map((t) => (
          <li key={t.title}>
            <Link href={t.href} className={`card todo${t.pending ? " is-pending" : ""}`}>
              <Icon name={t.pending ? t.icon : "check"} />
              <span><b>{t.title}</b><span className="muted">{t.detail}</span></span>
              <span aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
