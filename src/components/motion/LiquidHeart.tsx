import { useId } from "react";

const HEART = "M12 21s-8.500-5.300-8.500-11.600A4.700 4.700 0 0 1 12 6.200a4.700 4.700 0 0 1 8.500 3.200C20.500 15.700 12 21 12 21z";

/** Coração que enche como líquido (com onda) quando marcado. Só desenho: o botão que o contém leva o nome e o estado. */
export default function LiquidHeart({ filled }: { filled: boolean }) {
  const clip = useId();
  return (
    <svg className={`lheart${filled ? " on" : ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <clipPath id={clip}><path d={HEART} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <g className="lh-level">
          <path className="lh-wave" d="M-24 4q3-2.500 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0v22h-48z" />
        </g>
      </g>
      <path className="lh-line" d={HEART} />
    </svg>
  );
}
