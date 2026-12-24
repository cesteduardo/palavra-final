# Desempenho medido

Chromium em um contêiner sem placa de vídeo, janela de 1366×768, página vinda de um servidor local. "Lento" é o mesmo computador com o processador 4× mais lento.

## Quadros
`node testes/desempenho.cjs`: 500 quadros por jogo, com golpes e emojis sem parar. Na tela de título, seis segundos com raios, personagens, logotipo e efeitos um atrás do outro.

| Cena | Média por quadro | p99 | Quadros perdidos |
|---|---|---|---|
| Título | 0,64 ms | 1,3 ms | 0 de 360 |
| Título, lento | 2,57 ms | 5,7 ms | 0 de 360 |
| Palpite, 8 letras | 0,64 ms | 1,7 ms | 0 de 500 |
| Palpite, lento | 2,61 ms | 7,6 ms | 0 de 500 |
| Caça-palavras | 0,58 ms | 1,8 ms | 0 de 500 |
| Caça-palavras, lento | 2,36 ms | 7,2 ms | 0 de 500 |
| Cruzadas | 0,58 ms | 1,4 ms | 0 de 500 |
| Cruzadas, lento | 2,41 ms | 7,2 ms | 0 de 500 |

O limite para 60 quadros por segundo é 16,7 ms. Os tempos são do JavaScript do laço da arena; não incluem a composição da imagem pelo navegador. Quadro perdido é um intervalo acima de 25 ms.

## Abertura e cliques
`node testes/carga.cjs`. Do clique até o quadro seguinte.

| Ação | Normal | Lento |
|---|---|---|
| Página pronta | 78 a 114 ms | 380 a 460 ms |
| Abrir a ficha do jogo | 7 a 14 ms | 28 a 54 ms |
| Jogar Palpite, 5 letras | 25 ms | 87 ms |
| Jogar Palpite, 8 letras | 40 ms | 169 ms |
| Jogar caça-palavras | 7 ms | 31 ms |
| Jogar cruzadas | 13 ms | 28 ms |
| Abrir Personagem | 21 ms | 149 ms |

A abertura varia de uma medição para outra: no modo lento, de 0,4 a 0,7 s.

## Tamanho
561 KB em um único arquivo, 222 KB com gzip. As gravações dos oito teclados são 43 KB do arquivo e 26 KB com gzip. Nenhum pedido à rede durante os testes.

## Como o custo é contido
- O corpo só é redesenhado quando algum pixel mudaria de lugar.
- Os raios do fundo têm as contas feitas uma vez por tamanho de janela. Doze vezes por segundo, cada pixel escolhe entre duas cores já prontas.
- A tela da partida é montada na folga do menu, não no clique.
- A gravação de um teclado só é decodificada quando alguém vai usá-la.
- As figuras das portas são desenhadas depois da primeira imagem na tela.
- Em repouso, a animação cai para cerca de 30 quadros por segundo. Com a aba oculta, para.
