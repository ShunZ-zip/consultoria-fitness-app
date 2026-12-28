"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tabIndexFor } from "../../lib/motion";

export interface TabItem<K extends string> { k: K; l: string; n?: number }
const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Abas com o marcador que desliza até a escolhida (como a barra principal). */
export default function SlidingTabs<K extends string>({ tabs, value, onChange, label }: {
  tabs: TabItem<K>[]; value: K; onChange: (k: K) => void; label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const counts = tabs.map((t) => t.n).join(",");

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const place = () => {
      const on = el.querySelector<HTMLElement>('[aria-selected="true"]');
      if (on) setPill({ x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight });
    };
    place();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    ro?.observe(el);
    el.querySelectorAll('[role="tab"]').forEach((t) => ro?.observe(t));
    return () => ro?.disconnect();
  }, [value, counts]);

  return (
    <div role="tablist" aria-label={label} className={`pk-tabs sliding${pill ? " ready" : ""}`} ref={root}
      onKeyDown={(e) => {
        const next = tabIndexFor(e.key, tabs.findIndex((t) => t.k === value), tabs.length);
        if (next === null) return;
        e.preventDefault(); onChange(tabs[next].k);
        root.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
      }}>
      {pill && <span className="tabs-pill" aria-hidden="true" style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }} />}
      {tabs.map((t) => (
        <button key={t.k} type="button" role="tab" aria-selected={value === t.k} tabIndex={value === t.k ? 0 : -1}
          className={`pk-tab${value === t.k ? " on" : ""}`} onClick={() => onChange(t.k)}>
          {t.l}{t.n !== undefined && <> <span className="pk-n">{t.n}</span></>}
        </button>
      ))}
    </div>
  );
}
