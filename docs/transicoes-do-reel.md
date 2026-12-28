# Transições do Reel no FisIQ

Referência: Reel de @jorgedaweb, "10 transições sacanas que a IA não faz se você não pedir" (https://www.instagram.com/p/DhBkty8hMb9/, 16/12/2026). O post foi usado só como lista de funcionalidades; o código é todo próprio, sem dependências novas.

Branch: `claude/transicoes-reel`, a partir de `origin/main`. Issues: [18](https://github.com/ShunZ-zip/consultoria-fitness-app/issues/18) (registro) e [19](https://github.com/ShunZ-zip/consultoria-fitness-app/issues/19) (pendências).

## O que cada item virou

| # | Item do Reel | Antes | Agora | Onde aparece |
|---|---|---|---|---|
| 1 | Botão de ligar que estica | chave era uma caixa de seleção comum | falta → feito | permissões do aluno (perfil do aluno) |
| 2 | Segurar pra confirmar | janela de confirmação do navegador | falta → feito | excluir tarefa (Organização) e excluir versão de treino |
| 3 | Botão ímã | não havia | falta → feito | "Entrar na minha área" (tela inicial) e "Iniciar treino" (aluno) |
| 4 | Navbar que vai deslizando | já havia na barra principal, mas o marcador ficava desalinhado quando selos e fontes carregavam depois | melhorado | barra principal; o mesmo marcador nas abas de Feedbacks, Rotinas e seletor de exercícios |
| 5 | Carregamento de conteúdo | esqueleto de linhas com brilho | melhorado | cartão-fantasma em todas as telas com `Skeleton`; Rotinas deixou de mostrar "Carregando…" |
| 6 | Botão que vira barra de progresso | não havia | falta → feito | enviar check-in, gerar cobranças do mês, analisar registros |
| 7 | Menu que nasce de um botão | "Ações da rotina" abria uma área recolhível | falta → feito | ações de cada rotina |
| 8 | Busca que abre suave | campo sempre aberto | melhorado | Feedbacks e Biblioteca |
| 9 | Progresso que acompanha | controle deslizante padrão do navegador | melhorado | escalas de check-in e avaliações (balão com o valor) |
| 10 | Coração de líquido | estrela ☆/★ | melhorado | favoritar no seletor de exercícios |

Nada foi ignorado: nenhum dos 10 já existia sem espaço para melhorar.

## Código

- `src/components/motion/`: `HoldButton`, `ProgressButton`, `PopMenu`, `ExpandingSearch`, `SlidingTabs`, `RangeBubble`, `LiquidHeart`, `Magnetic`. São componentes soltos, para poderem ser levados à refatoração (Tailwind/shadcn).
- `src/app/motion.css`: os estilos, só com as 4 cores da marca. Importado em `layout.tsx` e em `site.tsx` (build estático).
- `src/lib/motion.ts`: contas puras. Testes em `tests/motion.test.ts`.

## Acessibilidade

- Segurar para confirmar funciona com mouse, toque, Espaço e Enter; um clique de leitor de tela cai na confirmação comum.
- Menu e abas: setas, Home, End; Esc fecha o menu e devolve o foco.
- "Reduzir movimento" desliga as transições novas.

## Verificação (27/12/2026)

- `npx tsc --noEmit`: sem erros.
- `npm test`: 348 testes em 30 arquivos, todos passando (8 novos).
- `npm run build`: ok.
- `npm run validate`: 116 verificações ok e **1 falha**: "padrão do protótipo: 5 de 9 habilitadas". A tela mostra 10 permissões; a branch não altera permissões, então o script parece desatualizado em relação ao `main` (não foi corrigido aqui).
- Navegador (servidor de desenvolvimento, dados do seed): menu de rotina, chaves, busca, abas, coração, segurar para excluir tarefa (soltar antes não exclui), balão do check-in, barra de progresso no check-in e nas cobranças, ímã na tela inicial. Em 375 px: check-in, treino do aluno, perfil do aluno e tela inicial, sem rolagem horizontal. No console, só os 401 esperados de quem não está logado.

## Não verificado

- Toque e "segurar" em celular real; leitor de tela real.
- "Reduzir movimento" (só o CSS foi escrito, não emulado).
- Tema escuro nas peças novas.
- Excluir versão de treino segurando, e "Analisar registros" com a barra de progresso, na tela.
- Biblioteca, Feedbacks, Organização, Financeiro e seletor de exercícios em 375 px.

## Para decidir depois

- O `main` usa vermelho no ícone de exclusão, fora das 4 cores da marca.
- A refatoração planejada (`docs/stack-refatoracao.md`) reconstrói a interface; estas transições precisam ser levadas junto.
