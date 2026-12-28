import { rangePercent } from "../../lib/motion";

/** Controle deslizante com um balão que acompanha o valor. Sem resposta, o balão mostra "—". */
export default function RangeBubble({ id, min, max, value, onChange }: {
  id: string; min: number; max: number; value: number | null; onChange: (v: number) => void;
}) {
  const shown = value ?? Math.round((min + max) / 2);
  const pct = rangePercent(shown, min, max);
  return (
    <span className="range-bubble">
      <output className={`rb-tip${value === null ? " empty" : ""}`} htmlFor={id} aria-hidden="true" style={{ left: `calc(${pct}% + ${12 - pct * 0.24}px)` }}>{value ?? "—"}</output>
      <input id={id} type="range" min={min} max={max} step={1} value={shown} onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--pct" as string]: `${pct}%` }} aria-valuetext={value === null ? "não respondido" : String(value)} />
    </span>
  );
}
