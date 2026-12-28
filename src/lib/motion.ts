// Contas puras das transições (sem DOM), para poderem ser testadas.

export const HOLD_MS = 1200;

/** Deslocamento do botão ímã: segue uma fração da distância do ponteiro ao centro, limitado a `max` px. */
export function magneticOffset(dx: number, dy: number, strength = 0.25, max = 8): { x: number; y: number } {
  const clamp = (n: number) => Math.max(-max, Math.min(max, n * strength)) || 0;
  return { x: clamp(dx), y: clamp(dy) };
}

/** Posição (0–100) do valor dentro da faixa, para o balão que acompanha o controle deslizante. */
export function rangePercent(value: number, min: number, max: number): number {
  if (!(max > min)) return 0;
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

/** Próxima aba com as setas do teclado (com volta nas pontas). Outras teclas: null. */
export function tabIndexFor(key: string, current: number, total: number): number | null {
  if (total <= 0) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}
