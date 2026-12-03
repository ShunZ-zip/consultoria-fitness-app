# FisIQ: stack e plano da refatoração

Stack fechada; a estrutura de pastas está em `docs/project-structure.md`. Os motivos estão em `docs/adr/`.

## Stack

| Tema | Decisão |
|---|---|
| Aplicação | Next.js (App Router) com TypeScript, web instalável (PWA) |
| Banco, autenticação e arquivos | Supabase |
| Acesso ao banco | Prisma; migrações SQL aplicadas por script a todos os schemas |
| Interface | Tailwind com shadcn/ui, mantendo a identidade visual |
| E-mail | Resend (códigos de login, convites e avisos) |
| Pagamentos | Asaas |
| Hospedagem | Cloudflare Workers com OpenNext, plano gratuito, a validar no teste técnico |
| Ambientes | Um projeto Supabase de desenvolvimento e um de produção |
| Testes | Vitest com PGlite |
| Chat | Consulta periódica: conversa a cada 15 s (só mensagens novas), contador a cada 60 s, pausada com a aba escondida |
| Tarefas agendadas | Limpeza de logs no Supabase (pg_cron); tarefas com regras do app nos Cron Triggers da Cloudflare |
| Mensalidade do aluno | Assinaturas do Asaas, a confirmar com o split no ambiente de testes |
| Webhooks do Asaas | Evento gravado e processado na hora; falhas repetidas por rotina agendada, sem processar duas vezes |
| Monitoramento de erros | Sentry, sem dados pessoais, mensagens ou respostas de avaliação |
| Custos | Somente planos gratuitos até haver assinaturas pagantes que cubram os gastos |
| Backup | Cópia diária automática do banco, sem custo, criptografada e fora do Supabase |
| Estratégia | Reconstrução no mesmo repositório; banco novo, sem migração de dados |

## Ordem de entrega

1. Teste técnico: Next.js mínimo com Prisma, dois schemas e login publicado na Cloudflare.
2. Login, cadastro, consultoria e convites (logs gravados desde aqui).
3. Biblioteca e treinos.
4. Avaliações, check-ins e chat.
5. Financeiro com Asaas.
6. Admin geral e tela de logs.

A conta no Asaas deve ser iniciada cedo, por causa da avaliação regulatória para subcontas.
