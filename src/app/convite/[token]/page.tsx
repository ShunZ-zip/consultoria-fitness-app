"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import LegalLinks from "../../../components/LegalLinks";
import PasswordInput from "../../../components/PasswordInput";
import SmoothInput from "../../../components/SmoothInput";
import Stage from "../../../components/Stage";
import Wordmark from "../../../components/Wordmark";
import { api, clearOfflineCache } from "../../../lib/client";

interface Invite { studentName: string; consultancyName: string; account: { name: string; email: string; role: string; member: boolean } | null }

export default function Convite() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [info, setInfo] = useState<Invite | null | undefined>(undefined);
  const [existing, setExisting] = useState(false);   // já tem conta: entra com e-mail e senha
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/invites/${token}`).then((r) => {
      setInfo(r.ok ? r.data : null);
      if (r.ok) setF((p) => ({ ...p, name: r.data.studentName }));
    });
  }, [token]);

  async function accept(body: object) {
    setBusy(true); setError("");
    const r = await api(`/invites/${token}/accept`, "POST", body);
    if (!r.ok) { setError(r.data?.error ?? "Falha ao aceitar"); setBusy(false); return; }
    await clearOfflineCache();
    router.replace("/");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    accept(existing ? { email: f.email, password: f.password } : f);
  }
  async function leave() {
    await api("/auth/logout", "POST"); await clearOfflineCache();
    setInfo((p) => p && { ...p, account: null }); setError("");
  }

  if (info === undefined) return <Stage><p className="muted">Carregando…</p></Stage>;
  if (info === null) return (
    <Stage>
      <h1>Convite inválido</h1>
      <p className="muted">Este convite expirou ou já foi usado. Peça um novo link ao seu personal.</p>
    </Stage>
  );
  const consultancy = <b style={{ color: "var(--text)" }}>{info.consultancyName}</b>;
  if (info.account) {
    const { account } = info;
    const trainer = account.role === "trainer";
    return (
      <Stage>
        <div style={{ marginBottom: 20 }}><Wordmark /></div>
        <h1>Olá, {account.name.split(" ")[0]}</h1>
        <p className="muted">
          {trainer ? <>Você está conectado como personal ({account.email}), e essa conta não entra como aluno. Saia para usar outra.</>
            : account.member ? <>Sua conta já faz parte de {consultancy}.</>
            : <>{consultancy} convidou você. Entre com a conta {account.email}; o que é das outras consultorias continua separado.</>}
        </p>
        <div className="card">
          {error && <p className="err">{error}</p>}
          <div className="row">
            {account.member && <button type="button" className="btn" onClick={() => router.replace("/")}>Abrir o app</button>}
            {!trainer && !account.member && <button type="button" className="btn" disabled={busy} onClick={() => accept({})}>Entrar nesta consultoria</button>}
            <button type="button" className="btn ghost" onClick={leave}>Usar outra conta</button>
          </div>
        </div>
        <LegalLinks />
      </Stage>
    );
  }
  return (
    <Stage>
      <div style={{ marginBottom: 20 }}><Wordmark /></div>
      <h1>Olá, {info.studentName.split(" ")[0]}</h1>
      <p className="muted">{consultancy} convidou você. {existing ? "Entre com a sua conta para ver os treinos." : "Crie seu acesso para ver os treinos."}</p>
      <form className="card" onSubmit={submit}>
        {!existing && <>
          <label htmlFor="n">Nome</label>
          <SmoothInput id="n" required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </>}
        <label htmlFor="e">E-mail</label>
        <SmoothInput id="e" type="text" inputMode="email" required autoComplete="username" autoCapitalize="none" spellCheck={false} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <label htmlFor="p">{existing ? "Senha" : "Senha (mín. 8 caracteres)"}</label>
        <PasswordInput id="p" minLength={existing ? 1 : 8} value={f.password} onChange={(password) => setF({ ...f, password })} autoComplete={existing ? "current-password" : "new-password"} />
        {error && <p className="err">{error}</p>}
        <div style={{ marginTop: 14 }}><button className="btn" disabled={busy}>{existing ? "Entrar nesta consultoria" : "Criar meu acesso"}</button></div>
        <button type="button" className="btn ghost small" style={{ marginTop: 10 }} onClick={() => { setExisting((v) => !v); setError(""); }}>{existing ? "Ainda não tenho conta" : "Já tenho conta"}</button>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 13 }}>Seus dados de saúde só você e seu personal veem.</p>
      </form>
      <LegalLinks />
    </Stage>
  );
}
