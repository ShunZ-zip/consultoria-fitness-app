"use client";
// Seção "Rotinas" do perfil do aluno (personal): lista por estado, criar, editar, arquivar, excluir (ocultar) e restaurar.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/client";
import { periodText, subtitle, VISIBILITY_LABEL, workoutLabel, WORKOUT_LABEL_NAMES, type RoutineStatus } from "../lib/routine";
import Icon from "./Icon";
import PopMenu from "./motion/PopMenu";
import SlidingTabs from "./motion/SlidingTabs";
import Skeleton from "./Skeleton";
import WorkoutMenu from "./WorkoutMenu";
import RoutineDialog, { type RoutineData } from "./RoutineDialog";

export interface RoutineItem extends RoutineData {
  studentId: string; status: RoutineStatus; storedStatus: RoutineStatus; workouts: number; hiddenReason: string | null; hiddenText: string | null;
}
const TABS: { k: RoutineStatus; l: string }[] = [{ k: "active", l: "Ativas" }, { k: "archived", l: "Arquivadas" }, { k: "deleted", l: "Excluídas" }];
interface RoutineWorkout { id: string; programId: string; name: string; routineId: string | null; isCurrent: boolean; status: string; logCount: number; runs?: number; lastRunAt?: string | null }

export const runsText = (v: { runs?: number; lastRunAt?: string | null }) => !v.runs || !v.lastRunAt ? "Seu aluno ainda não executou esse treino"
  : `Executado ${v.runs} ${v.runs === 1 ? "vez" : "vezes"}, última execução ${new Date(v.lastRunAt).toLocaleDateString("pt-BR")}`;

export default function RoutinesSection({ studentId, workouts, onMove, onChanged }: {
  studentId: string; workouts: RoutineWorkout[];
  onMove: (programId: string, direction: -1 | 1, routineId: string) => Promise<void>;
  onChanged?: () => void;
}) {
  const [list, setList] = useState<RoutineItem[] | null>(null);
  const [tab, setTab] = useState<RoutineStatus>("active");
  const [dialog, setDialog] = useState<RoutineItem | "new" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [sorting, setSorting] = useState(false);
  const [moving, setMoving] = useState(false);
  const [info, setInfo] = useState(""); const [error, setError] = useState("");

  const load = useCallback(async () => {
    const r = await api(`/students/${studentId}/routines`);
    if (r.ok) setList(r.data); else { setList([]); setError("Não foi possível carregar as rotinas."); }
  }, [studentId]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(it: RoutineItem, status: RoutineStatus, msg: string) {
    setError(""); setInfo("");
    const r = await api(`/routines/${it.id}/status`, "POST", { status });
    if (!r.ok) return setError("Não foi possível atualizar a rotina.");
    setInfo(r.data.autoArchiveTurnedOff ? `${msg} O arquivamento automático foi desligado, porque a rotina já venceu.` : msg); await load(); onChanged?.();
  }
  const shown = (list ?? []).filter((r) => r.status === tab);
  const count = (k: RoutineStatus) => (list ?? []).filter((r) => r.status === k).length;

  return (
    <section aria-labelledby="rt-h">
      <div className="row between" style={{ marginTop: 24 }}>
        <h2 id="rt-h" style={{ margin: 0 }}>Rotinas</h2>
        <button type="button" className="btn small" onClick={() => setDialog("new")}>+ Criar rotina</button>
      </div>
      <p className="muted">Uma rotina reúne os treinos de um período e leva as orientações gerais. O aluno só vê rotinas ativas e dentro da regra de visibilidade. Excluir apenas oculta: treinos e registros ficam guardados.</p>
      {error && <p className="err" role="alert">{error}</p>}{info && <p className="okmsg" role="status">{info}</p>}
      <SlidingTabs label="Estado das rotinas" value={tab} onChange={setTab} tabs={TABS.map((t) => ({ ...t, n: count(t.k) }))} />
      {list === null ? <Skeleton lines={2} /> : shown.length === 0 ? (
        <p className="muted">{tab === "active" ? "Nenhuma rotina ativa. Treinos sem rotina continuam visíveis para o aluno." : tab === "archived" ? "Nenhuma rotina arquivada." : "Nenhuma rotina excluída."}</p>
      ) : (
        <ul className="fb-list">
          {shown.map((r) => {
            const linked = workouts.filter((v) => v.routineId === r.id && (v.isCurrent ||
              (v.status === "draft" && !workouts.some((w) => w.programId === v.programId && w.isCurrent))));
            const expanded = openId === r.id;
            return (
            <li key={r.id} className="card rt-card">
              <div className="row between">
                <button type="button" className="ex-toggle fb-name" aria-expanded={expanded} aria-controls={`routine-${r.id}`}
                  onClick={() => { setOpenId(expanded ? null : r.id); setSorting(false); }}><b>{r.name}</b></button>
                <span className="tag">{r.workouts} {r.workouts === 1 ? "treino" : "treinos"}</span>
              </div>
              {subtitle(r.goal, r.level) && <div className="muted">{subtitle(r.goal, r.level)}</div>}
              <div className="muted">{periodText(r.startsOn, r.endsOn)}{r.hiddenText ? ` · ${r.hiddenText}` : ""}</div>
              {r.notes && <details className="rt-notes"><summary>Orientações gerais</summary><p>{r.notes}</p></details>}
              <div style={{ marginTop: 8 }}>
                <PopMenu label={`Ações da rotina ${r.name}`} text="Ações da rotina" items={[
                  { label: "Editar", onSelect: () => setDialog(r) },
                  ...(tab === "active" ? [{ label: "Arquivar", onSelect: () => { setStatus(r, "archived", `Rotina “${r.name}” arquivada; o aluno deixou de vê-la.`); } }] : []),
                  ...(tab !== "active" ? [{ label: "Restaurar", onSelect: () => { setStatus(r, "active", `Rotina “${r.name}” restaurada.`); } }] : []),
                  ...(tab !== "deleted" ? [{ label: "Excluir", icon: <Icon name="trash" />, onSelect: () => { setStatus(r, "deleted", `Rotina “${r.name}” excluída (oculta). Os treinos e registros continuam guardados.`); } }] : []),
                ]} />
              </div>
              {expanded && <div id={`routine-${r.id}`} className="rt-detail">
                <p className="muted">Tipo {WORKOUT_LABEL_NAMES[r.workoutLabel ?? "none"]} · Visibilidade {VISIBILITY_LABEL[r.visibility]} · Arquivamento automático {r.autoArchive ? "sim" : "não"}</p>
                <div className="row">
                  {linked.length > 1 && <button type="button" className="btn ghost small" aria-pressed={sorting}
                    onClick={() => setSorting(!sorting)}>{sorting ? "Concluir reordenação" : "Reordenar treinos"}</button>}
                  {tab !== "deleted" && <Link className="btn small" href={`/personal/treinos/novo?aluno=${studentId}&rotina=${r.id}`}>Adicionar treino</Link>}
                </div>
                {linked.length === 0 && <p className="muted">Nenhum treino nesta rotina.</p>}
                <ol className="rt-workouts">
                  {linked.map((v, i) => <li key={v.programId} className="row between">
                    <div>
                      {workoutLabel(r.workoutLabel, i) && <div className="muted">{workoutLabel(r.workoutLabel, i)}</div>}
                      <Link href={`/personal/treinos/${v.id}`}>{v.name}</Link>
                      <div className="muted">{v.status === "draft" ? "Rascunho" : runsText(v)}</div>
                    </div>
                    {!sorting && <WorkoutMenu id={v.id} name={v.name} onDeleted={() => { load(); onChanged?.(); }} />}
                    {sorting && <div className="row">
                      {([-1, 1] as const).map((direction) => <button type="button" className="btn ghost small" key={direction}
                        disabled={moving || (direction < 0 ? i === 0 : i === linked.length - 1)}
                        aria-label={`${direction < 0 ? "Subir" : "Descer"} ${v.name}`}
                        onClick={async () => { setMoving(true); try { await onMove(v.programId, direction, r.id); } finally { setMoving(false); } }}>
                        {direction < 0 ? "↑" : "↓"}
                      </button>)}
                    </div>}
                  </li>)}
                </ol>
              </div>}
              {r.status === "archived" && r.storedStatus === "active" && <p className="muted" style={{ margin: "8px 0 0", fontSize: 12 }}>Arquivada automaticamente pelo vencimento. Restaurar desliga o arquivamento automático desta rotina; para só estender o período, use Editar e mude a data de fim.</p>}
            </li>
          );})}
        </ul>
      )}
      {dialog && (
        <RoutineDialog studentId={studentId} routine={dialog === "new" ? null : dialog}
          onSaved={() => { setInfo(dialog === "new" ? "Rotina criada." : "Rotina salva."); setDialog(null); load(); onChanged?.(); }} onClose={() => setDialog(null)} />
      )}
    </section>
  );
}
