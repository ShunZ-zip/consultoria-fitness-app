"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HOLD_MS } from "../../lib/motion";

/** "Segurar para confirmar": a faixa enche enquanto o botão está pressionado (mouse, toque, Espaço ou Enter).
 *  Soltar antes cancela. Leitor de tela (clique sem pressionar) cai na confirmação comum do navegador. */
export default function HoldButton({ onConfirm, children, question, label, className = "btn ghost small", duration = HOLD_MS }: {
  onConfirm: () => void; children: ReactNode; question: string; label?: string; className?: string; duration?: number;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);
  const pressed = useRef(false);   // houve pressão de verdade antes do clique

  function stop() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null; setHolding(false);
  }
  function start() {
    if (timer.current !== null) return;
    pressed.current = true; setHolding(true);
    timer.current = window.setTimeout(() => { stop(); onConfirm(); }, duration);
  }
  useEffect(() => stop, []);
  const isKey = (k: string) => k === " " || k === "Enter";

  return (
    <button type="button" className={`${className} hold-btn${holding ? " holding" : ""}`} aria-label={label}
      title="Segure para confirmar" style={{ ["--hold-ms" as string]: `${duration}ms` }}
      onPointerDown={(e) => { if (e.button === 0) start(); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
      onKeyDown={(e) => { if (!isKey(e.key)) return; e.preventDefault(); if (!e.repeat) start(); }}
      onKeyUp={(e) => { if (!isKey(e.key)) return; e.preventDefault(); stop(); }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        const real = pressed.current; pressed.current = false;
        if (!real && e.detail === 0 && window.confirm(question)) onConfirm();
      }}>
      <span className="hold-fill" aria-hidden="true" />
      <span className="hold-text">{children}</span>
      <span className="sr-only"> (segure para confirmar)</span>
    </button>
  );
}
