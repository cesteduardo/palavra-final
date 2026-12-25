# Palavra Final

Duelo de palavras com três jogos, feito para o computador. `index.html` é o jogo inteiro: abre sem internet e não busca nenhum arquivo.

## Menu
- **Título:** uma fileira com a Campanha e os três jogos. O último usado já vem escolhido. Setas ou mouse trocam; Enter abre. Cada jogo é uma janela no azul do Windows XP, com sombra e cantos de cima arredondados; o escolhido sobe e fica com a barra dourada, como tudo que está escolhido no jogo. A barra de baixo é a barra de tarefas azul, com a bandeja do relógio à direita.
- **Preparar:** contra quem, dificuldade, letras e vidas. Enter começa.
- Campeonato em andamento aparece no título, com um botão para continuar.

- **Barra de baixo:** Personagem, Estatísticas, Regras, nível, som e hora.
- **Regras:** duas colunas, uma aba por assunto, sem rolagem no computador.

O visual lembra as janelas de computador dos anos 90: barra de título, relevo de dois lados, mostrador de números e rolagem quadrada. Tudo foi desenhado para este jogo; não há ícone, logotipo nem fonte de nenhum sistema.

## Campanha
Sete adversários, do mais fácil ao mais difícil: Dona Vírgula, Tia Reticência, Seu Trema, Zé Crase, Prof. Cedilha, Conde Aspas e Dr. Hífen. Vença cada um nos três jogos para abrir o seguinte. As vidas e o número de letras aumentam ao longo do caminho. O avanço fica salvo, e dá para voltar a quem já foi vencido.

## Primeira partida
Na primeira partida de cada jogo contra a máquina, o relógio espera você entender o que fazer e uma placa dourada mostra o passo seguinte. Isso acontece uma vez por jogo.

## Jogos
Todos têm 5, 8 ou 10 vidas. Quem fica sem vidas perde.

**Palpite, com 5, 6 ou 8 letras**
- Cada jogador tem a sua grade e as suas tentativas. Contra a máquina e online, a palavra é a mesma para os dois. Da grade do oponente aparecem só as cores; as letras são reveladas no fim da rodada.
- Só um acertou: o outro perde 1 vida. Ninguém acertou: os dois perdem 1.
- Os dois acertaram: quem usou menos tentativas ganha 1 vida. Se já estiver com todas, o outro perde 1. Com o mesmo número de tentativas, os dois mantêm.
- Se os dois ficariam sem vida na mesma rodada, jogam mais uma para desempatar.
- A rodada dura até 2 minutos. Depois do primeiro acerto, o outro tem 30 segundos.
- São 6 tentativas nas rodadas 1 a 3, 5 nas rodadas 4 a 6, 4 nas rodadas 7 a 9 e 3 depois disso.
- Em “Dois aqui”, cada um tem a sua palavra e joga um palpite por vez, com 30 segundos cada.

**No celular em pé:** os dois personagens ficam lado a lado numa faixa em cima, você à esquerda e o oponente à direita, olhando para você; o tabuleiro fica embaixo com a largura toda. Os golpes corpo a corpo viram um avanço até o outro, os arremessos fazem a curva para cima, quem apanha voa para a borda de fora e o choque dos dois golpes acontece no meio.

**De quem é a vez:** nos jogos por turnos, o campo de quem joga acende e o de quem espera apaga.

**Caça-palavras**
- Um turno de cada vez, 30 segundos por turno. O primeiro tabuleiro tem 12 × 12 letras e 10 palavras; o segundo, 13 × 13 e 11; do terceiro em diante, 14 × 14 e 12.
- As palavras vão nas oito direções e se cruzam. O resto da grade tem iscas: começos e finais das próprias palavras.
- Quem não acha nenhuma palavra perde 1 vida. Marcar errado não custa nada além do tempo.
- Três acertos seguidos roubam 1 vida: o outro perde, e quem acertou ganha, até o limite.
- O tabuleiro é o mesmo até todas as palavras serem achadas. No fim da partida, o jogo mostra onde estavam as que sobraram.

**Cruzadas**
- Um turno de cada vez, 20 segundos por palavra. Dá para digitar a palavra inteira ou só as letras que faltam.
- Quem não completa perde 1 vida, e a palavra é revelada.
- Três acertos seguidos roubam 1 vida, como no caça-palavras.

## Contra quem
- **Máquina:** fácil, médio ou difícil.
- **Dois aqui:** duas pessoas no mesmo computador. Não conta para o nível.
- **Online:** só na página do claude.ai, entre pessoas conectadas e com acesso a ela. No arquivo solto, o jogo avisa que o online não está disponível.
- **Campeonato:** oito participantes, você e sete da máquina. Quartas, semifinal e final, com adversários cada vez mais fortes. A chave inteira aparece antes de cada fase. A fase fica salva. Quem perde sai.

## Níveis e peças
- Cada nível pede mais vitórias que o anterior: 1 para o nível 2, 2 para o 3, 4 para o 4, 6 para o 5, até 56 para o 15.
- Cada nível, do 2 ao 15, libera um mascote e roupas. Oito níveis (2, 3, 5, 7, 9, 11, 13 e 15) liberam também um som de teclado. A tabela está em `source/progresso.js`.
- No fim da partida, as peças novas aparecem como botões: um clique veste, outro devolve o que estava antes.
- Títulos liberam Louros (1), roupa Campeão (2), mascote Taça (3) e Coroa (5).
- Quem já jogava antes dos níveis mantém as peças em uso e as que tinha liberado.

## Estatísticas
O botão Estatísticas, na tela de título, mostra partidas, vitórias, aproveitamento, sequência atual e melhor sequência, títulos, peças liberadas e as 12 últimas partidas. Cada jogo tem os seus números:
- **Palpite:** palavras certas, média de tentativas e em que tentativa você acertou.
- **Caça-palavras e Cruzadas:** palavras achadas, tempo médio e vidas roubadas.

Contam as partidas terminadas contra a máquina, no campeonato e online. Partidas abandonadas e partidas em “Dois aqui” não entram. Quem já jogava mantém vitórias, títulos e nível; o resto começa a contar desta versão em diante.

## Personagens
A tela Personagem tem quatro abas: Corpo, Roupa, Mascote e Jeito.
- **Movimento:** cada articulação persegue a pose com uma mola. Quadril, tronco, cabeça, mãos, cabelo e capa chegam em tempos diferentes. O corpo passa pouco do ponto, para a pose ser lida; cabelo, capa e o que vai nas costas balançam mais. Um pixel só muda quando a mola passa dele com folga, para a junta não piscar entre dois.
- **Parado:** um fôlego a cada dois ou três segundos, de um pixel. Um gesto de espera a cada três a sete segundos. A cabeça quase não tomba, porque tombar entorta o cabelo.
- **Achatar e esticar:** no pulo e no pouso, o quadril e o tronco mudam de altura. O desenho nunca é ampliado, então os pixels ficam todos do mesmo tamanho. O corpo deixa rastro só no golpe, no voo de quem apanha e na queda da entrada.
- **Malabarismo:** três letras nas cores do Palpite passam de uma mão para a outra em cascata; a mão sobe a cada arremesso e os olhos acompanham. As letras aparecem e somem numa nuvenzinha, como o livro de quem lê.
- **Por um fio:** o medo, a dança de quem está quase ganhando e a bufada vêm em ondas, com pausas para respirar, em vez de repetir sem parar.
- **Mascote:** respira, pisca, abana o rabo e dá pulinhos sem hora marcada; antes do pulo ele se encolhe. A corrida em volta do dono vem a cada dez a vinte segundos.
- **Olhar:** quem muda o olhar de lugar costuma piscar no caminho.
- **Na personalização:** ao escolher pele, olhos, boca ou rosto, o personagem dá um pulinho e fica de frente, parado. Roupa, cabelo e calçado têm um gesto que mostra a peça, e clicar várias cores em seguida não reinicia o gesto.
- **Golpes:** letras, tinta, estrela, raio e coração são lançados. Bigorna, torta, peixada e livrada vão na mão: o personagem salta até o oponente, bate e volta rolando.
- **Tipo físico:** comum, baixo, alto, magro, forte ou redondo. O peso muda a velocidade dos gestos.
- **Temperamento:** muda a respiração, os gestos de espera, a entrada em cena e as reações.
- **Voz:** viva, fina, grave, rouca, robô, bolha ou muda. O personagem ri, reclama, chora e comemora com ela.
- **Sua cor:** na aba Jeito, oito cores. Ela pinta o seu lado: o campo na partida, a sua metade da tela inicial, o pedestal, as peças que você acerta, o nome e a barra do tempo. O padrão é azul-céu, com letra escura, para as peças não se confundirem com o azul do tabuleiro. O oponente aparece na cor dele; se for a mesma, ele troca para rosa (ou azul, se você escolheu rosa). A cor vai junto do personagem no duelo online.
- **Olhar:** segue o mouse na tela de título; na partida, olha para a tabela enquanto se digita e para o oponente quando ele age.

## Sons
Não há música. Cada golpe, mascote e voz tem o próprio som, além de teclado, letras reveladas, passos, saltos, quedas, relógio, vitória e derrota. O botão Som, na tela de título e na pausa, alterna entre alto, baixo e desligado.

**Mascotes, golpes e comemorações** tocam gravações reais, em domínio público (CC0, do Freesound): o latido do Caramelo, o miado do Gato, o guincho da Capivara, o grito da Arara, o quack do Pato, o sapo, a coruja, a onça, o rugido do Dragão; a bigorna batendo, a torta, o tapa do peixe, o livro fechando, o trovão do raio. Cada comemoração tem a sua batida no tempo do movimento: a cama elástica em cada pulo, o zunido a cada volta do giro, chocalho, palmas e pandeiro na dança, o baque do mortal, o tênis chiando no deslize, o apito subindo no gigante. As gravações ficam numa tira MP3 só, dentro do arquivo, decodificada no primeiro clique; até lá toca o som sintetizado de antes. A tira é feita por `source/gerar/sons.py`.

**O resto** (vozes, passos, quedas, relógio, letras reveladas, vitória e derrota) é gerado na hora.

**Som do teclado.** Em Personagem, na aba Jeito, dá para escolher o som das suas teclas. O primeiro, Madeira, é gerado na hora. Os outros oito são gravações de teclados mecânicos, as mesmas do Escritor: Vermelho, Amarelo, Marrom, Azul, Preto, Turquesa, Roxo e Creamy. Cada fileira de letras tem a sua gravação, e Enter e Backspace têm as deles. Os adversários também têm o próprio teclado.

## Teclado
No menu, as setas andam, Enter escolhe e Esc volta. Na partida, letras, Enter, Backspace e setas; Esc pausa. De 1 a 9 enviam emojis. No caça-palavras, as setas movem o cursor e o Enter marca o começo e o fim da palavra.

## Pausa
Esc ou o botão Pausa param o relógio e escondem o tabuleiro. Trocar de aba também pausa. Recarregar a página traz a partida de volta em pausa; fechar a aba encerra. No online o relógio não para.

## Arquivos
| Arquivo em `source/` | O que faz |
|---|---|
| `regras.js` | vidas, sorteio, palpites da máquina, níveis e chave do campeonato, sem tocar na tela |
| `tabuleiros.js` | monta o caça-palavras e as cruzadas; adaptado do Caderno |
| `progresso.js` | que peça abre em cada nível e em cada título; contagem das estatísticas |
| `palavras.json` | palavras do Palpite, compactadas: 2.259 sorteáveis e 36.304 aceitas |
| `pistas.txt` | 785 palavras com pista, usadas nos outros dois jogos |
| `sprites.js` | peças dos personagens, mascotes e emojis |
| `corpo.js` | corpo articulado: tipos físicos, poses, expressões do rosto e movimentos dos mascotes |
| `arena.js` | personagens em cena: molas, gestos, golpes, reações, corações, raios e pedestais |
| `efeitos.js` | faíscas, confete, letras que voam e a passagem entre telas |
| `titulo.js` | animação do título |
| `turnos.js` | partida de caça-palavras e cruzadas |
| `numeros.js` | tela de estatísticas |
| `jogo.js` | telas, Palpite, personalização e salvamento |
| `som.js`, `sala.js` | sons; conexão do duelo online |
| `teclas.txt` | gravações dos oito teclados, uma por linha; feito por `gerar/teclas.py` |
| `sons.txt` | gravações de mascotes, golpes e comemorações: o índice na primeira linha, a tira na segunda; feito por `gerar/sons.py` |
| `pagina.html`, `estilo.css` | estrutura e visual |

Montar: `node source/build.mjs`  
Testar: `node testes/regras.test.mjs` e `node testes/jogo.test.cjs [parte do nome]`  
Clicar ao acaso à procura de erros: `node testes/acaso.cjs [páginas] [segundos]`  
Conferir se algum contorno invade a caixa vizinha: `node testes/vaos.cjs [1366x600 …]`  
Comparar o volume dos teclados: `node testes/volume.cjs`  
Medir quadros: `node testes/desempenho.cjs [palpite|caca|cruz|titulo]`  
Medir abertura e cliques: `node testes/carga.cjs [1|4]`

## Movimento reduzido
Quem pede menos movimento no sistema vê o título e os raios parados, uma pose só para cada ação, e joga sem confete, faíscas e passagem entre telas.

## Limitações
- O duelo online não tem servidor de arbitragem: cada aparelho confere o que o outro mandou, mas quem alterar o próprio código consegue trapacear.
- O online foi testado com uma sala simulada entre duas páginas, não com duas contas reais.
- Não há campeonato online. Ele exigiria todos os participantes conectados ao mesmo tempo, sem servidor para resolver abandonos.
- O caça-palavras depende da visão: o tabuleiro não é lido por leitores de tela.
- No celular o jogo é jogado em pé (vai para a Play Store). Todas as telas foram ajustadas para 390 × 844 sem textos cortados; o teste de vãos também roda nesse tamanho (`node testes/vaos.cjs 390x844`).
- Os sons foram medidos (volume, duração e ausência de distorção), não avaliados por uma pessoa.
- As pistas se repetem depois de muitas partidas: são 785.

## Licenças
Fonte Jersey 10 (OFL 1.1). Palavras selecionadas do dicionário VERO pt-BR (LGPL 3 ou MPL 2) e de `an-array-of-portuguese-words` (MIT). 640 pistas vieram do Caderno; 145 foram escritas para este jogo. Sons de teclado do kbsim, de Thomas Lai (MIT). Sons de mascotes, golpes e comemorações do Freesound, em CC0, com autor e endereço de cada um em `licencas/sons-freesound-CC0.txt`. Textos em `licencas/`.
