"use client";
// Porta de entrada do aluno que já está conectado: escolher a consultoria e seguir para o início.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Backdrop from "../../../components/Backdrop";
import Icon from "../../../components/Icon";
import ThemeToggle from "../../../components/ThemeToggle";
import Wordmark from "../../../components/Wordmark";
import { api, clearOfflineCache, useMe } from "../../../lib/client";

interface Consultancy { id: string; name: string; trainerName: string | null; active: boolean }

export default function Consultorias() {
  const { me, logout } = useMe("student");
  const [list, setList] = useState<Consultancy[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [entering, setEntering] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (!me) return;
    api("/me/consultancies").then((r) => (r.ok ? setList(r.data) : setFailed(true))).catch(() => setFailed(true));
  }, [me]);

  /** Passa a sessão para a consultoria escolhida e esquece o que estava guardado da anterior. */
  async function enter(c: Consultancy) {
    setError("");
    if (!c.active) {
      setEntering(c.id);
      const r = await api("/me/consultancies", "POST", { consultancyId: c.id }).catch(() => null);
      if (!r?.ok) { setEntering(""); return setError("Não deu para entrar nesta consultoria. Tente de novo."); }
      await clearOfflineCache();
      window.dispatchEvent(new Event("cf-me-changed"));
    }
    router.push("/aluno");
  }

  return (
    <div className="shell-root land">
      <Backdrop />
      <header className="land-top wrap row between"><Wordmark /><ThemeToggle /></header>
      <main className="consult wrap">
        <h1>Selecione a consultoria</h1>
        {me && <p className="muted">Olá, {me.name}. Estas são as consultorias da sua conta.</p>}
        {failed && <p className="err" role="alert">Não deu para carregar. <Link href="/aluno">Ir para o início</Link></p>}
        {!failed && !list && <p className="muted" role="status">Carregando…</p>}
        {error && <p className="err" role="alert">{error}</p>}
        {list?.map((c) => (
          <button key={c.id} type="button" className="card consult-card" disabled={!!entering} onClick={() => enter(c)}>
            <span>
              <b>{c.name}</b>
              {c.trainerName && <span className="muted">com {c.trainerName}</span>}
            </span>
            <span className="tag pub">{entering === c.id ? "Entrando…" : "Entrar"}</span>
          </button>
        ))}
        <button type="button" className="btn ghost small" onClick={logout}><Icon name="user" />Sair da conta</button>
      </main>
    </div>
  );
}
