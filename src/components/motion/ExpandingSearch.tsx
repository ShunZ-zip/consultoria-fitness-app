"use client";
import { useRef, useState } from "react";
import Icon from "../Icon";

/** Busca que começa como um botão redondo e abre suave. Fica aberta enquanto houver texto; Esc limpa e depois fecha. */
export default function ExpandingSearch({ value, onChange, label, placeholder = label }: {
  value: string; onChange: (v: string) => void; label: string; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const expanded = open || value !== "";
  return (
    <div className={`xsearch${expanded ? " open" : ""}`} role="search">
      <button ref={button} type="button" className="xsearch-btn" aria-label={label} aria-expanded={expanded}
        onClick={() => { setOpen(true); input.current?.focus(); }}>
        <Icon name="search" />
      </button>
      <input ref={input} type="search" className="xsearch-input" aria-label={label} placeholder={placeholder} value={value}
        tabIndex={expanded ? 0 : -1} onChange={(e) => onChange(e.target.value)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          if (value) onChange(""); else { setOpen(false); button.current?.focus(); }
        }} />
    </div>
  );
}
