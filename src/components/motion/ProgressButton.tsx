"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Botão que vira barra de progresso enquanto a ação roda e termina em "Pronto ✓". `onRun` devolve false quando falha. */
export default function ProgressButton({ onRun, children, className = "btn", disabled, doneLabel = "Pronto ✓", busyLabel = "Enviando…" }: {
  onRun: () => Promise<boolean | void>; children: ReactNode; className?: string; disabled?: boolean; doneLabel?: string; busyLabel?: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const alive = useRef(true);
  const timer = useRef<number | null>(null);
  useEffect(() => { alive.current = true; return () => { alive.current = false; if (timer.current !== null) window.clearTimeout(timer.current); }; }, []);

  async function run() {
    if (state !== "idle") return;
    setState("busy");
    let ok: boolean | void = false;
    try { ok = await onRun(); }
    finally { if (alive.current && ok === false) setState("idle"); }
    if (!alive.current || ok === false) return;
    setState("done");
    timer.current = window.setTimeout(() => setState("idle"), 1600);
  }

  return (
    <button type="button" className={`${className} prog-btn ${state}`} disabled={disabled || state === "busy"} aria-busy={state === "busy"} onClick={run}>
      <span className="prog-fill" aria-hidden="true" />
      <span className="prog-label">{children}</span>
      <span className="prog-state" aria-live="polite">{state === "done" ? doneLabel : state === "busy" ? busyLabel : ""}</span>
    </button>
  );
}
