# Um schema por consultoria

Os dados operacionais de cada Consultoria ficam em um schema próprio de um único PostgreSQL, e o `public` guarda o diretório central (consultorias, vínculos de acesso, planos, flags e logs). A estratégia foi definida pelos sócios para separar os dados de cada tenant; o schema é resolvido no servidor a partir da sessão autenticada, e a autorização continua sendo uma verificação separada.

## Considered Options

Um schema compartilhado com coluna de consultoria em cada tabela, que é o modelo do app atual.

## Consequences

Toda migração precisa ser aplicada a todos os schemas, com a versão registrada por consultoria. Um Aluno em várias consultorias tem registros em vários schemas, e consultas que cruzam consultorias precisam percorrê-los.
