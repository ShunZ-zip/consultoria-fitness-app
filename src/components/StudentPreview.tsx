"use client";
// "Visão do aluno": a própria tela de treino do aluno, em modo de teste. Dá para iniciar, registrar e concluir;
// nada é enviado ao servidor.
import { useState } from "react";
import Icon from "./Icon";
import WorkoutRunner from "./WorkoutRunner";

export default function StudentPreview({ versionId, studentId, studentName }: {
  versionId: string; studentId: string; studentName: string;
}) {
  const [run, setRun] = useState(0);
  return (
    <div className="student-preview">
      <p className="muted">Modo de teste: é a tela de {studentName}, e você pode iniciar, registrar e concluir. Nada aqui é gravado.</p>
      <button type="button" className="btn ghost small" onClick={() => setRun((n) => n + 1)}><Icon name="refresh" />Recomeçar teste</button>
      <div className="student-phone">
        <WorkoutRunner key={`${versionId}:${run}`} id={versionId} preview={{ studentId }} />
      </div>
    </div>
  );
}
