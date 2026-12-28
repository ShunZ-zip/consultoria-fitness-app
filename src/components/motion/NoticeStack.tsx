"use client";
import Link from "next/link";
import { useState } from "react";

export interface Notice { id: string; title: string; detail: string; href: string }

/** "Pilha de notificação": os avisos ficam empilhados; abrir a pilha mostra um embaixo do outro. */
export default function NoticeStack({ notices, label }: { notices: Notice[]; label: string }) {
  const [open, setOpen] = useState(false);
  if (!notices.length) return null;
  const many = notices.length > 1;
  return (
    <section className={`stack${many ? " many" : ""}${many && !open ? " closed" : ""}`} aria-label={label} data-testid="attention">
      {many && (
        <button type="button" className="btn ghost small stack-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Empilhar avisos" : `Ver os ${notices.length} avisos`}
        </button>
      )}
      {/* todos ficam montados: fechar anima a altura em vez de apagar os itens (CSS .stack) */}
      <ul>
        {notices.map((n, i) => (
          <li key={n.id} style={{ ["--i" as string]: i }}>
            <div><Link href={n.href}><strong>{n.title}</strong><span>{n.detail}</span></Link></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
