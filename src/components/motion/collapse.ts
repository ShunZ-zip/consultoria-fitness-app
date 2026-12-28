/** "Apagar que fecha": o item encolhe e o que vem depois sobe para ocupar o lugar.
 *  Devolve uma função que desfaz o efeito (para quando a exclusão falhar). */
export async function collapse(el: HTMLElement | null, gap = 0): Promise<() => void> {
  if (!el || !el.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => undefined;
  const cs = getComputedStyle(el);
  el.style.overflow = "hidden";
  const anim = el.animate(
    [
      { height: `${el.offsetHeight}px`, opacity: 1, marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom },
      { height: "0px", opacity: 0, marginTop: "0px", marginBottom: `${-gap}px`, paddingTop: "0px", paddingBottom: "0px", borderTopWidth: "0px", borderBottomWidth: "0px" },
    ],
    { duration: 300, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards" },
  );
  // o tempo limite evita travar a exclusão se a aba estiver em segundo plano
  await Promise.race([anim.finished.catch(() => undefined), new Promise((r) => setTimeout(r, 600))]);
  return () => { anim.cancel(); el.style.overflow = ""; };
}
