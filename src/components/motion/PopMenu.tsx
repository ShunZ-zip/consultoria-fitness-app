"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { tabIndexFor } from "../../lib/motion";
import Icon from "../Icon";

export interface PopItem { label: string; icon?: ReactNode; onSelect: () => void }

/** Menu que nasce do botão que o abriu. Setas percorrem, Esc fecha e devolve o foco, tocar fora fecha. */
export default function PopMenu({ label, items, text = "Ações" }: { label: string; items: PopItem[]; text?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const options = () => [...(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];

  useEffect(() => {
    if (!open) return;
    options()[0]?.focus();
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);

  function close() { setOpen(false); trigger.current?.focus(); }

  return (
    <div className="popmenu" ref={root}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={trigger} type="button" className="btn ghost small" aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
        aria-label={label} onClick={() => setOpen(!open)}>
        <Icon name="more" />{text}
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} className="popmenu-list"
          onKeyDown={(e) => {
            if (e.key === "Escape") { e.stopPropagation(); close(); return; }
            const all = options();
            const next = tabIndexFor(e.key, all.indexOf(document.activeElement as HTMLButtonElement), all.length);
            if (next !== null) { e.preventDefault(); all[next]?.focus(); }
          }}>
          {items.map((it, i) => (
            <button key={it.label} type="button" role="menuitem" tabIndex={-1} className="popmenu-item" style={{ ["--i" as string]: i }}
              onClick={() => { close(); it.onSelect(); }}>
              {it.icon}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
