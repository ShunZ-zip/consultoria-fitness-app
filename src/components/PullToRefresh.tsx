"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/** Telas de lista, onde atualizar não apaga nada que a pessoa esteja digitando. */
const PATHS = new Set(["/aluno", "/aluno/evolucao", "/aluno/avaliacoes", "/aluno/pagamentos", "/personal", "/personal/feedbacks", "/personal/chat", "/personal/organizacao", "/personal/financeiro"]);
const TRIGGER = 70;

/** Puxar para atualizar (toque): com a página no topo, arrastar para baixo recarrega os dados da tela. */
export default function PullToRefresh({ path, onRefresh }: { path: string; onRefresh: () => void }) {
  const [pull, setPull] = useState(0);
  const [done, setDone] = useState(false);
  const refresh = useRef(onRefresh);
  refresh.current = onRefresh;
  const enabled = PATHS.has(path);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    const before = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = "contain"; // evita o recarregamento da página inteira pelo navegador
    let start: { x: number; y: number } | null = null;
    let dist = 0;
    const down = (e: TouchEvent) => {
      const t = e.target as HTMLElement;
      start = e.touches.length === 1 && window.scrollY <= 0 && !t.closest("[role=dialog], input, textarea, select")
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      dist = 0;
    };
    const move = (e: TouchEvent) => {
      if (!start) return;
      const dy = e.touches[0].clientY - start.y;
      if (window.scrollY > 0 || Math.abs(e.touches[0].clientX - start.x) > Math.max(dy, 12)) { start = null; dist = 0; return setPull(0); }
      dist = Math.max(0, dy * 0.5);
      setPull(Math.min(dist, TRIGGER + 20));
    };
    const up = () => {
      if (start && dist >= TRIGGER) { refresh.current(); setDone(true); setTimeout(() => setDone(false), 1200); }
      start = null; dist = 0; setPull(0);
    };
    const cancel = () => { start = null; dist = 0; setPull(0); };
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up);
    window.addEventListener("touchcancel", cancel);
    return () => {
      root.style.overscrollBehaviorY = before;
      window.removeEventListener("touchstart", down); window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up); window.removeEventListener("touchcancel", cancel);
    };
  }, [enabled]);

  const ready = pull >= TRIGGER;
  return (
    <>
      <span className="sr-only" role="status">{done ? "Atualizado" : ""}</span>
      {enabled && pull > 8 && (
        <div className={`ptr${ready ? " ready" : ""}`} aria-hidden="true" style={{ transform: `translate(-50%, ${pull}px)` }}>
          <Icon name="refresh" /> {ready ? "Solte para atualizar" : "Puxe para atualizar"}
        </div>
      )}
    </>
  );
}
