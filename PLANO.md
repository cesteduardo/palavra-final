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
| As regras abriam roladas até o fim e misturavam os três jogos | média | **feito**: abas, já no jogo escolhido |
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
