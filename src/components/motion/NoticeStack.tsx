"use client";
import Link from "next/link";
import { useState } from "react";

export interface Notice { id: string; title: string; detail: string; href: string }

/** "Pilha de notificação": os avisos ficam empilhados; abrir a pilha mostra um embaixo do outro. */
export default function NoticeStack({ notices, label }: { notices: Notice[]; label: string }) {
  const [open, setOpen] = useState(false);
  if (!notices.length) return null;
  const many = notices.length > 1;
  const shown = open || !many ? notices : notices.slice(0, 1);
  return (
    <section className={`stack${many && !open ? " closed" : ""}`} aria-label={label} data-testid="attention">
      {many && (
        <button type="button" className="btn ghost small stack-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Empilhar avisos" : `Ver os ${notices.length} avisos`}
        </button>
      )}
      <ul>
        {shown.map((n, i) => (
          <li key={n.id} style={{ ["--i" as string]: i }}>
            <Link href={n.href}><strong>{n.title}</strong><span>{n.detail}</span></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
