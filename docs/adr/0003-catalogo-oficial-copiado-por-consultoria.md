# O catálogo oficial de exercícios é copiado para cada consultoria

O catálogo oficial é mantido no `public` e copiado para o schema de cada Consultoria, guardando a referência ao item de origem. Assim o Treino aponta para uma única tabela de exercícios, com integridade garantida pelo banco, e o Personal pode ter exercícios próprios ao lado dos oficiais.

## Considered Options

Referenciar o catálogo do `public` diretamente, o que exigiria dois caminhos de referência em cada tabela que usa exercícios.

## Consequences

Mudanças no catálogo oficial precisam ser sincronizadas com todos os schemas, inclusive na criação de uma nova Consultoria.
