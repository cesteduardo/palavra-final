# Plano de porte para o Godot

Escrito em 25/12/2026. Por enquanto é só o plano: o porte começa depois das otimizações de `PLANO-OTIMIZACAO.md`, para levar a versão melhorada. A regra principal é que o jogo funcione da mesma maneira: mesmas regras, mesmos tempos, mesmos personagens, mesmo som.

## Por que portar

Com a decisão de vender na Steam e na Play Store (`PLANO-LOJAS.md`), a recomendação é lançar primeiro empacotando a versão web e deixar este porte para a versão seguinte, se o desempenho em celular fraco ou a integração com as lojas pedirem.


- Vender na Steam e em lojas de celular com um executável nativo.
- Desempenho previsível em computador fraco, sem depender do navegador.
- Online com servidor próprio ou com as salas da Steam, em vez da sala do claude.ai.

O que se perde: o arquivo único que abre sem internet. A versão web do Godot fica maior e precisa de cabeçalhos especiais no servidor. A versão web atual continua existindo enquanto isso.

## Princípios

1. **Paridade antes de novidade.** Nada de mudar regra ou visual durante o porte. Melhorias entram antes, na versão web, ou depois.
2. **Os dados vêm do código atual.** Poses, jeitos, mapas das peças, paletas, palavras, pistas, níveis e sons são exportados por um script a partir dos arquivos de `source/`, nunca redigitados.
3. **O comportamento é provado por teste.** O README e os testes de hoje são a especificação; cada parte portada passa por um teste que compara a saída do Godot com a da versão web.

## Mapa, arquivo por arquivo

| Hoje (`source/`) | No Godot |
|---|---|
| `regras.js`, `tabuleiros.js`, `progresso.js` | scripts sem tela (autoload): vidas, sorteio, palpites da máquina, montagem do caça-palavras e das cruzadas, níveis e peças |
| `palavras.json`, `pistas.txt` | recursos no mesmo formato, lidos uma vez |
| `sprites.js`, `corpo.js` | `Corpo.gd`: o mesmo desenho por pixel (`posar`) numa imagem de 48 × 50, enviada à placa de vídeo só quando um pixel muda, como hoje. Se o GDScript não der conta, essa parte vai para C# ou GDExtension |
| `arena.js` | cena da arena num viewport de baixa resolução com escala inteira; as mesmas molas (mesmos números, 240 passos por segundo), trilhas, golpes, partículas e campos que acendem na vez |
| `efeitos.js`, `titulo.js` | animações com Tween, mesmas durações e curvas |
| `som.js`, `sons.txt`, `teclas.txt` | o mesmo banco de gravações CC0 e dos teclados; as vozes sintetizadas viram um gerador de áudio ou gravações feitas a partir delas |
| `jogo.js`, `turnos.js`, `numeros.js`, `pagina.html`, `estilo.css` | telas com nós de interface e um tema no estilo do XP; fonte Jersey 10 (OFL) |
| `sala.js` (online do claude.ai) | salas da Steam (GodotSteam) ou um servidor pequeno por WebSocket; a mesma conferência de jogadas de hoje |
| `localStorage` | `user://perfil.json` no mesmo formato, com importação do perfil da versão web por um código de exportação |
| `textos/*.json` (ver `PLANO-TRADUCAO.md`) | arquivos de tradução do Godot gerados por script a partir das mesmas chaves; listas de palavras e pistas de cada língua junto |

## Como provar que funciona igual

- **Sorteio com semente.** Os dois lados usam o mesmo gerador de números com semente, para a mesma semente dar a mesma palavra, o mesmo tabuleiro e o mesmo palpite da máquina.
- **Testes de ouro.** Um script roda as regras da versão web no Node com centenas de sementes e grava as saídas; os testes do Godot (GUT) comparam com elas.
- **Personagens pixel a pixel.** Cada combinação de pose, tipo físico e peça é desenhada nas duas versões e comparada imagem por imagem. A animação é comparada quadro a quadro com o relógio controlado, como já se faz para medir a animação na web.
- **Interface clicando.** Os testes de tela clicam nos botões de verdade, como os testes de `jogo.test.cjs` fazem hoje.
- **Som.** Os mesmos gatilhos (golpe, pancada, mascote, comemoração) disparam os mesmos trechos, conferidos por registro.

## Fases

1. **Exportar os dados** e montar o projeto vazio com a arena em baixa resolução.
2. **Regras e tabuleiros**, com os testes de ouro passando.
3. **Corpo e arena**: personagens idênticos pixel a pixel, molas e golpes.
4. **Telas**: título, preparar, partidas, Personagem, Estatísticas, Campanha, pausa e regras.
5. **Som**: gravações, teclados e vozes.
6. **Online**: salas e conferência de jogadas.
7. **Desempenho e acabamento** com as mesmas metas da versão web.
8. **Lojas**: versões para Windows, Linux e Mac na Steam; celular depois.

## Riscos

- O desenho por pixel em GDScript pode ficar lento: guardar cada pose desenhada e redesenhar só o que muda, ou passar essa parte para C#.
- O online muda de base (claude.ai para Steam ou servidor próprio) e é a parte mais cara.
- Licenças: conferir que a lista de palavras do VERO (LGPL ou MPL), a fonte (OFL) e os sons (CC0 e MIT) podem ir num produto pago e onde vão os créditos.
- Duas versões vivas ao mesmo tempo: congelar as regras da web durante o porte.
