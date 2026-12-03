# FisIQ: estrutura do projeto

Um monólito modular em um único app Next.js (ADR 0008). Código, banco, nomes de pastas e endereços em inglês; textos das telas em português.

## Pastas

```
src/
  app/                          telas e endereços (Next.js)
    (public)/                   login, primeiro acesso, convite
    trainer/                    telas do personal
    student/                    telas do aluno
    admin/                      telas do admin geral
    api/                        endpoints: validam a entrada e chamam um módulo
      webhooks/asaas/
      jobs/                     chamados pelos agendamentos

  modules/                      regras de negócio
    access/                     cadastro, perfil, permissões
    consultancies/              consultoria, matrícula, convite, modalidades
    library/                    exercícios, mídias, presets, modelos
    workouts/                   rotinas, treinos, versões, sessões, evolução
    follow-up/                  avaliações, check-ins, feedbacks, sugestões
    chat/
    billing/                    contratos, cobranças, assinaturas, despesas
    tasks/                      quadro de tarefas
    admin/                      planos, flags, consulta de logs

  infra/                        parte técnica, sem regra de negócio
    db/                         conexão e clientes Prisma
    tenant/                     descobre a consultoria e escolhe o schema
    auth/                       sessão do Supabase
    storage/                    fotos e vídeos
    email/                      Resend
    asaas/                      API e validação do webhook
    audit/                      gravação dos logs
    monitoring/                 Sentry

  components/ui/                componentes visuais genéricos (shadcn/ui)

prisma/
  public/                       modelo e migrações do public
  tenant/                       modelo e migrações das consultorias
scripts/                        migrar schemas, criar consultoria, dados de teste
```

## Dentro de um módulo

```
modules/workouts/
  index.ts                      única porta de entrada
  actions/publish-workout.ts    caso de uso
  rules/volume.ts               cálculo puro, sem banco
  data/workouts.ts              consultas ao banco
  schemas.ts                    validação da entrada
  ui/WorkoutEditor.tsx
  tests/
```

## Fluxo dentro do app

```
app (tela ou endpoint) → actions → rules
                              └──→ data → banco
```

Interfaces substituíveis apenas para Asaas, e-mail e armazenamento; os testes usam versões falsas.

## Regras de dependência

Verificadas automaticamente.

| De | Pode usar | Não pode |
|---|---|---|
| `app` | `modules` (pelo `index.ts`), `infra`, `components` | Consultar o banco direto |
| `modules` | `infra` e o `index.ts` de outro módulo | Importar de `app` |
| `infra` | Apenas `infra` e bibliotecas | Conhecer regras de negócio |
| `components/ui` | Apenas componentes e bibliotecas | Buscar dados |

## Termos do glossário no código

| Glossário | Código |
|---|---|
| Personal | `trainer` |
| Aluno | `student` |
| Admin geral | `admin` |
| Consultoria | `consultancy` (`tenant` apenas na parte técnica) |
| Modalidade | `modality` |
| Matrícula | `student` no schema da consultoria e `tenant_membership` no `public` |
| Participação | `student_modality` |
| Convite | `invite` |
| Treino / Versão do treino | `workout` / `workout_version` |
| Rotina | `routine` |
| Sessão de treino | `workout_session` |
| Avaliação / Anamnese | `assessment` / `anamnesis` |
| Check-in | `checkin` |
| Contrato / Cobrança | `student_contract` / `student_charge` |
