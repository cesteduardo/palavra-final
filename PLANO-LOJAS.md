# Plano de lojas: Steam e Play Store

Escrito em 25/12/2026. Decisão: vender na Steam (computador) e na Play Store (celular Android), em português e inglês.

## Consequências da decisão

- **O celular entra no lançamento.** Os cortes do celular, a coluna estreita dos personagens na partida e o toque deixam de ser opcionais na Fase 1 do `PLANO-OTIMIZACAO.md`.
- **O online precisa de servidor próprio.** A sala de hoje só existe dentro do claude.ai. Um servidor pequeno de salas serve as duas lojas ao mesmo tempo, com partida entre quem joga no computador e no celular.
- **Inglês no lançamento**, como no `PLANO-TRADUCAO.md`: as duas lojas vendem para o mundo todo.

## O caminho até as lojas

| | Empacotar a versão web | Portar para o Godot |
|---|---|---|
| Como | Steam: o `index.html` dentro de um aplicativo de computador (Tauri ou Electron). Play Store: o mesmo arquivo dentro de um aplicativo Android (Capacitor) | o jogo refeito no Godot, que gera Windows, Linux, Mac e Android (`PLANO-GODOT.md`) |
| Tempo | semanas | meses |
| Código | um só, o de hoje | dois enquanto durar o porte |
| Desempenho em celular fraco | depende do navegador do sistema; o desenho dos personagens já é leve, a interface com muitas sombras é o ponto a medir | nativo e previsível |
| Integração com a loja | conquistas e nuvem da Steam por biblioteca própria para JavaScript | GodotSteam e os plugins oficiais do Android |

**Recomendação:** lançar empacotando a versão web, depois das Fases 1 e 2 de otimização e do inglês. Assim o jogo chega às lojas com o código que já funciona e já está testado. O porte para o Godot vira a versão seguinte, se o desempenho em celular fraco ou a integração com as lojas pedirem. Antes de decidir, medir o jogo empacotado num celular Android barato: quadros por segundo na partida, tempo de abertura e memória.

## Steam

- Conta de desenvolvedor no Steamworks e a taxa por jogo (conferir o valor atual).
- Página da loja: cápsulas nos tamanhos da Steam, capturas, vídeo curto, descrição em português e inglês, requisitos mínimos.
- Conquistas a partir dos níveis, títulos e estatísticas que o jogo já conta.
- Salvamento na nuvem da Steam (o perfil já é um JSON pequeno).
- Steam Deck: a tela de 1280×800 e o controle. O jogo já anda todo pelo teclado; falta mapear o controle para virar "verificado".
- Versões para Windows, Linux e Mac.

## Play Store

- Conta de desenvolvedor no Google Play Console e a taxa única (conferir o valor atual).
- Aplicativo no formato AAB, com o nível de API que a Google exigir na data do envio.
- Política de privacidade publicada num endereço, o formulário de segurança de dados e a classificação indicativa (IARC).
- Página da loja: ícone, imagem de destaque, capturas de celular e tablet, descrição em português e inglês.
- No celular: alvos de toque grandes, áreas seguras do entalhe da câmera, o botão voltar do Android fazendo o mesmo que o Esc, retrato no celular e paisagem no tablet, e o caça-palavras arrastando com o dedo.

## Online com servidor próprio

- Um servidor de salas pequeno (por exemplo, Cloudflare Workers com Durable Objects, onde a GR Brands já publica), com nome e personagem de cada um, sem conta obrigatória.
- O servidor passa a conferir as jogadas, coisa que hoje cada aparelho faz pelo outro (o README avisa que dá para trapacear).
- Sala por língua, como no plano de tradução.

## Decisões que ainda são suas

1. **Como cobrar:** preço único nas duas lojas, ou grátis com uma compra que libera tudo. Muda o que a loja exige (compra no aplicativo usa a cobrança da Google).
2. **Preço** em cada loja.
3. **Nome em inglês** (proposta: *Final Word*, depois de conferir se já existe).
4. ~~Caminho~~ decidido em 25/12: empacotar a versão web primeiro; o Godot fica por último.

## Ordem

1. Fases 1 e 2 do `PLANO-OTIMIZACAO.md`, já com o celular como plataforma de lançamento.
2. Fases A a D do `PLANO-TRADUCAO.md`.
3. Servidor de salas.
4. Empacotamento, medição no celular barato, conquistas e nuvem.
5. Páginas das lojas, testes fechados (Play Console e chaves da Steam para quem testar) e lançamento.
