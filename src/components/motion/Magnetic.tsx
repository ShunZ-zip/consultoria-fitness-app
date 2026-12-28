"use client";
import { useRef, type ReactNode } from "react";
import { magneticOffset } from "../../lib/motion";

/** Botão ímã: o conteúdo é puxado de leve na direção do ponteiro. Só com mouse e sem "reduzir movimento". */
export default function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (x: number, y: number) => ref.current?.style.setProperty("translate", `${x}px ${y}px`);
  return (
    <span className="magnetic"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        const o = magneticOffset(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        move(o.x, o.y);
      }}
      onPointerLeave={() => move(0, 0)}>
      <span ref={ref} className="magnetic-in">{children}</span>
    </span>
  );
}
