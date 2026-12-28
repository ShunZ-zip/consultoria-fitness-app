import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HoldButton from "../src/components/motion/HoldButton";
import LiquidHeart from "../src/components/motion/LiquidHeart";
import ProgressButton from "../src/components/motion/ProgressButton";
import RangeBubble from "../src/components/motion/RangeBubble";
import SlidingTabs from "../src/components/motion/SlidingTabs";
import { magneticOffset, rangePercent, tabIndexFor } from "../src/lib/motion";

describe("contas das transições", () => {
  it("botão ímã segue uma fração e respeita o limite", () => {
    expect(magneticOffset(10, -8)).toEqual({ x: 2.5, y: -2 });
    expect(magneticOffset(500, -500)).toEqual({ x: 8, y: -8 });
    expect(magneticOffset(0, 0)).toEqual({ x: 0, y: 0 });
  });
  it("posição do balão fica dentro de 0 a 100", () => {
    expect(rangePercent(5, 0, 10)).toBe(50);
    expect(rangePercent(-3, 0, 10)).toBe(0);
    expect(rangePercent(30, 0, 10)).toBe(100);
    expect(rangePercent(1, 1, 1)).toBe(0);
  });
  it("setas percorrem abas e menu com volta nas pontas", () => {
    expect(tabIndexFor("ArrowRight", 2, 3)).toBe(0);
    expect(tabIndexFor("ArrowLeft", 0, 3)).toBe(2);
    expect(tabIndexFor("End", 0, 3)).toBe(2);
    expect(tabIndexFor("a", 0, 3)).toBeNull();
    expect(tabIndexFor("ArrowRight", 0, 0)).toBeNull();
  });
});

describe("marcação acessível", () => {
  it("abas: só a escolhida é selecionada e alcançável por Tab", () => {
    const html = renderToStaticMarkup(createElement(SlidingTabs<"a" | "b">, { label: "Estado", value: "b", onChange: () => {}, tabs: [{ k: "a", l: "Um", n: 1 }, { k: "b", l: "Dois" }] }));
    expect(html).toContain('role="tablist" aria-label="Estado"');
    expect(html).toMatch(/aria-selected="false" tabindex="-1"/);
    expect(html).toMatch(/aria-selected="true" tabindex="0" class="pk-tab on">Dois/);
  });
  it("segurar para confirmar avisa o leitor de tela", () => {
    const html = renderToStaticMarkup(createElement(HoldButton, { onConfirm: () => {}, question: "Excluir?", children: "Excluir" }));
    expect(html).toContain("(segure para confirmar)");
    expect(html).toContain('type="button"');
  });
  it("botão de progresso começa parado, sem ser de envio de formulário", () => {
    const html = renderToStaticMarkup(createElement(ProgressButton, { onRun: async () => {}, children: "Enviar" }));
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-busy="false"');
    expect(html).not.toContain("Pronto");
  });
  it("balão mostra traço sem resposta e o valor quando há", () => {
    const base = { id: "x", min: 0, max: 10, onChange: () => {} };
    expect(renderToStaticMarkup(createElement(RangeBubble, { ...base, value: null }))).toContain('aria-valuetext="não respondido"');
    expect(renderToStaticMarkup(createElement(RangeBubble, { ...base, value: 7 }))).toMatch(/>7<\/output>/);
  });
  it("coração marcado ganha a classe de cheio e é só decorativo", () => {
    expect(renderToStaticMarkup(createElement(LiquidHeart, { filled: true }))).toContain('class="lheart on"');
    expect(renderToStaticMarkup(createElement(LiquidHeart, { filled: false }))).toContain('aria-hidden="true"');
  });
});
