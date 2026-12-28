"use client";
import Link from "next/link";
import ProgressButton from "../../../components/motion/ProgressButton";
import { useCallback, useEffect, useState } from "react";
import FieldsForm from "../../../components/FieldsForm";
import Icon from "../../../components/Icon";
import Shell from "../../../components/Shell";
import type { Answers, Field } from "../../../lib/assessment";
import { api, useMe } from "../../../lib/client";
import { uid } from "../../../lib/uid";

interface Data { questions: Field[]; frequencyDays: number; due: boolean; nextAt: string | null; last: { id: string; createdAt: string } | null; disclaimer: string }

export default function Checkin() {
  const { me, logout } = useMe("student");
  const [data, setData] = useState<Data | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rid] = useState(() => uid());

  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try { const r = await api("/me/checkin"); if (r.ok) setData(r.data); else setFailed(true); } catch { setFailed(true); }
  }, []);
  useEffect(() => { if (me) load(); }, [me, load]);

  async function submit() {
    setBusy(true); setError(""); setErrors({});
    const r = await api("/me/checkin", "POST", { id: rid, answers });
    setBusy(false);
    if (r.status === 400) {
      setErrors(r.data?.errors ?? {}); setError("Responda as perguntas obrigatórias (*) antes de enviar.");
      // leva a pessoa até a primeira pergunta que falta
      window.setTimeout(() => document.querySelector(".ff-q .err")?.closest(".ff-q")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
      return false;
    }
    if (!r.ok) { setError(r.data?.error ?? "Não foi possível enviar."); return false; }
    window.setTimeout(() => { setDone(true); load(); }, 900);
  }

  const questions = data?.questions ?? [];
  const answered = questions.filter((q) => { const v = answers[q.id]; return v !== undefined && v !== null && v !== ""; }).length;

  return (
    <Shell me={me} logout={logout}>
      <div className="ck">
        <p><Link href="/aluno">← Meus treinos</Link></p>
        <h1>Check-in semanal</h1>
        {failed && !data && (
          <div className="card"><p style={{ marginTop: 0 }}>Não deu para carregar o check-in.</p><button className="btn" onClick={load}>Tentar de novo</button></div>
        )}
        {!failed && !data && <div className="card" aria-busy="true"><p className="muted" style={{ margin: 0 }}>Carregando…</p></div>}
        {data && (
          done || (!data.due && data.last) ? (
            <div className="card ck-ok" role="status">
              <span className="ck-ok-ic" aria-hidden="true"><Icon name="check" /></span>
              <h2>{done ? "Check-in enviado" : "Você está em dia"}</h2>
              <p className="muted">
                {done ? "Seu personal vai ver as respostas." : data.nextAt ? `O próximo é em ${new Date(data.nextAt).toLocaleDateString("pt-BR")}.` : ""}
              </p>
              <Link className="btn" href="/aluno">Ver meus treinos</Link>
            </div>
          ) : (
            <div className="card">
              <p style={{ marginTop: 0 }}>Como foi sua semana? Leva menos de um minuto.</p>
              <div className="ck-progress">
                <progress max={questions.length} value={answered} aria-label="Perguntas respondidas" />
                <span className="muted">{answered} de {questions.length}</span>
              </div>
              <FieldsForm fields={questions} value={answers} errors={errors}
                onChange={(v) => {
                  setAnswers(v);
                  // some o aviso das perguntas que acabaram de ser respondidas
                  setErrors((e) => Object.fromEntries(Object.entries(e).filter(([id]) => v[id] === answers[id])));
                  setError("");
                }} idPrefix="ck" />
              {error && <p className="err" role="alert">{error}</p>}
              <ProgressButton className="btn ck-send" disabled={busy} onRun={submit}>Enviar check-in</ProgressButton>
              <p className="muted ck-note">{data.disclaimer}</p>
            </div>
          )
        )}
      </div>
    </Shell>
  );
}
