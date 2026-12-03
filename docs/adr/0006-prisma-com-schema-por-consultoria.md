# Prisma para o acesso ao banco, com migrações aplicadas por script próprio

As consultas usam Prisma, com um cliente para o `public` e outro para o schema da consultoria, escolhido no servidor a cada requisição. As migrações são arquivos SQL no repositório, aplicados por um script nosso a todos os schemas, porque o Prisma Migrate não percorre schemas de consultorias.

## Considered Options

Drizzle (recomendado inicialmente) e SQL puro, como no app atual. Os sócios preferiram o Prisma.

## Consequences

A escolha do schema não pode depender de `search_path` herdado de uma conexão compartilhada: consultas em SQL manual precisam nomear o schema. Relações entre o schema da consultoria e o `public` são garantidas no SQL, não pelo cliente Prisma. O comportamento do Prisma com schema dinâmico mudou entre versões, então a versão é fixada e o isolamento entre consultorias é coberto por teste.
