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

/** Arrastar para o lado: a ação só dispara se o deslocamento passar de um terço da largura (no máximo 120 px). */
export function swipeFires(dx: number, width: number): boolean {
  return dx < 0 && -dx >= Math.min(120, width / 3);
}

/** Carrossel com profundidade: posição de um slide em relação ao ativo, pelo caminho mais curto (-1, 0, 1…). */
export function depthOffset(index: number, active: number, total: number): number {
  if (total <= 0) return 0;
  const forward = ((index - active) % total + total) % total;
  return forward > total / 2 ? forward - total : forward;
}

/** Iniciais do nome: primeira letra do primeiro e do último nome. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
