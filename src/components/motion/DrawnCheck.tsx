/** "Certinho que se desenha": o círculo e o visto são traçados quando o treino é concluído. */
export default function DrawnCheck() {
  return (
    <svg className="drawn-check" viewBox="0 0 52 52" aria-hidden="true" focusable="false">
      <circle cx="26" cy="26" r="23" pathLength={1} />
      <path d="M15 27l8 8 15-17" pathLength={1} />
    </svg>
  );
}
