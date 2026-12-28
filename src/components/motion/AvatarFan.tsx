"use client";
import { initials } from "../../lib/motion";

/** "Fotos em leque" com as iniciais (o app não guarda fotos): juntas em pilha, abrem em leque ao passar o mouse ou focar. */
export default function AvatarFan({ people, selected, onSelect, label }: {
  people: { id: string; name: string; count: number }[]; selected: string | null; onSelect: (id: string | null) => void; label: string;
}) {
  if (!people.length) return null;
  return (
    <div className="fan-row">
      <span className="muted" id="fan-label">{label}</span>
      <div className="fan" role="group" aria-labelledby="fan-label">
        {people.map((p, i) => (
          <button key={p.id} type="button" className="fan-item" style={{ ["--tilt" as string]: `${(i - (people.length - 1) / 2) * 6}deg` }}
            aria-pressed={selected === p.id} aria-label={`${p.name}: ${p.count} tarefa(s) em aberto`} title={p.name}
            onClick={() => onSelect(selected === p.id ? null : p.id)}>
            {initials(p.name)}
          </button>
        ))}
      </div>
      {selected && <span className="muted" role="status">Destacando: {people.find((p) => p.id === selected)?.name}</span>}
    </div>
  );
}
