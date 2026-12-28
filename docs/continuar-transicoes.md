# Continuar daqui: transições do Reel

Para um chat novo, basta este arquivo. O detalhe do que foi feito está em `docs/transicoes-do-reel.md`.

## Pedido do usuário

1. "https://www.instagram.com/p/DhBkty8hMb9/ coloque essas implementações no site e as que já tiver só ignore ou melhore."
2. "Ao acabar, jogue no git hub issues e faça um arquivo .md."
3. "Libere contexto criando um .md depois de jogar tudo no git hub issues."

Os três estão atendidos.

## Estado (27/12/2026)

- Branch `claude/transicoes-reel`, criada de `origin/main`, enviada ao GitHub. **Nada foi para o `main`.**
- PR **não** aberto: foi perguntado ao usuário e ainda não há resposta.
- Issues: [18](https://github.com/ShunZ-zip/consultoria-fitness-app/issues/18) (registro) e [19](https://github.com/ShunZ-zip/consultoria-fitness-app/issues/19) (pendências, a lista que vale).
- Passou: `npx tsc --noEmit`, `npm test` (348), `npm run build`.
- `npm run validate`: 116 de 117; o script espera 9 permissões e a tela mostra 10.

## Cuidados para quem continuar

- A pasta local `main` e o `origin/main` divergiram: o `origin/main` foi substituído por um zip e depois recebeu a documentação da refatoração. `HANDOFF.md` e `docs/CONVERSA-COMPLETA.md` só existem no `main` local (`git show refs/heads/main:HANDOFF.md`).
- A refatoração (`docs/stack-refatoracao.md`, `docs/adr/`) é de outra pessoa; se algo colidir com ela, perguntar ao usuário.
- O repositório é **público**: nada de dado pessoal em issues ou commits.
- O build do site usa `src/site.tsx`, não `layout.tsx`: CSS novo entra nos dois.
- Para rodar: `mkdir data`, `npm run seed`, `npx next dev -p 3111`, `npm run validate -- http://localhost:3111`.

## Regras do usuário

pt-BR; só as 4 cores da marca (`#0E1B2B`, `#E6EAED`, `#1A73E9`, `#2AC38B`); sem depoimentos nem antes e depois; dado de saúde só para o aluno dono e o personal (acesso indevido = 404); agenda profissional fora do código; sem pagamento real; sem IA externa.
