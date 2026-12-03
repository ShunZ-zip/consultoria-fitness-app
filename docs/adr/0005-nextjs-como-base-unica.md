# Next.js como base única, apenas web

A refatoração usa Next.js (App Router) com TypeScript para front e backend, entregue como web instalável (PWA), e abandona a hospedagem no GPT Sites junto com o worker, o script de build e o roteador próprio feitos para ela. Boa parte do código atual já tem o formato do Next.js, e um projeto único é o que uma equipe de uma ou duas pessoas com ajuda de IA consegue manter.

## Considered Options

Manter o Vite no front com uma API separada; criar um app nativo para as lojas já na primeira versão.

## Consequences

Não há usuários nem dados reais, então o banco novo começa do zero, sem plano de migração. O app é reconstruído no mesmo repositório, trazendo do código atual as regras de negócio e os testes que continuarem válidos.
