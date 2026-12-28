"use client";
import { useRef, useState, type ReactNode } from "react";
import { depthOffset } from "../../lib/motion";

/** "Carrossel com profundidade": o slide ativo fica na frente, os vizinhos recuam. Sem avanço automático. */
export default function DepthCarousel({ slides, label }: { slides: { key: string; content: ReactNode }[]; label: string }) {
  const [active, setActive] = useState(0);
  const startX = useRef<number | null>(null);
  const total = slides.length;
  const go = (n: number) => setActive(((n % total) + total) % total);

  return (
    <div className="depth" role="group" aria-roledescription="carrossel" aria-label={label}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(active + 1); if (e.key === "ArrowLeft") go(active - 1); }}>
      <div className="depth-stage"
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => { const x = startX.current; startX.current = null; if (x !== null && Math.abs(e.clientX - x) > 40) go(active + (e.clientX < x ? 1 : -1)); }}>
        {slides.map((s, i) => {
          const off = depthOffset(i, active, total);
          return (
            <div key={s.key} className={`depth-slide${off === 0 ? " on" : ""}`} style={{ ["--off" as string]: off, zIndex: total - Math.abs(off) }}
              onClick={() => { if (off !== 0) go(i); }}>
              {s.content}
            </div>
          );
        })}
      </div>
      <div className="depth-nav">
        <button type="button" className="btn ghost small" onClick={() => go(active - 1)} aria-label="Passo anterior">←</button>
        <span className="muted" aria-live="polite">{active + 1} de {total}</span>
        <button type="button" className="btn ghost small" onClick={() => go(active + 1)} aria-label="Próximo passo">→</button>
      </div>
    </div>
  );
}
