"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { swipeFires } from "../../lib/motion";

/** "Arrastar para o lado": puxar o cartão para a esquerda revela e executa a ação. É um atalho; o botão continua no cartão. */
export default function SwipeRow({ children, label, onSwipe, disabled }: { children: ReactNode; label: string; onSwipe: () => void; disabled?: boolean }) {
  const [dx, setDx] = useState(0);
  const start = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const width = useRef(0);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (disabled || e.button !== 0 || (e.target as HTMLElement).closest("a, button, input, select, textarea")) return;
    start.current = { x: e.clientX, y: e.clientY, on: false };
    width.current = e.currentTarget.offsetWidth;
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const s = start.current;
    if (!s) return;
    const x = e.clientX - s.x, y = e.clientY - s.y;
    if (!s.on) {
      if (Math.abs(x) < 8 && Math.abs(y) < 8) return;
      if (Math.abs(y) >= Math.abs(x) || x > 0) { start.current = null; return; }   // é rolagem, não arraste
      s.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDx(Math.min(0, x));
  }
  function end(fire: boolean) {
    const go = fire && start.current?.on && swipeFires(dx, width.current);
    start.current = null; setDx(0);
    if (go) onSwipe();
  }

  return (
    <div className={`swipe${dx ? " swiping" : ""}${swipeFires(dx, width.current) ? " armed" : ""}`}>
      <span className="swipe-under" aria-hidden="true">{label}</span>
      <div className="swipe-front" style={{ transform: dx ? `translateX(${dx}px)` : undefined }}
        onPointerDown={down} onPointerMove={move} onPointerUp={() => end(true)} onPointerCancel={() => end(false)}>
        {children}
      </div>
    </div>
  );
}
