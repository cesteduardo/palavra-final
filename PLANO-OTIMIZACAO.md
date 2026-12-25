# Plano de otimização: estilo, visual e alto desempenho

Escrito em 25/12/2026. O objetivo é vender o jogo, então acabamento, clareza e desempenho contam como parte do produto. Quando duas metas brigam, vale esta ordem: estética, depois desempenho, depois tamanho.

## Onde estamos (medido nesta máquina, Chromium sem placa de vídeo)

| O quê | Hoje | Como foi medido |
|---|---|---|
| Arquivo | 818 KB, 394 KB com gzip; os sons gravados são 207 KB disso | `node source/build.mjs` |
| Página pronta | 110 a 128 ms; 404 ms com o processador 4× mais lento | `testes/carga.cjs 1` e `4` |
| Tarefa longa na abertura | uma só, de 210 a 250 ms, com o processador 4× mais lento | `testes/carga.cjs 4` |
| Abrir Personagem | 62 a 93 ms com o processador 4× mais lento | `testes/carga.cjs 4` |
| Quadro da arena | 0,6 ms; 2,1 ms com o processador 4× mais lento | `testes/desempenho.cjs` |
| Tela de título, 4× mais lento | 0 a 1 quadro perdido em 360 | `testes/desempenho.cjs titulo` |
| Testes do jogo | 3 casos falham há tempo: campanha em 1280×600, corações iguais às vidas, menu pelo teclado (oscila) | `testes/jogo.test.cjs` |

Interface, pela revisão automática de cortes (todas as telas, cinco tamanhos) e pelas fotos:
- No computador, nenhum texto cortado. O que pesa é o encaixe: Personagem e Estatísticas usam só a metade de cima da janela, com miniaturas pequenas e um vazio grande embaixo.
- No celular: abas do Personagem espremidas ("Corp", "Tronc", "Golp"), nomes com reticências na partida, "Campeonato" e as abas das Regras vazando, "Aproveitamento" vazando nas Estatísticas, e a coluna dos personagens estreita demais na partida.
- Estilo misto: a tela inicial está no azul do Windows XP; as outras janelas seguem no cinza do Windows 98.

## Fase 1: acabamento que se vê

1. **Um estilo só.** Levar o azul do XP (barra de título azul, moldura azul, corpo bege, botão verde no que inicia) para todas as janelas: preparar, pausa, regras, resultado, Personagem, Estatísticas e as barras da partida. Um conjunto único de cores e relevos no topo do CSS; o cinza sai.
2. **Encaixe sem vazios.** No Personagem, miniaturas maiores sempre que a coluna tiver espaço, e o personagem da esquerda centrado no pedestal. Estatísticas ocupando a janela, com os números maiores. Nenhuma janela com meia tela vazia.
3. **Celular de verdade** (obrigatório: o jogo vai para a Play Store, ver `PLANO-LOJAS.md`). Abas só com ícone quando não couber o nome, nomes que diminuem a letra antes de cortar, opções que quebram linha, uma coluna de personagens que não fique estreita, alvos de toque grandes, áreas seguras do entalhe e o botão voltar do Android.
4. **Revisão heurística tela a tela** (as dez de Nielsen): status sempre visível, sair e desfazer em todo lugar, prevenção de erro, consistência entre telas, ajuda onde há dúvida. Cada achado vira um item com foto de antes e depois.
5. **Testes verdes.** Consertar os três casos que falham, para que um teste vermelho volte a significar algo.

Pronto quando: a revisão automática de cortes não acha nada nos cinco tamanhos, o teste de vãos passa, e as fotos de todas as telas mostram o mesmo estilo.

**Andamento (25/12):**
- Feito: um estilo só (corpo bege e barras de título do XP em todas as janelas, cada barra mantendo a sua cor de significado; os cinzas frios que sobravam viraram bege).
- Feito: testes verdes. As três falhas antigas mediam a tela no meio de animações de entrada; agora esperam a tela assentar. 22 de 22 passam em três rodadas seguidas.
- Feito no celular: abas do Personagem com ícone e nome inteiros, partes que quebram linha, retratos guardados sem corte.
- Decidido em 25/12: no celular o jogo é jogado em pé. Feito: a partida com os personagens lado a lado numa faixa em cima (golpes, arremessos, voo de quem apanha e choque refeitos na horizontal), com os nomes inteiros. Feito também: Preparar (adversário em 2 × 2), Regras (abas que rolam de lado), Estatísticas (duas colunas), bandeja e retratos guardados. A revisão automática de cortes não acha nada em 390 × 844 e o teste de vãos passa nesse tamanho.
- Feito: Estatísticas sem meia janela vazia (letra maior em tela média; com partidas jogadas, os cartões descem até o pé da janela; antes da primeira partida, ficam compactos). No Personagem, o vazio só aparece em grupos com poucas peças, e aumentar as miniaturas obrigaria a rolar mais nos grupos grandes: ficou como está.
- Revisão heurística (as dez de Nielsen), tela a tela:
  1. Status visível: relógio, "Sua vez", o campo de quem joga aceso e a barra do nome dourada. Ok.
  2. Linguagem do jogador: textos curtos e diretos. Ok.
  3. Controle e saída: pausa com Esc, Desfazer no Personagem, Recomeçar campeonato pergunta antes. Ok.
  4. Consistência: o jogo escolhido na tela inicial ficava verde enquanto o resto do jogo usa dourado para o que está escolhido. **Corrigido**: dourado em tudo. As janelas agora têm um estilo só.
  5. Prevenção de erro: sair da partida avisa que ela não conta; Enter seguro não atravessa telas. Ok.
  6. Reconhecer em vez de lembrar: miniaturas de perto e experimentar ao passar no Personagem. **Feito nesta rodada.**
  7. Flexibilidade: tudo anda pelo teclado; no celular, toque. Ok.
  8. Visual enxuto: cortes e vazios resolvidos. **Feito nesta rodada.**
  9. Mensagens de erro: "Faltam letras", "Palavra não aceita". Ok.
  10. Ajuda: regras por jogo e primeira partida guiada. Ok.
  Pendentes que não são de tela: o caça-palavras depende da visão (leitor de tela não lê o tabuleiro) e o modo para daltônicos do Palpite (Fase 3).

## Fase 2: alto desempenho

1. **Abertura.** Quebrar a tarefa longa: montar primeiro só o que a tela inicial mostra e adiar o resto (lista de palavras aceitas, peças de personagem, miniaturas) para depois da primeira imagem. Meta: página pronta em menos de 250 ms com o processador 4× mais lento e nenhuma tarefa acima de 50 ms.
2. **Personagem.** Desenhar só as miniaturas que estão visíveis e guardar as já desenhadas. Meta: abrir em menos de 30 ms a 4×.
3. **Quadros.** Orçamento de 4 ms por quadro a 4×, zero quadros perdidos. Animação de interface só com transform e opacity; `contain` nas janelas que não mudam de tamanho; nada de will-change espalhado.
4. **Memória e bateria.** Medir a memória numa partida longa e num campeonato inteiro. Repouso a 30 quadros por segundo e parada com a aba oculta já existem; manter.
5. **Tamanho.** Testar os sons a 40 kbps e a fonte só com as letras usadas, sem perda que se perceba. Meta: menos de 700 KB.
6. **Orçamento vigiado.** `carga.cjs` e `desempenho.cjs` passam a falhar quando um número passa da meta, para nenhuma mudança piorar o jogo sem que se perceba.

## Fase 3: produto para vender

1. **Música** própria ou CC0, com volume separado dos efeitos.
2. **Opções**: volume de música e de efeitos, tela cheia, movimento reduzido, alto contraste.
3. **Acessibilidade**: modo para daltônicos no Palpite (o verde e o amarelo ganham também um símbolo) e tamanho de letra.
4. **Inglês.** Decidido: o jogo sai em português e inglês. O caminho está em `PLANO-TRADUCAO.md`; a preparação do código (Fase A de lá) pode começar junto com a Fase 1 daqui.
5. **Onde vender.** Decidido: Steam e Play Store. Caminho, exigências de cada loja e ordem em `PLANO-LOJAS.md`.
6. **Online.** Hoje o duelo online só funciona dentro do claude.ai. Com as duas lojas, um servidor próprio de salas serve as duas e permite partida entre computador e celular (`PLANO-LOJAS.md`).
7. **Conquistas.** Níveis, títulos e estatísticas já existem; mapear para conquistas da loja.
8. **Página da loja**: capturas, vídeo curto e descrição.

## Ordem

Fase 1, depois Fase 2, depois Fase 3. A Fase 2 pode começar pela abertura enquanto a Fase 1 ainda revisa telas, porque mexem em partes diferentes do código. Cada item sai testado e publicado, com as medidas de antes e depois neste arquivo e no `DESEMPENHO.md`.
