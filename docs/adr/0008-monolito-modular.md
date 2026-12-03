# Monólito modular

O app é um único Next.js, dividido em módulos por assunto, cada um com `actions`, `rules` e `data` e uma única porta de entrada, com as dependências verificadas automaticamente. Uma equipe de uma ou duas pessoas com ajuda de IA mantém uma publicação só, e quem mexe em um assunto precisa entender apenas o seu módulo. Interfaces substituíveis existem somente para Asaas, e-mail e armazenamento de arquivos. Todo o código, o banco, as pastas e os endereços são em inglês; os textos das telas, em português.

## Considered Options

MVC (espalha as regras de um assunto por tipo de arquivo), arquitetura hexagonal completa (muito código para o tamanho da equipe), microsserviços (custo sem retorno) e frontend e backend em projetos separados (considerado e descartado em favor de um só app).
