"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import BackLink from "../../../../components/BackLink";
import Icon from "../../../../components/Icon";
import HoldButton from "../../../../components/motion/HoldButton";
import PopMenu from "../../../../components/motion/PopMenu";
import SlidingTabs from "../../../../components/motion/SlidingTabs";
import Shell from "../../../../components/Shell";
import SideDemo from "../../../../components/SideDemo";
import StudentPreview from "../../../../components/StudentPreview";
import { api, diffClass, fmtDiff, useMe } from "../../../../lib/client";
import { prescribedText, SET_TYPE_LABEL, type PrescribedSetView } from "../../../../lib/format";
import type { MuscleVolume } from "../../../../lib/volume";

interface Row {
  exerciseName: string; performedName: string | null; setPosition: number; versionSetId: string; setType: string;
  prescribed: PrescribedSetView;
  done: { reps: number | null; loadKg: number | null; rir: number | null; restS: number | null; note: string | null } | null;
  diff: { reps: number | null; loadKg: number | null; rir: number | null; restS: number | null } | null;
}
interface DoneSet { position: number | null; reps: number | null; loadKg: number | null; rir: number | null; restS: number | null; note: string | null }
interface Adaptations {
  originalOrder: string[]; adaptedOrder: string[] | null;
  substitutions: { prescribed: string; performed: string }[];
  extraExercises: { name: string; sets: DoneSet[] }[];
  extraSets: (DoneSet & { exerciseName: string; performedName: string | null })[];
}
interface PreviewExercise {
  id: string; exerciseId?: string; name: string; combinationId?: string | null;
  alternatives?: { id: string; name: string }[];
  sets: (PrescribedSetView & { id: string; position: number })[];
}
interface Cmp {
  version: {
    id: string; name: string; status: "draft" | "published"; studentName: string; studentId: string;
    programId: string; version: number; isCurrent: boolean;
    exercises: PreviewExercise[];
  };
  logs: { id: string; startedAt: string; finishedAt: string | null; note: string | null; adaptations: Adaptations; rows: Row[] }[];
}
interface VersionItem { id: string; programId: string; name: string; version: number; status: string; isCurrent: boolean; studentId: string; routineId: string | null; logCount: number }

type Tab = "treino" | "aluno" | "resultados";
const repsLine = (sets: PrescribedSetView[]) => {
  const reps = sets.flatMap((s) => [s.reps, s.repsMax]).filter((n): n is number => n != null);
  if (!reps.length) return "";
  const min = Math.min(...reps), max = Math.max(...reps);
  return ` · ${min === max ? min : `${min}–${max}`} reps`;
};
const doneText = (s: DoneSet) => `${s.reps ?? "—"} × ${s.loadKg != null ? `${s.loadKg} kg` : "—"}${s.rir != null ? ` · RIR ${s.rir}` : ""}${s.restS != null ? ` · desc. ${s.restS}s` : ""}`;
const hasAdaptations = (a: Adaptations) => !!a.adaptedOrder || a.substitutions.length + a.extraExercises.length + a.extraSets.length > 0;

export default function Treino() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { me, logout } = useMe("trainer");
  const [data, setData] = useState<Cmp | null>(null);
  const [volume, setVolume] = useState<{ indirectWeight: number; muscles: MuscleVolume[] } | null>(null);
  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [tab, setTab] = useState<Tab>("treino");
  const [tplName, setTplName] = useState("");
  const [panel, setPanel] = useState<"" | "modelo" | "excluir">("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => { if (new URLSearchParams(window.location.search).get("aba") === "aluno") setTab("aluno"); }, []);

  const load = useCallback(async () => {
    const [c, v, vs] = await Promise.all([api(`/versions/${id}/comparison`), api(`/versions/${id}/volume`), api("/versions")]);
    if (!c.ok) return setError(c.status === 404 ? "Treino não encontrado." : "Falha ao carregar.");
    setData(c.data);
    if (v.ok) setVolume(v.data);
    if (vs.ok) setVersions(vs.data as VersionItem[]);
  }, [id]);
  useEffect(() => { if (me) load(); }, [me, load]);

  async function act(fn: () => Promise<{ ok: boolean; data: any }>, after?: (d: any) => void) {
    setError(""); setInfo("");
    const r = await fn();
    if (!r.ok) return setError(r.data?.error ?? "Falha na operação");
    after ? after(r.data) : load();
  }

  async function downloadPdf(title: string, exercises: PreviewExercise[]) {
    try {
      const { downloadWorkoutPdf } = await import("../../../../lib/workoutPdf");
      downloadWorkoutPdf(title, exercises as never);
    } catch { setError("Não foi possível baixar o PDF. Tente novamente."); }
  }

  const v = data?.version;
  const published = v?.status === "published";
  const editable = !!v && (!published || v.isCurrent);
  // Um por treino: a versão atual, ou o rascunho quando ainda não foi publicado.
  const siblings = !v ? [] : versions.filter((x) => x.studentId === v.studentId && (x.isCurrent ||
    (x.status === "draft" && !versions.some((w) => w.programId === x.programId && w.isCurrent))));
  const routineId = versions.find((x) => x.id === v?.id)?.routineId ?? null;
  const sequence = siblings.filter((x) => x.routineId === routineId);
  const at = sequence.findIndex((x) => x.programId === v?.programId);
  const older = versions.filter((x) => x.programId === v?.programId && x.id !== v?.id && x.logCount > 0).sort((a, b) => b.version - a.version);
  const current = versions.find((x) => x.programId === v?.programId && x.isCurrent);
  const workSets = v?.exercises.flatMap((e) => e.sets).filter((s) => (s.setType ?? "work") === "work") ?? [];
  const load_ = Math.round(workSets.reduce((n, s) => n + (s.reps ?? 0) * (s.loadKg ?? 0), 0));
  const muscles = volume?.muscles.filter((m) => m.direct > 0) ?? [];
  return (
    <Shell me={me} logout={logout}>
      <BackLink />
      {error && <p className="err">{error}</p>}
      {info && <p className="okmsg">{info}</p>}
      {v && data && (
        <>
          <div className="row between">
            <h1>{v.name} <span className="sub">· {v.studentName}</span></h1>
            {!published && <span className="tag">Rascunho</span>}
          </div>
          {sequence.length > 1 && at >= 0 && (
            <nav className="workout-pager" aria-label="Outros treinos do aluno">
              {at > 0 ? <Link href={`/personal/treinos/${sequence[at - 1].id}`}>‹ Anterior</Link> : <span />}
              <span className="muted">{at + 1} de {sequence.length}</span>
              {at < sequence.length - 1 ? <Link href={`/personal/treinos/${sequence[at + 1].id}`}>Próximo ›</Link> : <span />}
            </nav>
          )}
          {published && !v.isCurrent && (
            <p className="muted">Ficha antiga, guardada no histórico. {current && <Link href={`/personal/treinos/${current.id}`}>Abrir a atual</Link>}</p>
          )}

          {editable && (
            <div className="row workout-actions">
              <Link className="btn small" href={`/personal/treinos/novo?editar=${v.id}`}>Editar treino</Link>
              <Link className="btn ghost small" href={`/personal/treinos/novo?editar=${v.id}&adicionar=1`}><Icon name="plus" />Adicionar exercício</Link>
              {!published && <button type="button" className="btn small" onClick={() => act(() => api(`/versions/${id}/publish`, "POST"))}>Publicar para o aluno</button>}
              <PopMenu label="Mais opções do treino" text="Mais" items={[
                { label: "Baixar PDF", onSelect: () => { downloadPdf(v.name, v.exercises); } },
                { label: "Salvar como modelo", onSelect: () => { setTplName(v.name); setPanel("modelo"); } },
                { label: "Excluir treino", icon: <Icon name="trash" />, onSelect: () => setPanel("excluir") },
              ]} />
            </div>
          )}
          {panel === "modelo" && (
            <div className="card row">
              <input style={{ maxWidth: 260 }} placeholder="Nome do modelo" aria-label="Nome do modelo" value={tplName} onChange={(e) => setTplName(e.target.value)} />
              <button type="button" className="btn small" disabled={!tplName.trim()} onClick={() => act(() => api("/templates", "POST", { name: tplName, versionId: id }), () => { setInfo(`Modelo “${tplName}” salvo.`); setPanel(""); })}>Salvar</button>
              <button type="button" className="btn ghost small" onClick={() => setPanel("")}>Cancelar</button>
            </div>
          )}
          {panel === "excluir" && (
            <div className="card workout-confirm" role="alertdialog" aria-label="Excluir treino">
              <span>Excluir “{v.name}”? Ele sai para você e para o aluno. O que já foi registrado continua guardado.</span>
              <span className="row">
                <HoldButton question={`Excluir o treino “${v.name}”?`} onConfirm={() => { act(() => api(`/versions/${id}/workout`, "DELETE"), () => router.replace(`/personal/alunos/${v.studentId}`)); }}>
                  <Icon name="trash" />Segure para excluir
                </HoldButton>
                <button type="button" className="btn ghost small" onClick={() => setPanel("")}>Cancelar</button>
              </span>
            </div>
          )}

          <SlidingTabs label="Seções do treino" value={tab} onChange={setTab} tabs={[
            { k: "treino", l: "Treino" }, { k: "aluno", l: "Visão do aluno" }, ...(published ? [{ k: "resultados" as const, l: "Resultados" }] : []),
          ]} />

          {tab === "aluno" && <StudentPreview versionId={id} studentId={v.studentId} studentName={v.studentName} />}

          {tab === "treino" && (
            <div className="workout-layout">
              <section aria-label="Exercícios">
                {v.exercises.length > 1 && (
                  <button type="button" className="btn ghost small" onClick={() =>
                    setExpanded(expanded.size === v.exercises.length ? new Set() : new Set(v.exercises.map((e) => e.id)))}>
                    {expanded.size === v.exercises.length ? "Recolher todos" : "Expandir todos"}
                  </button>
                )}
                <ol className="workout-list">
                  {v.exercises.map((e, i) => <li key={e.id}>
                    <button type="button" className="ex-toggle" aria-expanded={expanded.has(e.id)} aria-controls={`presc-${e.id}`}
                      onClick={() => setExpanded((prev) => {
                        const next = new Set(prev);
                        if (next.has(e.id)) next.delete(e.id); else next.add(e.id);
                        return next;
                      })}>
                      <span aria-hidden="true">{expanded.has(e.id) ? "▾" : "▸"}</span>
                      <span><b>{e.name}</b><span className="muted workout-list-sub">{e.sets.length} {e.sets.length === 1 ? "série" : "séries"}{repsLine(e.sets)}{e.combinationId ? " · combinado" : ""}</span></span>
                    </button>
                    {expanded.has(e.id) && <div id={`presc-${e.id}`} className="workout-open">
                      <div><ul className="prescription-sets">
                        {e.sets.map((s) => <li key={s.id}>
                          <b>Série {s.position}{s.setType && s.setType !== "work" ? ` · ${SET_TYPE_LABEL[s.setType]}` : ""}</b>
                          <span>{prescribedText(s)}{s.restS != null ? ` · Descanso ${s.restS}s` : ""}</span>
                          {s.tempo && <span>Cadência {s.tempo}</span>}
                          {s.note && <span className="muted">{s.note}</span>}
                        </li>)}
                      </ul>
                      {editable && <Link className="btn ghost small" href={`/personal/treinos/novo?editar=${v.id}&exercicio=${i}`} aria-label={`Editar ${e.name}`}>Editar</Link>}</div>
                      {e.exerciseId && <SideDemo exerciseId={e.exerciseId} name={e.name} />}
                    </div>}
                  </li>)}
                </ol>
              </section>
              <aside className="card workout-summary" aria-label="Resumo do treino">
                <b>Resumo do treino</b>
                <dl>
                  <div><dt>Séries prescritas</dt><dd>{workSets.length}</dd></div>
                  <div><dt>Volume de carga</dt><dd>{load_ ? `${load_.toLocaleString("pt-BR")} kg` : "—"}</dd></div>
                </dl>
                {muscles.length > 0 && <>
                  <span className="muted">Séries por grupo muscular</span>
                  <ul data-testid="volume">{muscles.map((m) => <li key={m.muscle}><span>{m.muscle}</span><b>{m.direct}</b></li>)}</ul>
                </>}
              </aside>
            </div>
          )}

          {tab === "resultados" && published && (
            <>
              <h2>Prescrito × realizado</h2>
              {data.logs.length === 0 && <p className="muted">O aluno ainda não registrou esta ficha.</p>}
              {older.length > 0 && <p className="muted">Antes das últimas edições: {older.map((x, i) => <span key={x.id}>{i > 0 && " · "}<Link href={`/personal/treinos/${x.id}`}>ficha {x.version} ({x.logCount} {x.logCount === 1 ? "registro" : "registros"})</Link></span>)}</p>}
              {data.logs.map((l) => (
                <div className="card" key={l.id} data-testid="comparison">
                  <div className="row between">
                    <b>{new Date(l.startedAt).toLocaleString("pt-BR")}</b>
                    <span className="tag">{l.finishedAt ? "Concluído" : "Em andamento"}</span>
                  </div>
                  {l.note && <p className="muted">Obs. do aluno: {l.note}</p>}
                  {hasAdaptations(l.adaptations) && (
                    <div style={{ margin: "10px 0", padding: "10px 12px", borderLeft: "4px solid var(--b)", background: "var(--panel)" }} data-testid="adaptations">
                      <b className="hf" style={{ fontSize: 12, letterSpacing: ".1em" }}>Adaptações do aluno (a prescrição não foi alterada)</b>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 14 }}>
                        {l.adaptations.adaptedOrder && <li>Ordem: {l.adaptations.originalOrder.join(" → ")} <b>⇒</b> {l.adaptations.adaptedOrder.join(" → ")}</li>}
                        {l.adaptations.substitutions.map((s) => <li key={s.prescribed}>{s.prescribed} <b>⇒</b> {s.performed}</li>)}
                        {l.adaptations.extraSets.map((s, i) => <li key={`xs${i}`}>Série extra em {s.performedName ?? s.exerciseName}: {doneText(s)}</li>)}
                        {l.adaptations.extraExercises.map((x) => <li key={x.name}>Exercício extra: {x.name}{x.sets.length ? ` — ${x.sets.map(doneText).join(" · ")}` : ""}</li>)}
                      </ul>
                    </div>
                  )}
                  <table>
                    <thead>
                      <tr><th>Exercício</th><th className="num">Série</th><th className="num">Prescrito</th><th className="num">Realizado</th><th className="num">Dif. reps</th><th className="num">Dif. carga</th><th className="num">Desc. real</th></tr>
                    </thead>
                    <tbody>
                      {l.rows.map((r) => (
                        <tr key={r.versionSetId}>
                          <td>{r.setPosition === 1 ? <>{r.exerciseName}{r.performedName && <span className="muted"> ⇒ {r.performedName}</span>}</> : ""}</td>
                          <td className="num">{r.setPosition}{r.setType !== "work" ? ` (${SET_TYPE_LABEL[r.setType].slice(0, 5)}.)` : ""}</td>
                          <td className="num">{prescribedText(r.prescribed)}</td>
                          <td className="num">{r.done ? `${r.done.reps ?? "—"} × ${r.done.loadKg != null ? `${r.done.loadKg} kg` : "—"}${r.done.rir != null ? ` · RIR ${r.done.rir}` : ""}` : "não feito"}</td>
                          <td className={`num ${diffClass(r.diff?.reps)}`}>{fmtDiff(r.diff?.reps)}</td>
                          <td className={`num ${diffClass(r.diff?.loadKg)}`}>{fmtDiff(r.diff?.loadKg)}</td>
                          <td className="num muted">{r.done?.restS != null ? `${r.done.restS} s` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {l.rows.some((r) => r.done?.note) && (
                    <p className="muted">{l.rows.filter((r) => r.done?.note).map((r) => `${r.exerciseName} #${r.setPosition}: ${r.done!.note}`).join(" · ")}</p>
                  )}
                </div>
              ))}
            </>
          )}
        </>
      )}
    </Shell>
  );
}
