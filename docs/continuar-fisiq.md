# FisIQ: contexto para continuar em outro chat

Responder sempre em pt-BR. Atualizado em 28/12/2026.

## Onde está o código
- Repositório: https://github.com/ShunZ-zip/consultoria-fitness-app (**público**: nada de dado pessoal em commit, issue ou arquivo). Compartilhado por três colaboradores.
- Branch `main` = `origin/main`. Trabalhar na pasta principal do projeto.
- Não commitar: `.claude/`, `*.zip`, `docs/brand/`, `next.config.mjs` (IP local), `*.pdf` soltos na raiz.
- Duas formas de rodar: `npm run dev` (porta 3000, `.claude/launch.json`) e `npm run build` (publicada, `scripts/build-sites.mjs` + `src/site.tsx`). CSS e rotas precisam valer nas duas.
- Testes: `npx tsc --noEmit`, `npm test` (33 arquivos, 365 testes), `npm run build`. `npm run validate` pode estar desatualizado.
- Logins locais de demonstração: ver `npm run seed`.
- Mais contexto: `docs/pedidos.md`, `docs/project-structure.md`, `AGENTS.md`, `GLOSSARY.md`, `docs/adr/`, issues.

## Regras que não mudam
- Consultorias privadas por convite; sem vitrine, feed ou depoimentos; sem "antes e depois".
- Só as 4 cores da marca (#0E1B2B, #1A73E9, #E6EAED, #2AC38B).
- Dado de saúde só para o aluno dono e o personal da consultoria (acesso indevido = 404).
- Sem pagamento real nem IA externa. Agenda profissional fora do código.
- Ficha executada é imutável (editar gera a ficha seguinte).
- No código do cliente, usar `uid()` (`src/lib/uid.ts`), nunca `crypto.randomUUID` (falha em http na rede local).

## Como funciona hoje
- "Editar treino" único; excluir treino (`programs.deleted_at`); menu por treino.
- Aluno conectado cai em `/aluno/consultorias` e depois em `/aluno` (pendências). Sessão de 90 dias.
- **Várias consultorias:** `memberships` é (usuário, consultoria); `sessions.consultancy_id` guarda a ativa. Toda consulta do aluno filtra pela ativa. Exceção: gravar treino usa a consultoria do próprio treino (`actorForVersion`), para a fila offline não se perder na troca. Personal continua com uma só consultoria.
- **Convite:** vale para conta nova, conta de aluno existente (e-mail e senha) ou já conectada.
- **Visão do aluno:** `WorkoutRunner` é a tela do aluno; com `preview` é o modo de teste do personal (sem fila, nada é enviado). Mudanças na tela do aluno valem para os dois.

## Pendências
- Nada testado em celular físico.
- O modo de teste não mostra o "Último treino" do aluno.
- O aluno ainda não sai de uma consultoria (não há cancelamento de matrícula).
- Ao subir a versão nova, reiniciar o `npm run dev` para a migração 19 rodar no banco local.
- Issues abertas: #8, #10, #11, #12, #14 a #19, #21, #22, #24.
