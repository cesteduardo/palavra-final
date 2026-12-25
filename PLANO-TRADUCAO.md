# Plano de tradução

Escrito em 25/12/2026. Decisão: o jogo sai em português e em inglês. O inglês é a primeira língua nova; outras (espanhol, por exemplo) seguem o mesmo caminho depois.

## O que existe para traduzir (contado no código)

| O quê | Quanto | Como se traduz |
|---|---|---|
| Frases de interface (botões, avisos, regras, resultados, estatísticas) | cerca de 370 frases, 1.600 palavras | tradução normal |
| Nomes de peças e opções (cabelos, roupas, chapéus, mascotes, golpes, comemorações, emojis, teclados, tipos físicos) | cerca de 170 nomes | tradução normal |
| Temperamentos e vozes | 8 e 7, cada um com nome e descrição | tradução cuidando do tom |
| Adversários da Campanha | 7, com nome de sinal gráfico (Dona Vírgula, Tia Reticência, Seu Trema, Zé Crase, Prof. Cedilha, Conde Aspas, Dr. Hífen) | adaptação: o trocadilho tem que funcionar em inglês |
| Pistas das Cruzadas e palavras do Caça-palavras | 785 | **não se traduzem**: o inglês ganha a sua própria lista |
| Palavras do Palpite | 2.259 sorteáveis e 36.304 aceitas, em 5, 6 e 8 letras | **não se traduzem**: o inglês ganha as suas próprias listas |
| Logotipo | PALAVRA em letras grandes e FINAL nas casas do jogo | versão em inglês: FINAL em letras grandes e WORD nas casas, ou outro nome escolhido antes |

## Nomes que precisam de decisão

- **Nome do jogo em inglês.** Proposta: *Final Word*. Conferir se já existe jogo com esse nome nas lojas.
- **Modos.** Palpite: *Guess*. Caça-palavras: *Word Search*. Cruzadas: *Crossword*. Campanha: *Campaign*. Nunca usar "Wordle", que é marca registrada.
- **Adversários.** Proposta de trocadilhos com pontuação em inglês: Mrs. Comma, Aunt Ellipsis, Mr. Umlaut, Joe Apostrophe (a crase não existe em inglês), Prof. Cedilla, Count Quotes, Dr. Hyphen.

## Como fazer, por fases

### Fase A: preparar o código, sem mudar nada que se veja
1. Tirar todos os textos de dentro do código para `source/textos/pt.json`, um por chave, e trocar cada um por `t('chave')` no JavaScript e no HTML.
2. Plural pela regra de cada língua (`Intl.PluralRules`) e números e horas pelo formato de cada uma (`Intl.NumberFormat` e `Intl.DateTimeFormat`): em português, "8.888" e "3,8"; em inglês, "8,888" e "3.8".
3. A língua vem do navegador na primeira abertura (português para `pt`, inglês para o resto) e fica guardada no perfil, com troca no menu de opções.
4. Pronto quando: o jogo em português fica idêntico ao de hoje, com todos os testes passando, e uma busca no código não acha mais texto fora dos arquivos de língua.

### Fase B: interface em inglês
1. `source/textos/en.json` com todas as chaves, inclusive regras, nomes de peças, temperamentos, vozes e adversários.
2. Teclado da tela: "Enter" e "Delete" no lugar de "Enviar" e "Apagar"; sem acentos no inglês.
3. Logotipo e a animação do título com o nome em inglês.

### Fase C: conteúdo em inglês
1. **Palavras aceitas** de uma lista aberta de palavras inglesas (ENABLE, em domínio público, ou SCOWL, de licença livre), filtradas para 5, 6 e 8 letras, sem nomes próprios, siglas e palavrões.
2. **Palavras sorteáveis** só entre as comuns, por frequência de uso, para a palavra do dia não ser obscura. Conferir a licença da lista de frequência antes de usar.
3. **Pistas**: cerca de 785 palavras com pista curta, escritas para o jogo no mesmo tom das de hoje, revisadas por uma pessoa fluente.
4. Créditos e licenças de cada lista em `licencas/`, como já se faz com o VERO e os sons.

### Fase D: conferir
1. **Pseudotradução**: uma língua falsa que deixa cada texto 40% mais longo e com acentos, para a revisão automática de cortes achar todo lugar que não aguenta texto maior, antes da tradução real.
2. Todos os testes rodando nas duas línguas, e a revisão automática de cortes nos cinco tamanhos de tela em inglês.
3. Partidas de verdade em inglês, com uma pessoa que fala a língua, para conferir pistas, palavras sorteadas e o tom dos textos.
4. Página da loja em inglês.

## Online e as duas línguas

Duas pessoas só podem se enfrentar se jogam na mesma língua, porque a palavra e o tabuleiro dependem dela. A presença na sala passa a dizer a língua, e a lista de quem está conectado mostra só quem joga na mesma.

## Tamanho

As listas e pistas em inglês aumentam o arquivo. Medir as duas opções: um arquivo com as duas línguas, com a troca no próprio jogo, ou um arquivo por língua (`index.html` e `en/index.html`). A meta de tamanho do `PLANO-OTIMIZACAO.md` vale para cada arquivo que alguém baixa.

## Com o Godot

As chaves de `source/textos/*.json` são as mesmas que o Godot vai usar: o porte (`PLANO-GODOT.md`) converte esses arquivos para o formato de tradução do Godot por script, sem redigitar nada. As listas de palavras e pistas de cada língua vão junto, no mesmo formato.

## Ordem

Fase A já pode começar junto com a Fase 1 do `PLANO-OTIMIZACAO.md`, porque deixa as telas prontas para texto maior. As Fases B e C podem andar em paralelo. A Fase D fecha antes de publicar o inglês.
