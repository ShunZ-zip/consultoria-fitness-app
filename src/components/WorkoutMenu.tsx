"use client";
// Menu "⋯" de um treino (personal): editar, ver como o aluno vê e excluir, com confirmação no próprio cartão.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../lib/client";
import Icon from "./Icon";
import HoldButton from "./motion/HoldButton";
import PopMenu from "./motion/PopMenu";

export default function WorkoutMenu({ id, name, onDeleted }: { id: string; name: string; onDeleted: () => void }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setError("");
    const r = await api(`/versions/${id}/workout`, "DELETE");
    if (!r.ok) return setError("Não foi possível excluir o treino.");
    setConfirming(false); onDeleted();
  }

  if (confirming) return (
    <div className="workout-confirm" role="alertdialog" aria-label={`Excluir o treino ${name}`}>
      <span>Excluir “{name}”? Ele sai para você e para o aluno. O que já foi registrado continua guardado.</span>
      <span className="row">
        <HoldButton question={`Excluir o treino “${name}”?`} onConfirm={() => { remove(); }}><Icon name="trash" />Segure para excluir</HoldButton>
        <button type="button" className="btn ghost small" onClick={() => setConfirming(false)}>Cancelar</button>
      </span>
      {error && <span className="err" role="alert">{error}</span>}
    </div>
  );
  return <span className="workout-menu"><PopMenu label={`Ações do treino ${name}`} text="" items={[
    { label: "Editar", onSelect: () => router.push(`/personal/treinos/novo?editar=${id}`) },
    { label: "Visão do aluno", onSelect: () => router.push(`/personal/treinos/${id}?aba=aluno`) },
    { label: "Excluir", icon: <Icon name="trash" />, onSelect: () => setConfirming(true) },
  ]} /></span>;
}
