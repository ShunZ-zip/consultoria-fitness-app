# FisIQ: contexto para continuar em outro chat

Responder sempre em pt-BR.

## Onde está o código
- Repositório: https://github.com/ShunZ-zip/consultoria-fitness-app (**público**: nada de dado pessoal em commit, issue ou arquivo).
- Branch de trabalho: `claude/distracted-cerf-26e1a9`, criado sobre `claude/transicoes-reel` (PR #20 aberto). Sem merge em `main`.
- `main` recebeu o conteúdo de um zip em 30/11/2026; o estado anterior está na tag `backup-antes-do-zip-2026-11-30`.
- Duas formas de rodar: `npm run dev` (Next) e `npm run build` (versão publicada, `scripts/build-sites.mjs` + `src/site.tsx`). Conferir as duas quando mexer em navegação.
- Testes: `npm test`, `npx tsc --noEmit`, `npm run validate` (com o servidor rodando). Dados de demonstração: `npm run seed` (os logins aparecem na saída).
- Mais contexto: `docs/project-structure.md`, `AGENTS.md`, `GLOSSARY.md`, issues do GitHub.

## Regras que não mudam
- Consultorias privadas por convite; sem vitrine, feed ou depoimentos; sem "antes e depois".
- Só as 4 cores da marca (#0E1B2B, #1A73E9, #E6EAED, #2AC38B).
- Dado de saúde só para o aluno dono e o personal (acesso indevido = 404).
- Sem pagamento real nem IA externa. Agenda profissional está pendente e fora do código.
- A prescrição publicada é imutável.

## Feito até aqui (resumo)
- Entregas 1 a 6, feedbacks, rotinas, frequência, perfil, convite com dados, logo FisIQ, transições do primeiro Reel.
- Checklist contra a "cara de IA" e interações 4 a 10 do segundo Reel (issue #21).
- PDF do que falta do checklist: `docs/o-que-falta-checklist.pdf`.
- Terceiro Reel (DgyZ7lQBGno, "termos de web design"), issue #23: favicon e Open Graph já existiam; adicionados **puxar para atualizar** nas telas de lista (`PullToRefresh.tsx`), **link que volta à tela pedida** depois do login (`lib/returnTo.ts`) e **diálogos em folha inferior** no celular (CSS `.pk-dialog`).

## Falta
- Issue #22: conferir 430 px, "reduzir movimento", teclado, arrastar que levanta, carrossel por toque, todos os botões e formulários, `npm run validate`; registrar o segundo Reel em `docs/`.
- Puxar para atualizar e folha inferior foram testados só no navegador com toques simulados: conferir em celular de verdade.
- Itens do checklist que dependem de publicação ou do dono: ver o PDF.
- Fila offline: se a conta mudar no mesmo navegador com envio pendente, o servidor recusa e o registro vira conflito descartável (issue #24).
- Decisões abertas: issues #8, #14, #15, #16, #17.

## Versão única local (27/12/2026)
Zip de 26/11, commits do José Henrique, pasta local e alterações do chat estão juntos neste branch. **Não enviado ao GitHub a pedido do usuário.** Ver `docs/reels-barra-e-movimento.md`.
