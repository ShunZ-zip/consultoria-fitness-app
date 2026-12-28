import { describe, expect, it } from "vitest";
import { loginUrl, safeReturnTo } from "../src/lib/returnTo";

describe("voltar para a tela pedida depois do login", () => {
  it("aceita telas das áreas logadas, com consulta", () => {
    for (const p of ["/aluno", "/aluno/treino/abc", "/personal/alunos/1?aba=rotinas", "/personal/treinos/novo?aluno=x&rotina=y"]) expect(safeReturnTo(p)).toBe(p);
  });
  it("recusa endereço externo, outras rotas e truques de caminho", () => {
    for (const p of [null, "", "https://mau.example", "//mau.example", "/login", "/api/me", "/alunos", "/aluno/../api", "/aluno/%2e%2e/x", "/aluno\\mau", "/aluno//mau", "/aluno " , "/aluno/" + "a".repeat(400)]) expect(safeReturnTo(p)).toBeNull();
  });
  it("monta o endereço do login", () => {
    expect(loginUrl("/aluno/pagamentos")).toBe("/login?voltar=%2Faluno%2Fpagamentos");
    expect(loginUrl("/")).toBe("/login");
  });
});
