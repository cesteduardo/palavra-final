# Desempenho medido

Chromium em um contêiner sem placa de vídeo, janela de 1366×768, página vinda de um servidor local. "Lento" é o mesmo computador com o processador 4× mais lento.

## Quadros
`node testes/desempenho.cjs`: 500 quadros por jogo, com golpes e emojis sem parar. Na tela de título, seis segundos com raios, personagens, logotipo e efeitos um atrás do outro.

| Cena | Média por quadro | p99 | Quadros perdidos |
|---|---|---|---|
| Título | 0,68 ms | 1,7 ms | 0 de 360 |
| Título, lento | 2,64 ms | 6,7 ms | 1 de 360 |
| Palpite, 8 letras | 0,68 ms | 1,6 ms | 0 de 500 |
| Palpite, lento | 2,84 ms | 12,4 ms | 1 de 500 |
| Caça-palavras | 0,70 ms | 2,1 ms | 0 de 500 |
| Caça-palavras, lento | 2,69 ms | 8,6 ms | 0 de 500 |
| Cruzadas | 0,66 ms | 1,7 ms | 0 de 500 |
| Cruzadas, lento | 2,33 ms | 6,8 ms | 0 de 500 |

O limite para 60 quadros por segundo é 16,7 ms. Os tempos são do JavaScript do laço da arena; não incluem a composição da imagem pelo navegador. Quadro perdido é um intervalo acima de 25 ms.

## Abertura e cliques
`node testes/carga.cjs`. Do clique até o quadro seguinte.

| Ação | Normal | Lento |
|---|---|---|
| Página pronta | 97 a 129 ms | 450 a 570 ms |
| Abrir a ficha do jogo | 10 a 14 ms | 41 a 79 ms |
| Jogar Palpite, 5 letras | 32 ms | 95 ms |
| Jogar Palpite, 8 letras | 23 ms | 155 ms |
| Jogar caça-palavras | 15 ms | 35 ms |
| Jogar cruzadas | 9 ms | 44 ms |
| Abrir Personagem | 26 ms | 144 ms |
| Abrir Estatísticas | 15 ms | 54 ms |

A abertura varia de uma medição para outra: no modo lento, de 0,4 a 0,7 s.

**Animação de abertura.** Fundo e pedestais aparecem em cerca de 0,1 s; personagens, letras e cartões terminam de entrar em 0,8 s; a palavra FINAL se completa em cerca de 2,5 s (antes, 3,5 s). Dá para clicar desde o começo. Quadros perdidos nos primeiros cinco segundos: 0 na velocidade normal; de 1 a 4 no modo lento (antes, de 4 a 5).

## Tamanho
798 KB em um único arquivo, 385 KB com gzip. As gravações dos oito teclados são 43 KB do arquivo e 26 KB com gzip. As de mascotes, golpes e comemorações são 207 KB do arquivo (155 KB de MP3, que o gzip quase não diminui); elas atrasam a página pronta em 10 a 20 ms e não mudam a primeira pintura (medido com `carga.cjs`, antes e depois, na mesma máquina). Nenhum pedido à rede durante os testes.

## Como o custo é contido
- O corpo só é redesenhado quando algum pixel mudaria de lugar.
- Os raios do fundo têm as contas feitas uma vez por tamanho de janela. Doze vezes por segundo, cada pixel escolhe entre duas cores já prontas.
- A tela da partida é montada na folga do menu, não no clique.
- A gravação de um teclado só é decodificada quando alguém vai usá-la.
- As figuras das portas são desenhadas depois da primeira imagem na tela. A montagem da partida e a lista de palavras esperam a abertura terminar de entrar.
- Antes de o código rodar, o fundo de duas cores já aparece, feito só com CSS.
- O código embutido usa só caracteres que cabem em um byte, para o navegador poder guardá-lo com um byte por letra.
- Em repouso, a animação cai para cerca de 30 quadros por segundo. Com a aba oculta, para.
