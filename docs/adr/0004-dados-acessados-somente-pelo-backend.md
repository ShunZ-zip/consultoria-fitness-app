# Dados de negócio acessados somente pelo backend

Usamos o Supabase para autenticação, armazenamento de arquivos e PostgreSQL, mas o navegador não consulta os dados de negócio pela API automática: tudo passa pelo backend, que valida a sessão, confere o vínculo no `public` e define o schema dentro de cada transação. Schemas criados dinamicamente teriam de ser expostos um a um na configuração dessa API.

## Considered Options

Acesso direto do navegador com `supabase-js` e políticas de segurança por linha.

## Consequences

A autorização é responsabilidade do backend, e cada endpoint precisa fazê-la; o ganho pronto da API automática e das assinaturas em tempo real sobre essas tabelas não é aproveitado.
