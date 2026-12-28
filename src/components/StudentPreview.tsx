"use client";
// "Visão do aluno": repete o modo visualização da tela de treino do aluno, sem registrar nada.
import { useEffect, useState } from "react";
import { api } from "../lib/client";
import { prescribedText, SET_TYPE_LABEL, type PrescribedSetView } from "../lib/format";
import Icon from "./Icon";
import SideDemo from "./SideDemo";

export interface PreviewExercise {
  id: string; exerciseId?: string; name: string; combinationId?: string | null;
  alternatives?: { id: string; name: string }[];
  sets: (PrescribedSetView & { id: string; position: number })[];
}
interface Perms { downloadPdf?: boolean; substituteAuthorized?: boolean; adjustRest?: boolean }

export default function StudentPreview({ studentId, studentName, name, exercises }: {
  studentId: string; studentName: string; name: string; exercises: PreviewExercise[];
}) {
  const [perms, setPerms] = useState<Perms>({});
  useEffect(() => { api(`/students/${studentId}/permissions`).then((r) => { if (r.ok) setPerms(r.data.permissions ?? r.data); }); }, [studentId]);
  const cols = perms.adjustRest ? ["Reps", "Carga usada (kg)", "RIR", "Desc. real (s)"] : ["Reps", "Carga usada (kg)", "RIR"];

  return (
    <div className="student-preview">
      <p className="muted">É assim que {studentName} vê este treino antes de começar. Nada aqui é registrado.</p>
      <div className="student-phone">
        <h3>{name}</h3>
        {perms.downloadPdf && <span className="btn ghost small" aria-hidden="true">Baixar treino em PDF</span>}
        <section className="run-banner" aria-label="Modo visualização">
          <button type="button" className="btn big" disabled><Icon name="play" />Iniciar treino</button>
          <p>Você está no “modo visualização”. Toque em <b>Iniciar treino</b> para começar a registrar.</p>
        </section>
        {exercises.map((e) => (
          <article className="card training-exercise" key={e.id}>
            <b>{e.name}</b>
            {e.combinationId && <span className="tag">Combinado</span>}
            <div className="training-exercise-grid">
              <div>
                {perms.substituteAuthorized && !!e.alternatives?.length && (
                  <select aria-label={`Substituir ${e.name}`} disabled><option>Exercício prescrito</option></select>
                )}
                {e.sets.map((s) => (
                  <div key={s.id} className="logset">
                    <div className="ref muted">
                      Série {s.position}{s.setType && s.setType !== "work" ? ` · ${SET_TYPE_LABEL[s.setType]}` : ""}<br />
                      <span style={{ color: "var(--text)" }}>{prescribedText(s)}</span><br />
                      prescrito{s.restS != null ? ` · desc. ${s.restS}s` : ""}{s.tempo ? ` · cad. ${s.tempo}` : ""}{s.note && <><br /><i>{s.note}</i></>}
                    </div>
                    {cols.map((c) => <label key={c}>{c}<input disabled value={c.startsWith("Carga") && s.loadKg != null ? String(s.loadKg) : ""} readOnly /></label>)}
                  </div>
                ))}
              </div>
              {e.exerciseId && (
                <aside aria-label={`Demonstração de ${e.name}`}><SideDemo exerciseId={e.exerciseId} name={e.name} /></aside>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
