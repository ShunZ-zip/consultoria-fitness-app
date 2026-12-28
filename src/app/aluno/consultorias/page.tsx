"use client";
// Porta de entrada do aluno que já está conectado: escolher a consultoria e seguir para o início.
import Link from "next/link";
import { useEffect, useState } from "react";
import Backdrop from "../../../components/Backdrop";
import Icon from "../../../components/Icon";
import ThemeToggle from "../../../components/ThemeToggle";
import Wordmark from "../../../components/Wordmark";
import { api, useMe } from "../../../lib/client";

interface Consultancy { id: string; name: string; trainerName: string | null }

export default function Consultorias() {
  const { me, logout } = useMe("student");
  const [list, setList] = useState<Consultancy[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!me) return;
    api("/me/consultancies").then((r) => (r.ok ? setList(r.data) : setFailed(true))).catch(() => setFailed(true));
  }, [me]);

  return (
    <div className="shell-root land">
      <Backdrop />
      <header className="land-top wrap row between"><Wordmark /><ThemeToggle /></header>
      <main className="consult wrap">
        <h1>Selecione a consultoria</h1>
        {me && <p className="muted">Olá, {me.name}. Estas são as consultorias da sua conta.</p>}
        {failed && <p className="err" role="alert">Não deu para carregar. <Link href="/aluno">Ir para o início</Link></p>}
        {!failed && !list && <p className="muted" role="status">Carregando…</p>}
        {list?.map((c) => (
          <Link key={c.id} href="/aluno" className="card consult-card">
            <span>
              <b>{c.name}</b>
              {c.trainerName && <span className="muted">com {c.trainerName}</span>}
            </span>
            <span className="tag pub">Entrar</span>
          </Link>
        ))}
        <button type="button" className="btn ghost small" onClick={logout}><Icon name="user" />Sair da conta</button>
      </main>
    </div>
  );
}
