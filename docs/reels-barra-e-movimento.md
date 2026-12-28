# Dois Reels aplicados em 27/12/2026

Analisados por quadros e legenda (o áudio não foi ouvido).

## 10 barras de menu (instagram.com/p/Dg1AIk2sZKt)
Só no celular (até 640 px), em `Shell.tsx` e no fim de `globals.css`:
- **pílula flutuante** embaixo;
- **encolhe ao rolar** para baixo (só ícones; o nome continua para leitor de tela);
- **cresce e vira menu** em "Mais" (4 abas principais na barra).

## 19 princípios de UX e animação (instagram.com/p/Dg3DnFGOvo9)
- **Aplicados agora:** tempo (entrada das telas 550 → 260 ms, indicador 380 → 280 ms), frequência de uso (menos deslocamento ao trocar de aba), antecipação (botão recua no toque), origem do toque (diálogos no computador), stagger no menu "Mais", leis de Fitts e Hick (barra com 5 alvos).
- **Já existiam:** comprimir e esticar, efeito elástico (puxar para atualizar), limiar de Doherty, continuidade, ação secundária, pico e fim.
- **Ficaram de fora:** arcos, volume, exagero e Von Restorff (sem lugar claro sem destoar da marca).

## Falta conferir
Celular de verdade (teclado aberto, área segura) e a animação dos diálogos no computador.

## Termos de design (instagram.com/p/Dd7CvdpRkTJ)
- **Glassmorphism:** barra do celular e fundo dos diálogos. Some quando o sistema pede menos transparência.
- **Hover state:** cartões clicáveis e botões sobem de leve no mouse; foco do teclado muda a borda.
- **Hero section:** não copiada, a pedido do usuário. Cartões de depoimento também não (regra do produto).

## 10 detalhes de design (instagram.com/p/DgapbbLt8qD)
- **Aplicados:** traço do ícone no peso da fonte, fade no quadro que rola de lado, desfoque na troca de ícone, profundidade no tema escuro, altura em `dvh`.
- **Já valiam:** raio concêntrico (barra) e bordas com transparência.
- **Ficaram de fora:** paleta e gradiente em OKLCH (a marca tem 4 cores fixas) e multiply em foto de produto (não há foto com fundo branco).

## Corrigido depois
- Gráfico: os balões de recorde se sobrepunham; agora aparece um por vez (o recorde mais recente ou o ponto tocado).
- Pilha de avisos: fechar passou a animar como abrir.
