# Plano do jogo

O que já foi feito está marcado com **feito**. O resto está em ordem de prioridade.

## 1. Heurística: o jogo precisa ser entendido e perdoar erros

| Problema encontrado | Gravidade | Situação |
|---|---|---|
| A tela inicial era um formulário: sete faixas de opções com o mesmo peso | alta | **feito**: virou tela de título, com uma decisão só |
| Não havia pausa. Sair da aba fazia perder vida | alta | **feito**: Esc pausa, e trocar de aba pausa sozinho |
| Recarregar a página perdia a partida | alta | **feito**: ela volta em pausa, com o mesmo tempo |
| Enter depois de clicar numa opção não começava a partida | alta | **feito** |
| Nas Cruzadas, Enter apagava o que foi digitado | alta | **feito**: agora avisa "Faltam letras" |
| Os emojis cobriam a pista das Cruzadas | média | **feito**: abrem na barra do alto |
| As regras abriam roladas até o fim e misturavam os três jogos | média | **feito**: abas, já no jogo escolhido; duas colunas, sem rolagem no computador |
| O menu pulava ao trocar de adversário | média | **feito**: a ficha tem altura fixa |
| Recomeçar o campeonato e Sortear não tinham volta | média | **feito**: um pergunta antes, o outro tem Desfazer |
| O resultado da rodada não dizia como continuar | média | **feito** |
| Segurar Enter atravessava as telas | baixa | **feito** |
| Primeira partida sem explicação dentro do jogo | alta | **feito**: partida guiada, uma vez em cada jogo |
| Contornos e sombras invadiam a caixa vizinha; o realce da cor escolhida também | média | **feito**: o contorno entra na conta do espaço, com teste próprio |
| Os ícones eram silhuetas brancas, difíceis de distinguir | baixa | **feito**: redesenhados com cor, luz e contorno |
| 5 e 20 segundos nunca foram medidos com gente jogando | alta | **próximo**: ajustar com as suas estatísticas |

## 2. Menus

**Tela de título (feito).** Os dois personagens nos pedestais, o logotipo e uma fileira com a Campanha e os três jogos. O último jogo já vem escolhido. Ao apontar um cartão, a figura dele joga.

**Partida (feito).** Personagens à esquerda e dois painéis: o tabuleiro de quem joga, com a altura toda, e ao lado o que ajuda a jogar (grade do oponente e teclado, lista de palavras ou pista).

**Preparar (feito).** Uma ficha no meio dos dois: contra quem, dificuldade, letras e vidas. O adversário troca no pedestal conforme a escolha. Enter duas vezes começa a partida com as últimas opções.

**Janelas dos anos 90 (feito).** Barra de título, relevo de dois lados, abas de pasta, mostrador de números e barra de baixo com nível, som e hora. Desenho próprio, sem nada copiado de outro sistema.

**Mesmo estilo em tudo (feito).** Azul é você, rosa é o oponente, dourado é o que está escolhido e vermelho é a ação principal. Pausa, regras, resultado, partida, personagem e estatísticas usam as mesmas janelas e os mesmos raios.

**Campanha (feito).** Sete adversários em fila, três jogos contra cada um. É onde entra o elenco pronto da sua arte.

**Personagem (feito).** Quatro abas no lugar de onze.

**Fim de partida (feito).** A barra enche, o nível novo aparece e as peças novas podem ser vestidas ali mesmo.

**Campeonato (feito).** A chave inteira aparece antes de cada fase.

**Mascotes e teclados por nível (feito).** Um mascote por nível, do 2 ao 15, com cinco novos. Oito níveis liberam um som de teclado do Escritor.

## 3. Tecnologia

**Feito**
- A partida é montada enquanto o jogador está no menu, não no clique.
- Os raios do fundo são calculados uma vez por tamanho de janela. Girar é só escolher entre duas cores já prontas para cada pixel.
- O som só é ligado no primeiro clique.
- O relógio tem pausa de verdade: prazos, jogadas da máquina e passagens de turno esperam juntos.
- O caça-palavras às vezes saía com menos de seis direções. Agora o montador confere e refaz.
- A abertura ficou mais curta e as animações deixaram de andar em degraus.
- Dois testes novos: `acaso.cjs`, que clica e digita ao acaso em todas as telas, e `carga.cjs`, que mede abertura e cliques.

**Medido e descartado**
- Compactar o código com um minificador: ganho de 10% no arquivo e cerca de 15 ms na abertura. Não compensa perder o código legível.

**Próximos passos**
1. Abertura em computador lento: hoje, cerca de 0,4 a 0,7 s com o processador 4× mais lento. As maiores fatias são ler o código e desenhar os personagens pela primeira vez.
2. Online com duas contas reais. Até aqui, só com sala simulada.

## 4. Arte nova dos personagens

Os personagens ficam como estão até a sua arte chegar. São dois conjuntos, para dois usos.

**A. Elenco pronto, para a Campanha.** Sete personagens inteiros, já vestidos: Dona Vírgula, Tia Reticência, Seu Trema, Zé Crase, Prof. Cedilha, Conde Aspas e Dr. Hífen. Uma folha de quadros por personagem.

**B. Peças separadas, para o jogador montar o seu.** Um corpo sem roupa e, em folhas separadas, cada cabelo, roupa, calça, calçado, chapéu e item das costas. Cada peça precisa ser desenhada em todos os quadros do corpo, na mesma posição dentro do quadro. O jogo só empilha as folhas.

**Vale para os dois:**
- **Formato:** PNG com fundo transparente, um quadro ao lado do outro, sem suavização nas bordas.
- **Quadro:** 48 × 50 pixels, pés na última linha, corpo centrado na largura.
- **Direção:** olhando para a direita. O jogo espelha.
- **Contorno:** 1 pixel, `#1a1424`.
- **Animações, na ordem de importância:** parado (6 quadros), ataque (8), apanha (4), vitória (6), derrota (6), digita (2), pensa (4), entra em cena (6). São 42 quadros.

**Só para as peças:**
- **Cor:** as que mudam de cor vêm em quatro tons de cinza. O jogo pinta.
- **Ordem, de trás para a frente:** costas, corpo, calçado, calça, roupa, rosto, cabelo, chapéu.

**Teste primeiro com pouco:** a Dona Vírgula inteira, e um corpo com uma camiseta e um cabelo. Se os dois funcionarem no jogo, pede-se o resto.

## Pausado em 24/12/2026: personagens, personalização e sons

**Feito e publicado**
- Animação dos personagens: parado calmo, cabeça sem entortar o cabelo, achatar e esticar sem ampliar pixels, molas com folga no arredondamento, rastro só em golpe, voo e queda.
- Malabarismo com três letras nas cores do Palpite, em cascata; letras e livro aparecem numa nuvenzinha.
- "Por um fio" em ondas (medo, dança, bufada); mascote sem relógio; piscar ao mudar o olhar.
- Personalização (neste envio, testada só com cliques ao acaso):
  - Miniaturas com zoom na peça: cabeça para cabelo, chapéu e rosto, tronco para roupa, pernas para calça e calçado, de costas para o que vai nas costas.
  - Passar o mouse ou o foco por uma peça ou cor veste o personagem grande, sem escolher; sair devolve.
  - Escolher cabelo ou chapéu joga o cabelo de um lado para o outro (antes ele coçava a cabeça e tampava a peça); escolher o que vai nas costas vira o personagem de costas (pose nova `deCostas`).

**Feito em 24/12, depois da pausa: sons de cada mascote, golpe e comemoração** (gravações CC0 do Freesound, tira em `source/sons.txt` feita por `source/gerar/sons.py`, créditos em `licencas/sons-freesound-CC0.txt`). O que segue é o plano que foi usado.
Pedido: melhorar o som de cada animal, de cada comemoração e de cada ataque. Hoje são todos sintetizados em `som.js`. Preferência do dono: gravação real com licença aberta, com crédito, nunca síntese.
- Fonte: Freesound, só CC0 (busca com `f=license:"Creative Commons 0" duration:[0 TO 2]`; a prévia `-hq.mp3` é pública). O Commons limita as buscas e quase tudo lá é CC BY-SA.
- Montar como os teclados: uma tira MP3 mono embutida no `index.html` (~40 kbps), decodificada no primeiro clique, com o sintetizado de reserva até ela ficar pronta. Nivelar o volume de cada som e anotar autor e link em `licencas/`.
- As comemorações não têm som próprio: ligar em `festejar()` (pulo, giro, dança, mortal, deslize, gigante).
- Candidatas (ids do Freesound, conferir a licença na página antes de usar):
  - Mascotes: cachorro 277058, 118964; gato 110011, 412017; capivara (porquinho-da-índia) 435748; arara 879960; galinha 316920, 668803; geleia 442772, 447930; pato 418509, 242664; livro vivo 454707, 119127; peixe 96125, 840042; tatu (fungada) 528939; fantasma 329519; taça 66876, 452379; sapo 536759, 361117; coruja 164652, 863463; jabuti 871251; onça 571287; dragão 85568, 442964.
  - Golpes: letras 9509 (arremesso) e 676457 ou 620026 (pancada); tinta 737235 e 495118; estrela 511485 e 452379; raio 136542 e 545748; coração 179303 e 202230; bigorna 270588; torta 445118; peixada 532140; livrada 319809 ou 484906; salto do golpe 585257.
  - Comemorações: pulo 540276; giro 445963; dança 147597, 219267, 368607; mortal 585257 e 364690; deslize 187343; gigante 497092.

**Depois**
- **Feito em 24/12/2026:** `testes/jogo.test.cjs` rodado com as mudanças acima e com o visual novo. Todos os casos passam, inclusive os quatro que falhavam.
- Editar sempre em `source/` e montar com `node source/build.mjs`. O `index.html` é gerado; mudança feita nele se perde.

## Próximos planos (25/12/2026)
- `PLANO-OTIMIZACAO.md`: estilo, visual e alto desempenho, em três fases, com as medidas de hoje e as metas. O objetivo é vender o jogo.
- `PLANO-GODOT.md`: porte para o Godot depois das otimizações, funcionando da mesma maneira. Só plano por enquanto.
- `PLANO-LOJAS.md`: vender na Steam e na Play Store (decidido em 25/12). Caminho recomendado (empacotar a versão web primeiro), exigências de cada loja, servidor de salas e as decisões que faltam (como cobrar, preço, nome em inglês).
- `PLANO-TRADUCAO.md`: o jogo também em inglês (decidido em 25/12). Textos fora do código, interface em inglês, listas de palavras e pistas próprias do inglês, e conferência com pseudotradução.
