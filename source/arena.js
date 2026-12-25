/* Personagens em ação: um canvas em baixa resolução, ampliado sem suavização, na coluna
   da esquerda. O oponente fica em cima e você embaixo, sobre cor lisa.
   A trilha da ação diz a pose; molas levam cada articulação até ela. O corpo só é
   redesenhado (corpo.js) quando algum pixel mudaria de lugar.                            */

const Arena = (() => {
  const FUNDO = '#c6cadf';
  /* Cada jogador tem a sua cor: o campo onde pisa, a sombra, o clarão da pancada e o campo de quem espera a vez. */
  const CAMPO_DE = [['#2f62d3', '#1e449c', '#7ba6fa', '#1f4497'], ['#c8437c', '#8a2a5a', '#f58db4', '#7c2c58']]; let divisa = 0, placaA = 0, placaB = 0;
  /* Fundo chapado: uma faixa escura para nome e vidas, um campo de cor para cada um. */
  function pintarCampos() {
    if (cena === 'inicio') return pintarTitulo(); if (cena === 'atelie') return g.drawImage(campos[0], 0, 0);
    g.fillStyle = FUNDO; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2; i++) { const x = lado && i ? W >> 1 : 0, w = lado ? i ? W - (W >> 1) : W >> 1 : W, y = lado ? placaA : i ? placaB : placaA, h = lado ? H - placaA : i ? divisa - placaB : H - placaA; if (clarao > 0) { g.fillStyle = CAMPO_DE[i][2]; g.fillRect(x, y, w, h); } else if (campos[i]) g.drawImage(campos[i][vez < 0 ? 0 : vez === i ? 2 : 1], x, y); }
  }
  const campoEm = (x, y) => cena === 'luta' && (lado ? x >= W >> 1 : y < divisa) ? 1 : 0;
  /* Celular em pé: os dois lado a lado numa faixa, você à esquerda e o outro à direita, olhando para você (desenhado espelhado, como na tela inicial).
     Quem está espelhado anda para a frente com dx positivo, então os golpes só trocam o eixo: o salto até o outro vira um avanço, e quem apanha voa para fora. */
  let lado = false;
  const espelhado = f => f.lado === 1 && (cena === 'inicio' || lado), sentido = f => espelhado(f) ? -1 : 1;
  /* Tela de título: dois campos cortados na diagonal, um clarão de raios girando atrás de cada um e o pedestal.
     As contas são feitas uma vez por tamanho de janela: cada pixel guarda o ângulo e as duas cores possíveis,
     com e sem raio. Girar é só escolher entre elas, doze vezes por segundo.                                     */
  const TONS = [['#0d1b57', '#142c7c', '#2047ae', '#2f66dc', '#5b93f7'], ['#33102f', '#5c1745', '#932760', '#c9437f', '#f277a5']], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let painel = null, pes = null, espelho = null, soltas = [], pontos = null, pintura = null, angulo = null, semRaio = null, comRaio = null, giro = 0, proximoGiro = 0;
  const corte = y => W / 2 + (H / 2 - y) * .46;
  function montarTitulo() {
    if (painel?.width === W && painel.height === H && painel.pe === L[0].pe) return;
    painel = novaTela(W, H); painel.pe = L[0].pe; const k = painel.getContext('2d'), cor = c => 0xff000000 | parseInt(c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3), 16), cores = TONS.map(t => t.map(cor)), ouro = cor('#ffe27a'), escuro = cor('#0a1030');
    pintura = k.createImageData(W, H); pontos = new Uint32Array(pintura.data.buffer); angulo = new Float32Array(W * H); semRaio = new Uint32Array(W * H); comRaio = new Uint32Array(W * H);
    const tom = (paleta, v, limiar) => { const t = Math.max(0, Math.min(3.99, v)), n = t | 0; return paleta[Math.min(3, n + ((t - n - .36) / .28 > limiar ? 1 : 0))]; };
    for (let y = 0, i = 0; y < H; y++) for (let x = 0, b = Math.floor(corte(y)); x < W; x++, i++) {
      const l = x >= b ? 1 : 0; if (x >= b - 2 && x <= b + 1) { semRaio[i] = comRaio[i] = x === b || x === b - 1 ? ouro : escuro; continue; }
      const dx = x - L[l].x, dy = y - L[l].pe + 24, longe = Math.sqrt(dx * dx + dy * dy) / H, limiar = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16, base = 3.5 - longe * 4 - Math.max(0, y / H - .8) * 6;
      angulo[i] = 64 + Math.atan2(dy, dx) / .31416 * (l ? -1 : 1); semRaio[i] = tom(cores[l], base, limiar); comRaio[i] = longe > .2 ? tom(cores[l], base + .75, limiar) : semRaio[i];
    }
    girarRaios();
    pes = novaTela(W, H); pedestal(pes.getContext('2d'), 0, 28); pedestal(pes.getContext('2d'), 1, 28);
    espelho = novaTela(W * 2, H); espelho.getContext('2d').imageSmoothingEnabled = false; soltas = Array.from({ length:10 }, (_, i) => ({ x:0, y:Math.random() * H, v:3 + Math.random() * 4, c:null, l:i & 1 })); soltas.forEach(trocarSolta);
  }
  function girarRaios() { for (let i = 0, n = pontos.length; i < n; i++) pontos[i] = (angulo[i] + giro | 0) & 1 ? comRaio[i] : semRaio[i]; painel.getContext('2d').putImageData(pintura, 0, 0); }
  function trocarSolta(s) { const c = novaTela(9, 9), k = c.getContext('2d'); k.fillStyle = TONS[s.l][4]; k.fillRect(0, 0, 9, 9); glifo(k, String.fromCharCode(97 + Math.random() * 26 | 0), 2, 1, TONS[s.l][1]); s.c = c; s.x = s.l ? W * (.62 + Math.random() * .36) : W * Math.random() * .36; }
  function pintarTitulo() {
    if (!calmo && T > proximoGiro) { proximoGiro = T + .08; giro = (giro + .02) % 2; girarRaios(); }
    g.drawImage(painel, 0, 0); g.globalAlpha = .3; for (const s of soltas) { if (!calmo) { s.y -= s.v * passoT; if (s.y < -10) { s.y = H + 4; trocarSolta(s); } } g.drawImage(s.c, s.x | 0, s.y | 0); } g.globalAlpha = 1; g.drawImage(pes, 0, 0);
  }
  /* Na partida, os mesmos raios da tela de título, parados, atrás de cada personagem. Na vez de alguém, o campo dele acende e o de quem espera apaga;
     sem vez marcada (os dois jogam juntos), os dois ficam no tom normal. */
  let campos = [], medidaCampos = '';
  function montarCampos() {
    const so = cena === 'atelie', m = [cena, W, H, placaA, placaB, divisa, L[0].pe, lado].join(); if (m === medidaCampos) return; medidaCampos = m;
    if (so) { campos = [raios(0, 0, 0, H, 36)]; pedestal(campos[0].getContext('2d'), 0, Math.min(28, (W >> 1) - 1)); return; }
    campos = lado ? [0, 1].map(l => [0, 1, 2].map(modo => raios(l, modo, placaA, Math.max(1, H - placaA), 34, l ? W >> 1 : 0, l ? W - (W >> 1) : W >> 1)))
      : [0, 1].map(l => [0, 1, 2].map(modo => raios(l, modo, l ? placaB : placaA, Math.max(1, l ? divisa - placaB : H - placaA), 34)));
  }
  /* modo: 0 normal, 1 apagado, 2 aceso (sobe um tom e usa o mais claro da escala). */
  function raios(l, modo, y0, h, alcance, x0 = 0, w = W) {
      const c = novaTela(w, h), k = c.getContext('2d'), im = k.createImageData(w, h), p = new Uint32Array(im.data.buffer), tons = TONS[l].map(c => 0xff000000 | parseInt(c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3), 16)), cx = L[l].x - x0, cy = L[l].pe - y0 - 18;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const dx = x - cx, dy = y - cy, longe = Math.hypot(dx, dy) / alcance, raio = (Math.atan2(dy, dx) + 6.4) / .3927 & 1, t = Math.max(0, Math.min(modo === 2 ? 4.99 : 3.99, 3.3 + (modo === 1 ? -2 : modo === 2 ? .6 : 0) - longe * 1.1 + (raio && longe > .3 ? .8 : 0))), n = t | 0; p[i] = tons[Math.min(modo === 2 ? 4 : 3, n + ((t - n - .36) / .28 > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0))]; }
      k.putImageData(im, 0, 0); return c;
  }
  /* A cor de cada lado vem do personagem: o campo, os raios, o pedestal, e no CSS as peças, o nome e a barra do tempo.
     0 é o padrão: azul para quem joga e rosa para o outro lado. Se os dois quiserem a mesma, a do outro lado troca. */
  let chaveCor = '';
  function pintarCores() {
    const a = lerAvatar(L[0].cod)[CAMPO.cor]; let b = lerAvatar(L[1].cod)[CAMPO.cor] || 1; if (b === a) b = a === 1 ? 0 : 1;
    const k = a + '-' + b; if (k === chaveCor) return; chaveCor = k; const s = document.documentElement.style;
    [a, b].forEach((n, i) => { const [c, e, l, t, tons, campo] = CORES_JOGADOR[n], v = i ? '--ele' : '--eu'; s.setProperty(v, c); s.setProperty(v + '-e', e); s.setProperty(v + '-l', l); s.setProperty(v + '-t', t); TONS[i] = tons; CAMPO_DE[i] = campo; });
    medidaCampos = ''; if (painel) painel.pe = -1; if (g) { if (cena === 'inicio') montarTitulo(); else montarCampos(); acordar(); }
  }
  /* Pedestal: tampo claro, borda grossa, contorno. */
  function pedestal(p, l, rx) {
    const cx = L[l].x, cy = L[l].pe, oval = (cor, y, rx, ry) => { p.fillStyle = cor; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); p.fillRect(cx - w, y + j, w * 2, 1); } };
    for (let n = 6; n >= 0; n--) oval(CONTORNO, cy + n, rx, 6); for (let n = 5; n > 0; n--) oval(TONS[l][n > 3 ? 0 : 1], cy + n, rx - 1, 5); oval(TONS[l][4], cy, rx - 1, 5); oval(TONS[l][3], cy, rx - 3, 4);
  }
  /* Na tela de título o oponente olha para você: é desenhado à parte e espelhado. */
  /* A tela de rascunho tem o dobro da largura: quem avança até o outro passa da metade antes de ser virado. */
  function lutadorEspelhado(f) { const tela = g; g = espelho.getContext('2d'); g.clearRect(0, 0, espelho.width, H); desenharLutador(f, 1); g = tela; g.setTransform(-1, 0, 0, 1, f.x * 2, 0); g.drawImage(espelho, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); }
  let dprAtual = 1, caixaX = 0, caixaY = 0;
  let cv, g, W = 40, H = 200, esc = 3, folga = 1, cena = 'inicio', calmo = false, rodando = false, visivel = true, vez = -1;
  let T = 0, passoT = 0, antes = 0, congela = 0, tremor = 0, raioT = 0, raioX = 0, raioY = 0, clarao = 0, ondaT = 0, ondaX = 0, ondaY = 0, medida = null, telaVista = '';

  // ---------- lutadores: números fixos, reaproveitados para sempre
  const novo = lado => ({ lado, cod: '0', on: false, acao: 0, t: 0, dur: 0, x: 0, dx: 0, dy: 0, solo: 0, sx: 1, sy: 1, q: 0, quarto: 0, esp: false, tonto: 0, pisca: 2 + lado, bafo: 0, postura: '', prox: 0, balao: 0, emoji: 0, jeito: TEMPERAMENTOS[0], nj: 0, festa: 0, golpe: 0, voz: 0, bicho: 0, solto: false, meio: false, fase: lado * 1.7, pe: 0, topoVidas: 0, digita: 0, mao: 0, gesto: null, gestoT: 0, fimGesto: 0, espera: 1.5 + lado * 1.4, agenda: 0, agendada: 0, mancha: 0, tipoMancha: 0, temMascote: false,
    pressa: 1, pressaG: 1, objetoG: 0, quaseBateu: false, posou: false, ex: new Float32Array(CANAIS), item: -1, objeto: 0, peso: 0, trocaPeso: 2, entrada: 0, junto: false, ox: 0, oy: 0, ot: 1, passada: 0, falou: 0, bx: 0, corre: 0, corridaT: 6 + lado * 4,
    malas: 'pal', festaN: -1, emSurto: false, surtoT: 1 + lado, surto0: 1, bufou: false, ultPisca: 0, mEv: 0, mT: 0, mT0: 1, mProx: 1.2 + lado * 1.7 });
  const L = [novo(0), novo(1)];
  const PARADO = 0, PALPITE = 1, ATACA = 2, APANHA = 3, FESTA = 4, DERROTA = 5, CURA = 6, NAO = 7, ENTRA = 8, CHOCA = 9;
  const REAGE = { ri: 10, pisa: 11, treme: 12, chora: 13, provoca: 14, flutua: 15, desmaia: 16, suspira: 17, gira: 18 };
  const DUR = [0, .62, .95, 1.75, 1e9, 1e9, 1.05, .5, 1.25, 1.6, 1.1, 1.1, 1.1, 1.5, 1.2, 1.7, 1.9, 1.3, .9], DURGOLPE = [1.15, 1, 1.15, 1.1, 1.05, 1.62, 1.5, 1.72, 1.5];
  /* Quanto as molas se apressam em cada ação: golpe e susto chegam na hora, descanso chega macio. */
  const PRESSA = [1.1, 1.7, 2.1, 2.2, 1.9, 1.7, 1.7, 2.6, 1.7, 3.4, 2.4, 2, 3.2, 1.9, 1.8, 1.1, 1.6, 1.2, 2];
  const HUMOR = ['', 'esforco', 'ataque', 'dor', 'viva', 'cai', 'alegre', 'nao', 'oi', 'choque', 'riso', 'bravo', 'medo', 'choro', 'provoca', 'zen', 'drama', 'suspiro', 'alegre'];

  /* Trilhas: [até que segundo, pose, até, pose...]. faixa() toca uma vez; roda() repete. */
  const faixa = (k, t) => { for (let i = 0; i < k.length; i += 2) if (t < k[i]) return k[i + 1]; return k[k.length - 1]; };
  const roda = (k, t) => faixa(k, t % k[k.length - 2]);
  const alterna = (a, b, s) => [s, a, s * 2, b];
  const TR = {
    palpite: [.12, Q.agacha, .4, Q.salta, .5, Q.aterra, .62, Q.volta], choca: [.06, Q.choqueA, .12, Q.choqueB], depois: [.75, Q.senta, .95, Q.sentaB, 1.15, Q.senta, 1.3, Q.sentaB, 1.6, Q.levanta],
    cura: [.12, Q.agacha, .42, Q.noAr, .54, Q.viva2, .86, Q.noAr, 1.05, Q.viva2], nao: alterna(Q.naoE, Q.naoD, .085), corre: [.07, Q.correA, .14, Q.correB, .21, Q.correC, .28, Q.correD],
    ri: alterna(Q.riA, Q.riB, .1), pisa: [.2, Q.pisaA, .36, Q.pisaB], treme: alterna(Q.tremeA, Q.tremeB, .06), chora: alterna(Q.choraA, Q.choraB, .16), provoca: alterna(Q.provocaA, Q.provocaB, .17), medita: alterna(Q.medita, Q.meditaB, .7), suspira: [.45, Q.suspiraA, 1.3, Q.suspiraB],
    bufa: alterna(Q.bufaA, Q.bufaB, .28), bufaLenta: alterna(Q.bufaA, Q.bufaB, .46), prende: [.7, Q.prendeB, .95, Q.prendeA], murcha: alterna(Q.murcha, Q.suspiraB, .8), guarda: alterna(Q.guardaA, Q.guardaB, .18),
    danca: [.17, Q.dancaE, .34, Q.dancaD, .51, Q.dancaE, .68, Q.dancaD, .8, Q.palmaA, .92, Q.palmaB, 1.04, Q.palmaA, 1.16, Q.palmaB, 1.36, Q.forca1, 1.56, Q.dancaM],
    lua: alterna(Q.luaA, Q.luaB, .15), forca: alterna(Q.forca1, Q.forca2, .34), caido: [.9, Q.caido, 1.05, Q.caidoB, 1.2, Q.caido, 1.35, Q.caidoB, 3, Q.caido],
    pezinho: alterna(Q.pezinho, Q.parado0, .15), coca: alterna(Q.cocaA, Q.cocaB, .1), cima: [.8, Q.olhaC], baixo: [.8, Q.olhaB], atras: [.9, Q.olhaT], boceja: [.4, Q.alongaE, 1.3, Q.boceja], drama: [.9, Q.drama],
    joga: alterna(Q.teclaA, Q.teclaB, .16), soco: [.11, Q.jabA, .22, Q.guardaA, .33, Q.jabB, .46, Q.guardaB], poli: alterna(Q.poliA, Q.poliB, .2), le: [2, Q.le, 2.2, Q.olhaB, 2.4, Q.le], roi: [.5, Q.roi, .56, Q.tremeA], alonga: alterna(Q.alongaE, Q.alongaD, .55), chama: alterna(Q.chamaA, Q.chamaB, .16), palma: alterna(Q.palmaA, Q.palmaB, .11), pensa: [1.6, Q.pensa], aponta: [1, Q.aponta],
    posa: [1.3, Q.neutro],                                   // de frente e quieto, com o rosto escolhido, sem a cara do temperamento por cima
    mala: alterna(Q.malaA, Q.malaB, .2),
    cabelo: [.2, Q.naoE, .4, Q.naoD, .58, Q.naoE, 1.1, Q.neutro],  // joga o cabelo para um lado e para o outro e fica de frente
    vira: [.07, Q.neutro, 1.18, Q.deCostas, 1.25, Q.neutro],          // vira de costas e volta: o que vai nas costas aparece inteiro                     // a mão sobe no tempo de cada arremesso do malabarismo (TAU)
  };
  /* Gestos de quem espera, por temperamento: [trilha, duração, pressa, objeto]. Objetos: 1 malabarismo com letras, 2 livro, 3 pulinhos. */
  const GESTOS = [
    [[TR.mala, 2.8, 2, 1], [TR.ri, .8, 2.4], [TR.danca, 1.56, 1.9], [TR.coca, .8, 2.4]], [[TR.soco, 1.38, 2.6], [TR.pezinho, 1.2, 2], [TR.bufa, 1.12, 1.6]], [[TR.roi, 1.6, 1.8], [TR.atras, .9, 1.3], [TR.treme, .5, 3.2]], [[TR.forca, 1.36, 1.6], [TR.chama, 1, 2], [TR.palma, .88, 2.4]],
    [[TR.alonga, 2.2, 1.2], [TR.le, 2.4, 1.2, 2], [TR.boceja, 1.3, 1.2]], [[TR.drama, 1, 1.4], [TR.suspira, 1.3, 1.2], [TR.mala, 2.4, 2, 1]], [[TR.pezinho, 1.3, 2], [TR.le, 2.4, 1.2, 2], [TR.suspira, 1.3, 1.2]], [[TR.poli, 1.6, 2.1, 3], [TR.soco, 1.38, 2.6], [TR.alonga, 1.1, 1.6]],
  ];
  const PENSA = [TR.pensa, 1.6, 1.3], OLHA = [[TR.cima, .8, 1.4], [TR.baixo, .8, 1.4]];
  /* Respiração de cada temperamento: ritmo (radianos por segundo), fôlego, balanço do corpo e pulinho.
     Um fôlego a cada dois ou três segundos; o aflito respira mais curto e o boxeador continua na ponta dos pés. */
  const RITMO = [[2.9, 1.1, 1.1, .7], [3.1, 1.2, .7, 0], [4.8, .9, .6, 0], [2.4, 1.1, 1, 0], [1.5, 1.3, .7, 0], [2.6, 1.2, 1.3, 0], [2, 1, .6, 0], [6.6, .8, .7, 2.2]];
  /* Com movimento reduzido, cada ação é uma pose só. */
  const QUIETO = [Q.parado0, Q.salta, Q.lanca2, Q.senta, Q.viva1, Q.caido, Q.viva1, Q.naoE, Q.parado0, Q.choqueB, Q.riA, Q.pisaB, Q.tremeA, Q.choraA, Q.provocaA, Q.medita, Q.caido, Q.suspiraB, Q.viva1];

  // ---------- molas: cada articulação persegue a pose, passa do ponto e volta. Mãos, cabeça e cabelo chegam depois do quadril.
  /* O corpo passa pouco do ponto, para a pose ser lida; cabelo, capa e o que vai nas costas (10, 11, 21) continuam soltos. */
  const OM = Float32Array.of(30, 30, 27, 24, 24, 17, 46, 46, 46, 46, 13, 17, 28, 36, 36, 25, 25, 36, 36, 25, 25, 15), AM = Float32Array.of(.7, .62, .6, .56, .56, .52, .85, .85, .85, .85, .22, .32, .7, .7, .7, .56, .56, .7, .7, .56, .56, .4), MEIO = Uint8Array.of(0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1);
  const NG = 6, corpo = () => { const cv = novaTela(CW, CH); return { cv, g: cv.getContext('2d'), p: new Float32Array(CANAIS), v: new Float32Array(CANAIS), alvo: new Float32Array(CANAIS), ult: new Int16Array(CANAIS).fill(999), b: null, marca: -1, vx: 0, vy: 0, dx: 0, dy: 0, esq: 0, vesq: 0, hx: 0, hy: 0, mx: 0, my: 0, nx: 0, ny: 0, gx: new Float32Array(NG), gy: new Float32Array(NG), rx: new Float32Array(NG), ry: new Float32Array(NG), corte: true, obj: 0, onde: new Float32Array(6),
    e: { vivo: true, y: 0, t: 0, i: 0, c: [0, 0], g: 0, p: [0, 0], q: [0, 0], v: 0, w: 0, asa: 1, r: '', curva: 0, b: [0, 0, 0, 0], a: [0, 0, 0, 0], olhar: [0, 0], pisca: false } }; };
  const R = [corpo(), corpo()], traje = [null, null], masc = [null, null];
  const lim = (v, m) => v > m ? m : v < -m ? -m : v;

  function animar(f, i, dt) {
    const r = R[i], b = resolver(traje[i], POSES[NOMES[f.q]]), { p, v, alvo, ult } = r, ex = f.ex;
    for (let k = 0; k < CANAIS; k++) alvo[k] = b.vec[k] + ex[k];
    if (calmo || r.corte) { p.set(alvo); v.fill(0); r.esq = r.vesq = 0; r.vx = r.vy = 0; r.corte = false; }
    else if (dt > 0) {
      /* A inércia do corpo inteiro: quem freia joga cabelo, cabeça e braços para a frente. */
      const x = (f.dx - r.dx) / dt, y = (f.dy - r.dy) / dt, ax = lim(x - r.vx, 320), ay = lim(y - r.vy, 320);
      v[10] -= ax * .1; v[5] -= ax * .035; v[21] -= ax * .06; v[15] -= ax * .12; v[19] -= ax * .12; v[11] -= ay * .1; v[4] -= ay * .045; v[16] -= ay * .1; v[20] -= ay * .1;
      if (r.vy > 40 && y < 12) { r.vesq -= Math.min(6.5, r.vy * .05); v[0] += Math.min(60, r.vy * .4); }          // pousou: achata
      const m = f.pressa / traje[i].tipo.peso, n = Math.ceil(dt * 240), h = dt / n, estica = f.quarto ? 0 : Math.min(.2, Math.abs(y) * .0013);
      for (let s = 0; s < n; s++) { for (let k = 0; k < CANAIS; k++) { const w = OM[k] * m; v[k] += (w * w * (alvo[k] - p[k]) - 2 * AM[k] * w * v[k]) * h; p[k] += v[k] * h; } r.vesq += (900 * (estica - r.esq) - 20 * r.vesq) * h; r.esq += r.vesq * h; }
      r.vx = x; r.vy = y;
    }
    r.dx = f.dx; r.dy = f.dy;
    /* Só redesenha quando algum pixel mudaria de lugar. */
    /* Um pixel só muda quando a mola passa dele com folga: sem isso, a junta que assenta perto da metade pisca entre dois. */
    let mudou = r.b !== b; r.b = b; for (let k = 0; k < CANAIS; k++) { const z = MEIO[k] ? p[k] * 2 : p[k]; if (Math.abs(z - ult[k]) > .68) { ult[k] = Math.round(z); mudou = true; } }
    /* Achatar e esticar mexem no corpo, não na imagem: o quadril desce e o tronco encurta, ou o contrário. Ampliar o desenho deixaria pixels de tamanhos diferentes. */
    const q = r.esq, sy = q < 0 ? Math.min(3, Math.round(-q * 11)) : -Math.min(1, Math.round(q * 6)), st = q < 0 ? Math.min(2, Math.round(-q * 6)) : -Math.min(2, Math.round(q * 9));
    const e = r.e, marca = e.olhar[0] * 9 + e.olhar[1] * 3 + (e.pisca ? 40 : 0) + sy * 100 + st * 1000; if (marca !== r.marca) { r.marca = marca; mudou = true; } if (!mudou) return;
    /* A pose agachada já achata: o pouso não afunda mais que ela. */
    e.y = sy > 0 ? Math.max(ult[0], Math.min(ult[0] + sy, 4)) : ult[0] + sy; e.t = st > 0 ? Math.max(ult[1], Math.min(ult[1] + st, 2)) : ult[1] + st; e.i = ult[2] / 2; e.c[0] = ult[3]; e.c[1] = ult[4]; e.g = lim(ult[5] / 2, 1.5); e.p[0] = ult[6]; e.p[1] = Math.min(1, ult[7]); e.q[0] = ult[8]; e.q[1] = Math.min(1, ult[9]); e.v = lim(ult[10] / 2, 6); e.w = ult[11]; e.asa = ult[12]; for (let k = 0; k < 4; k++) { e.b[k] = ult[13 + k]; e.a[k] = ult[17 + k]; } e.curva = lim(ult[21] / 2, 3);
    e.r = b.r; e.fa = b.fa; e.punho = b.punho; e.tras = b.tras; e.cruza = b.cruza; e.osso = b.osso; e.branco = b.branco; e.semCostas = b.semCostas;
    r.g.putImageData(posar(traje[i], e).imagem(), 0, 0); r.hx = cabecaDe[0]; r.hy = cabecaDe[1]; r.mx = maoDe[0]; r.my = maoDe[1]; r.nx = maoDe[2]; r.ny = maoDe[3];
  }
  function vestirLutador(i, cod) {
    if (traje[i]?.cod === cod) return; const a = lerAvatar(cod); if (!traje[i]) R[i].corte = true; traje[i] = vestir(a); traje[i].cod = cod; R[i].b = null;
    const m = a[CAMPO.mascote]; L[i].temMascote = !!m; if (m) { masc[i] ??= novaTela(MW * 8, MH); const k = masc[i].getContext('2d'); for (let n = 0; n < 8; n++) k.putImageData(posarMascote(m, n).imagem(), n * MW, 0); }
  }

  // ---------- vidas
  const vida = [0, 0]; let vidaMax = 0; const quebra = new Float32Array(2), ganha = new Float32Array(2);

  // ---------- partículas e projéteis em reservas fixas
  const NP = 120, px = new Float32Array(NP), py = new Float32Array(NP), pvx = new Float32Array(NP), pvy = new Float32Array(NP), pt = new Float32Array(NP), pd = new Float32Array(NP), pk = new Uint8Array(NP), pg = new Float32Array(NP);
  let pi = 0;
  const NT = 6, tsobe = new Float32Array(NT), tx = new Float32Array(NT), tx0 = new Float32Array(NT), tx1 = new Float32Array(NT), ty0 = new Float32Array(NT), ty1 = new Float32Array(NT), tt = new Float32Array(NT), td = new Float32Array(NT), talto = new Float32Array(NT), tk = new Int8Array(NT).fill(-1), talvo = new Int8Array(NT), tfim = new Uint8Array(NT);
  const tbmp = [null, null, null, null, null, null], RASTRO = 5, rx = new Float32Array(NT * RASTRO), ry = new Float32Array(NT * RASTRO);
  let aoBater = null, powT = 0, powX = 0, powY = 0, powI = 0;

  // ---------- bitmaps de efeitos
  const FX = { fumaca: [], estrela: [], coracao: null, meio: [], gota: [], papel: [], pow: [], raio: null, golpe: [], onda: [], mancha: [], bloco: [], letra: new Map() }, TRILHA = ['#fff6dc', '#2f7fd0', '#f2c84b', '#f2c84b', '#f49ac0', '#a9b2c3', '#fffaf0', '#6ec6f0', '#9f86ea'];
  const PAPEIS = ['#d8432e', '#f2b632', '#3fa34d', '#2f7fd0', '#f6ecd2', '#e678a5'];
  const bola = (c, cor, x, y, r) => { c.fillStyle = cor; for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r + r * .8 - j * j) | 0; c.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  const doMapa = (mapa, pal, contorno = true) => {
    const ls = mapa.split('\n').filter(Boolean), c = novaTela(ls[0].length + 2, ls.length + 2), k = c.getContext('2d', { willReadFrequently: true });
    k.translate(1, 1); pintar(k, mapa, 0, { ...FIXAS, ...pal }); if (contorno) contornar(k, c.width, c.height); return c;
  };

  function criarEfeitos() {
    for (const r of [2, 3, 5, 6]) { const c = novaTela(r * 2 + 3, r * 2 + 3), k = c.getContext('2d'); bola(k, '#b9c4ea', r + 1, r + 1, r); bola(k, '#ffffff', r, r, Math.max(1, r - 1)); FX.fumaca.push(c); }
    { const c = novaTela(5, 5), k = c.getContext('2d'); bola(k, '#6f7fb8', 2, 2, 1); FX.fumaca.push(c); }
    FX.estrela.push(doMapa(`
...y...
...y...
yyywyyy
.ywwwy.
.yyyyy.
yy...yy`, {}), doMapa(`
.yy....
..yy.yy
.ywwyy.
yywwy..
...yyy.
...yy..`, {}));
    const VIVO = { r: '#e23c34', R: '#a3222c', c: '#ff8f7d' };
    FX.coracao = doMapa(`
.rr.rr.
rwcrrrr
rcrrrrR
.rrrrR.
..rrR..
...R...`, VIVO);
    FX.cheio = doMapa(`
..rr.rr..
.rwcrrrr.
rrcrrrrrR
rrrrrrrrR
.rrrrrrR.
..rrrrR..
...rrR...
....R....`, VIVO);
    FX.claro = doMapa(`
.ww.ww.
wwwwwww
wwwwwww
.wwwww.
..www..
...w...`, {});
    FX.trincado = doMapa(`
.rr.rr.
rwckrrr
rcrrkrR
.rrkrR.
..rkR..
...R...`, VIVO);
    FX.vazio = doMapa(`
.aa.aa.
abbabba
abbbbba
.abbba.
..aba..
...a...`, { a: '#3a56b0', b: '#142a6c' });
    FX.meio.push(doMapa(`
.rr.
rwcr
rcr.
.rrr
..r.`, VIVO), doMapa(`
.rr.
.rrr
rrrR
.rR.
rR..`, VIVO));
    for (const cor of ['#2f7fd0', '#6ec6f0']) { const c = novaTela(3, 4), k = c.getContext('2d'); k.fillStyle = cor; k.fillRect(1, 0, 1, 1); k.fillRect(0, 1, 3, 2); k.fillRect(1, 3, 1, 1); FX.gota.push(c); }
    for (const [cor, luz, sombra] of [['#3fa34d', '#7fd083', '#2a7436'], ['#f2b632', '#ffe08a', '#b9801a'], ['#f6ecd2', '#ffffff', '#cdbb98']]) { const c = novaTela(9, 9), k = c.getContext('2d'); k.fillStyle = CONTORNO; k.fillRect(0, 0, 9, 9); k.fillStyle = cor; k.fillRect(1, 1, 7, 7); k.fillStyle = luz; k.fillRect(1, 1, 7, 1); k.fillStyle = sombra; k.fillRect(1, 7, 7, 1); FX.bloco.push(c); }
    for (const cor of PAPEIS) { const c = novaTela(3, 2), k = c.getContext('2d'); k.fillStyle = cor; k.fillRect(0, 0, 3, 2); FX.papel.push(c); }
    /* Onda do impacto: riscos que se abrem em cinco quadros. */
    for (let n = 0; n < 5; n++) { const c = novaTela(45, 45), k = c.getContext('2d'), a = 7 + n * 3.4, b = a + [5, 6, 5, 3, 1][n]; for (let d = 0; d < 12; d++) { const q = d / 12 * 6.283, longo = d & 1 ? .8 : 1; k.fillStyle = d & 1 ? '#ffe27a' : '#ffffff'; for (let u = a * longo; u < b * longo; u += .5) k.fillRect(22 + Math.cos(q) * u | 0, 22 + Math.sin(q) * u * .85 | 0, n < 3 ? 2 : 1, n < 3 ? 2 : 1); } FX.onda.push(c); }
    /* O que fica no rosto depois do golpe de tinta e da torta. */
    FX.mancha[1] = doMapa(`
...aaaa....
.aaawaaaaa.
aaawaaaaaaa
.aaaaaaaaaa
aaaa.aaaaa.
.aa..aa.aa.
.a....a..a.
......a....`, { a: '#2f7fd0' }); FX.mancha[6] = doMapa(`
...wwww....
.wwwwwwwww.
wwwwwrwwwww
wwwwwwwwwwb
.wwwwwwwwb.
bww.wwb.ww.
.b...w...b.
.....b.....`, { b: '#e3d3c0' });
    const r = novaTela(24, 100), k = r.getContext('2d');
    for (const [cor, e] of [[CONTORNO, 2], ['#f2c84b', 1], ['#fffbe0', 0]]) { let x = 12; for (let y = 0; y < 100; y++) { x += (y % 14 < 9) ? .55 : -1.2; k.fillStyle = cor; k.fillRect((x | 0) - 2 - e, y, 4 + e * 2, 1); } }
    FX.raio = r;
    FX.golpe[1] = doMapa(`
..aaaaa..
.aawaaaa.
aawaaaaaa
aaaaaaaaa
aaaaaaaba
.aaaaaba.
..aaabb..`, { a: '#2f7fd0', b: '#1f5796' });
    FX.golpe[2] = doMapa(`
....y....
....y....
...yyy...
yyyywyyyy
.yywwwyy.
..ywwwy..
..yyyyy..
.yyy.yyy.
.y.....y.`, {});
    FX.golpe[4] = doMapa(`
.rrr.rrr.
rrwrrrrrr
rwrrrrrrr
rrrrrrrrr
.rrrrrrr.
..rrrrr..
...rrr...
....r....`, {});
    FX.golpe[5] = doMapa(`
aaaaaaaaaaaaaaaaa...
abbbbbbbbbbbbbbbbaaa
aaaaaaaaaaaaaaaaaaa.
.aaaaaaaaaaaaaaaa...
....aaaaaaaaaa......
.....cccccccc.......
......cccccc........
......cccccc........
.....cccccccc.......
...aaaaaaaaaaaa.....
..aaaaaaaaaaaaaa....
..cccccccccccccc....`, { a: '#5b6478', b: '#a9b2c3', c: '#3a4154' });
    FX.golpe[6] = doMapa(`
....r.r.r.....
..wwwwwwwww...
.wwwwwwwwwww..
wwwwwwwwwwwww.
oooooooooooooo
.pppppppppppp.
..pppppppppp..`, { o: '#d99a4e', p: '#a86c2c' });
    FX.golpe[7] = doMapa(`
b....bbbbb....
bb.bbbbbbbbb..
bbbbbwbbbbkbb.
.bbbbwbbbbbbbb
bbbbbwbbbbbbb.
bb.ddddddddd..
d....ddddd....`, { b: '#6ec6f0', d: '#2f7fd0' });
    FX.golpe[8] = doMapa(`
aaaaaaaaaaa.
ayaaaaaaaaab
aaayyyyyaaab
aaaaaaaaaaab
aaayyyyyaaab
aaaaaaaaaaab
ayaaaaaaaaab
aaaaaaaaaaab
.wwwwwwwwwwb
.bbbbbbbbbbb`, { a: '#7b4fa8', b: '#573579' });
  }

  // Texto em canvas sem suavização: desenha, depois corta a transparência no limiar.
  function texto(k, s, x, y, tam, cor) {
    if (!s) return 0;
    const c = novaTela(s.length * tam, tam * 2), t = c.getContext('2d', { willReadFrequently: true });
    t.font = `${tam}px Jersey, monospace`; t.textBaseline = 'alphabetic'; t.fillStyle = '#000'; t.fillText(s, 0, tam + 4);
    const w = Math.ceil(t.measureText(s).width), im = t.getImageData(0, 0, c.width, c.height).data;
    k.fillStyle = cor;
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (im[(j * c.width + i) * 4 + 3] > 120) k.fillRect(x - (w >> 1) + i, y - tam - 4 + j, 1, 1);
    return w;
  }
  function criarTextos() {
    FX.pow.length = 0; FX.letra.clear();
    ['POU!', 'PAF!', 'TUM!', 'TOMA!', 'TÓIM!', 'ZAP!'].forEach((s, i) => {
      const c = novaTela(38, 26), k = c.getContext('2d', { willReadFrequently: true });
      for (const [e, cor] of [[1, i % 2 ? '#e5793a' : '#d8432e'], [.8, '#ffe27a']]) {
        k.fillStyle = cor; k.beginPath();
        for (let a = 0; a < 18; a++) { const r = (a % 2 ? .72 : 1) * e, q = a / 18 * Math.PI * 2 + .1; k.lineTo(19 + Math.cos(q) * 18 * r, 13 + Math.sin(q) * 12 * r); }
        k.fill();
      }
      const im = k.getImageData(0, 0, 38, 26); for (let a = 3; a < im.data.length; a += 4) im.data[a] = im.data[a] > 120 ? 255 : 0; k.putImageData(im, 0, 0);
      contornar(k, 38, 26); texto(k, s, 19, 17, 10, CONTORNO); FX.pow.push(c);
    });
  }
  /* Letras de 5 por 7 pixels: um dígito na base 32 por linha, sete linhas por letra. */
  const ALFABETO = 'ehhvhhhuhhuhhuehgggheuhhhhhuvgguggvvggugggehgnhhehhhvhhhe44444e72222ichikokihggggggvhrllhhhhpljhhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhllrhhha4ahhhha4444v1248gv';
  function glifo(k, ch, x0, y0, cor) { k.fillStyle = cor; const n = (ch.charCodeAt(0) - 97) * 7; for (let y = 0; y < 7; y++) { const v = parseInt(ALFABETO[n + y] || '0', 32); for (let x = 0; x < 5; x++) if (v & 16 >> x) k.fillRect(x0 + x, y0 + y, 1, 1); } }
  function letra(ch) {
    let c = FX.letra.get(ch); if (c) return c;
    c = novaTela(13, 13); const k = c.getContext('2d', { willReadFrequently: true });
    k.fillStyle = '#fff6dc'; k.fillRect(1, 1, 11, 11); k.fillStyle = '#ffffff'; k.fillRect(1, 1, 11, 1); k.fillStyle = '#d9c79c'; k.fillRect(1, 11, 11, 1); k.fillRect(11, 2, 1, 10);
    glifo(k, ch, 4, 3, CONTORNO);
    contornar(k, 13, 13); FX.letra.set(ch, c); return c;
  }

  // ---------- partículas
  function solta(x, y, vx, vy, dur, tipo, grav) { px[pi] = x; py[pi] = y; pvx[pi] = vx; pvy[pi] = vy; pt[pi] = 0; pd[pi] = dur; pk[pi] = tipo; pg[pi] = grav; pi = (pi + 1) % NP; }
  const FUMACA = 1, ESTRELA = 2, CORACAO = 3, GOTA = 4, PAPEL = 5, LAGRIMA = 13, POEIRA = 14, VAPOR = 15, COISA = 20;
  const az = (a, b) => a + Math.random() * (b - a);
  function poeira(f, n) { if (calmo) return; for (let i = 0; i < n; i++) solta(f.x + az(-12, 6), f.pe - 1, az(-30, 30), az(-14, -3), az(.3, .55), POEIRA, 0); }
  function estouro(x, y, n, tipo) { if (calmo) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = az(26, 70); solta(x, y, Math.cos(a) * v, Math.sin(a) * v - 28, az(.4, .8), tipo, 150); } }
  function confete(f) { if (calmo) return; for (let i = 0; i < 24; i++) solta(f.x + az(-W / 2, W / 2), f.pe - 44, az(-14, 14), az(-34, -4), az(1, 1.8), PAPEL + (Math.random() * 6 | 0), 70); }

  // ---------- ações
  const falar = (f, h) => { if (cena === 'inicio' || !h || T - f.falou < .3) return; f.falou = T; Som.fala(f.voz, h); };
  function agir(i, a) {
    const f = L[i]; if (!f.on) return;
    /* Trocou de ação longe do lugar: volta num salto, sem teleporte. */
    f.ox = f.dx; f.oy = f.dy; f.ot = Math.abs(f.dx) + Math.abs(f.dy) > 2 && !calmo ? 0 : 1;
    f.acao = a; f.t = 0; f.dur = a === ATACA ? DURGOLPE[f.golpe] : DUR[a]; f.solto = f.meio = false; f.quarto = 0; f.esp = false; f.gesto = null; f.digita = 0; f.espera = 2.5 + Math.random() * 3; f.junto = false; f.festaN = -1;
    if (a === APANHA || a === CHOCA) f.tonto = 2.1; if (a === ENTRA) { f.entrada = f.nj === 4 ? 2 : f.nj === 1 || f.nj === 2 || f.nj === 7 || f.nj === 3 ? 1 : 0; f.ot = 1; R[i].corte = R[i].novo = true; } if (a !== ENTRA && a !== ATACA) falar(f, HUMOR[a]);
    acordar();
  }

  function bater(i, tipo) {
    const f = L[i], y = f.pe - 20; if (!f.on) return;
    powT = .55; powX = lado ? f.x + (f.lado ? -15 : 15) : W >= 54 ? W - 18 : W - 17; powY = y - 15; powI = tipo === 3 ? 5 : tipo === 5 ? 2 : (Math.random() * 4 | 0); ondaT = .28; ondaX = f.x; ondaY = y;
    estouro(f.x, y, 14, tipo === 1 ? GOTA : tipo === 4 ? CORACAO : ESTRELA); poeira(f, 6); if (cena !== 'inicio') Som.pancada(tipo);
    if (FX.mancha[tipo]) { f.mancha = 2.6; f.tipoMancha = tipo; } else if (tipo !== 3 && tipo !== 4 && tipo < 5 && !calmo) solta(f.x + 4 * sentido(f), y - 4, az(16, 34) * -sentido(f) * (lado ? 1 : -1), -78, .8, COISA + tipo, 230);
    if (!calmo) { congela = .1; tremor = .32; clarao = .07; }
    agir(i, tipo === 3 ? CHOCA : APANHA);
    if (aoBater) { const fn = aoBater; aoBater = null; fn(); }
  }
  function relampago(i) { raioT = .34; raioX = L[i].x; raioY = L[i].pe; bater(i, 3); }

  /* O que se arremessa vai de um personagem ao outro em arco. Sem oponente na tela, sai pela direita. */
  function lancar(f) {
    const o = L[1 - f.lado], tipo = f.golpe; if (cena !== 'inicio') Som.lanca(tipo);
    if (!o.on) { if (tipo === 3) { raioT = .34; raioX = W - 9; raioY = f.pe; tremor = calmo ? 0 : .2; Som.pancada(3); return; } }
    else { assustar(o); if (tipo === 3) { relampago(o.lado); return; } }
    const n = tipo === 0 ? 5 : 1; if (tipo === 0) FX.golpe[0] = letra(palavra[0] || 'a');
    for (let i = 0; i < n; i++) {
      tk[i] = tipo; tt[i] = -i * .07; td[i] = .42; talvo[i] = o.lado; tfim[i] = o.on ? i === n - 1 ? 1 : 0 : 2;
      tx0[i] = f.x + 10 * sentido(f); tx1[i] = o.on ? o.x : W + 14; ty0[i] = f.pe - 22; ty1[i] = o.on ? o.pe - 20 : f.pe - 20 - i * 3; talto[i] = o.on && !lado ? W * .24 * (i % 2 ? -1 : 1) : 0; tsobe[i] = o.on && lado ? 16 + (i % 3) * 5 : 0;
      tbmp[i] = tipo === 0 ? letra(palavra[i] || 'a') : FX.golpe[tipo]; for (let k = 0; k < RASTRO; k++) { rx[i * RASTRO + k] = tx0[i]; ry[i * RASTRO + k] = ty0[i]; }
    }
  }
  /* Quem vê o golpe chegando se encolhe. */
  function assustar(o) { if (!o.on || o.acao !== PARADO || calmo) return; o.gesto = TR.treme; o.gestoT = 0; o.fimGesto = .7; o.pressaG = 3.2; o.objetoG = 0; }
  let vezFesta = 0, palavra = 'letra', choqueT = 0, choqueCura = -1;

  // ---------- movimento: a trilha escolhe a pose; aqui o corpo inteiro anda, salta e gira
  const quica = t => Math.abs(Math.sin(t)), arco = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * 3.1416), suave = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
  const passo = f => { if (cena !== 'inicio') Som.passo(); if (!calmo) solta(f.x + f.dx - 6, f.pe - 1, az(-24, -6), az(-12, -4), .3, POEIRA, 0); };
  function mover(f, dt) {
    f.t += dt; f.pisca -= dt; if (f.pisca < -.12) { f.pisca = Math.random() < .2 ? .14 : 2.2 + Math.random() * 3; f.ultPisca = T; } if (f.tonto > 0) f.tonto -= dt; if (f.mancha > 0) { f.mancha -= dt; if (Math.random() < dt * 5 && !calmo) solta(f.x + az(-5, 5), f.pe - 20, 0, 12, .5, f.tipoMancha === 1 ? GOTA : FUMACA, 60); }
    const t = f.t; let q; f.dx = 0; f.dy = 0; f.solo = 0; f.sx = 1; f.sy = 1; f.item = -1; f.objeto = 0; f.pressa = PRESSA[f.acao]; f.ex.fill(0); R[f.lado].e.pisca = f.pisca < 0;
    if (calmo) { f.q = QUIETO[f.acao]; f.quarto = f.acao === DERROTA || f.acao === 16 ? 3 : 0; }
    else switch (f.acao) {
      case PARADO: parado(f, dt); break;
      case PALPITE: f.q = faixa(TR.palpite, t); f.dy = -arco(t, .12, .42) * 17; if (t > .12 && !f.meio) { f.meio = true; if (cena !== 'inicio') Som.salto(); } if (t > .42 && !f.solto) { f.solto = true; poeira(f, 4); } break;
      case ATACA: atacar(f, t); break;
      case APANHA: apanhar(f, t); break;
      case CHOCA: if (t < .6) { f.q = roda(TR.choca, t); f.dx = (t * 40 | 0) & 1 ? 2 : -2; f.dy = -5 - arco(t, 0, .6) * 7; } else { f.pressa = 1.7; f.q = faixa(TR.depois, t); if (!f.solto) { f.solto = true; poeira(f, 6); } f.bafo -= dt; if (f.bafo <= 0) { f.bafo = .16; solta(f.x + az(-8, 2), f.pe - 27, 0, -22, .6, VAPOR, 0); } } break;
      case FESTA: festejar(f, t); break;
      case DERROTA:
        if (t < .55) { f.q = Q.cambaleia; f.dx = Math.sin(t * 15) * 7; f.ex[2] = Math.sin(t * 15 + 1) * 3; }
        else if (t < .85) { f.q = Q.voa; f.dx = -(t - .55) * 20; f.dy = -arco(t, .55, .87) * 18; f.quarto = t > .72 ? 3 : 0; }
        else { f.quarto = 3; f.q = roda(TR.caido, t); f.dx = -6; f.dy = -(arco(t, .87, 1.07) * 7 + arco(t, 1.07, 1.2) * 3); f.tonto = 1; f.pressa = 1.3; if (!f.solto) { f.solto = true; poeira(f, 9); tremor = .16; if (cena !== 'inicio') Som.queda(); } }
        break;
      case CURA: f.q = faixa(TR.cura, t); f.dy = -(arco(t, .12, .44) + arco(t, .56, .88)) * 18; break;
      case NAO: f.q = roda(TR.nao, t); f.dx = Math.sin(t * 37) * 3; break;
      case ENTRA: entrar(f, t); break;
      // reações de temperamento e de emoji
      case 10: f.q = roda(TR.ri, t); f.dy = -quica(t * 15.7) * 3; break;
      case 11: f.q = roda(TR.pisa, t); if (f.q === Q.pisaB) { if (!f.solto) { f.solto = true; poeira(f, 5); tremor = .1; if (cena !== 'inicio') Som.queda(.5); } } else { f.solto = false; f.dy = -arco(t % .36, 0, .2) * 5; } break;
      case 12: f.q = roda(TR.treme, t); f.dx = (t * 30 | 0) & 1; pinga(f, dt, .16, LAGRIMA); break;
      case 13: f.q = roda(TR.chora, t); f.dy = -quica(t * 9.8) * 2; pinga(f, dt, .06, LAGRIMA); break;
      case 14: f.q = roda(TR.provoca, t); f.dx = 5; f.dy = f.q === Q.provocaB ? -4 : 0; break;
      case 15: f.q = roda(TR.medita, t); f.dy = -Math.sin(t / f.dur * 3.14) * 13 + Math.sin(t * 5) * 2; break;
      case 16: if (t < .5) f.q = Q.drama; else if (t < .72) { f.q = Q.cambaleia; f.dx = -(t - .5) * 18; f.dy = -arco(t, .55, .74) * 6; } else if (t < 1.6) { f.quarto = 3; f.q = Q.caido; f.dx = -4; f.dy = -arco(t, .74, .9) * 4; if (!f.solto) { f.solto = true; tremor = .1; poeira(f, 7); if (cena !== 'inicio') Som.queda(.7); } } else { f.quarto = 0; f.q = Q.levanta; } break;
      case 17: f.q = faixa(TR.suspira, t); if (t > .5 && !f.solto) { f.solto = true; solta(f.x + 12, f.pe - 18, 14, -4, .7, FUMACA, 0); } break;
      case 18: girar(f, t * 2.8); f.dy = -arco(t, .04, .84) * 19; break;
    }
    if (f.acao && t >= f.dur) { f.acao = PARADO; f.t = 0; f.quarto = 0; f.esp = false; f.solto = f.meio = false; f.junto = false; if (f.prox) { const p = f.prox; f.prox = 0; p === CURA ? curar(f.lado) : agir(f.lado, p); } }
    if (f.ot < 1) { f.ot = Math.min(1, f.ot + dt * 3.4); const k = 1 - suave(f.ot); f.dx += f.ox * k; f.dy += f.oy * k - (Math.abs(f.oy) > 20 ? Math.sin(f.ot * 3.14) * 9 : 0); f.solo += Math.abs(f.oy) > 20 ? f.oy * k : 0; }
    if (f.balao > 0) f.balao -= dt; mascoteCorre(f, dt);
  }
  /* Uma volta sobre si: frente, fino, costas, fino. */
  function girar(f, v) { const k = (v % 1) * 6 | 0; f.q = k === 2 || k === 3 ? Q.costas : Q.viva1; f.sx = k === 1 || k === 4 ? .5 : 1; f.esp = k === 3 || k === 4; }

  /* Entrar em cena: cair do alto, chegar correndo e frear, ou descer flutuando. */
  function entrar(f, t) {
    if (f.entrada === 1) {
      if (t < .56) { f.q = roda(TR.corre, t); f.dx = -(1 - t / .56) * (W * .5 + 24); f.dy = -quica(t * 22.4) * 3; f.pressa = 2.4; if ((t / .14 | 0) !== f.passada) { f.passada = t / .14 | 0; passo(f); } }
      else if (t < .86) { f.q = Q.freia; f.dx = arco(t, .56, .86) * 9; if (!f.solto) { f.solto = true; poeira(f, 9); falar(f, 'oi'); } } else f.q = Q.dancaM;
    } else if (f.entrada === 2) { f.q = Q.medita; f.pressa = 1.1; f.dy = -(1 - suave(t / .95)) * (f.pe + 8); if (t > .9 && !f.solto) { f.solto = true; falar(f, 'oi'); } }
    else {
      if (t < .3) { const q = t / .3; f.q = Q.queda; f.dy = -(1 - q * q) * (f.pe + 8); } else { f.q = t < .48 ? Q.aterra : t < .6 ? Q.agacha : t < .86 ? Q.viva1 : Q.dancaM; f.dy = -arco(t, .6, .84) * 9; if (!f.solto) { f.solto = true; poeira(f, 10); tremor = .16; ondaT = .2; ondaX = f.x; ondaY = f.pe - 4; if (cena !== 'inicio') Som.queda(); falar(f, 'oi'); } }
    }
  }

  /* Golpes. Os leves são arremessados; bigorna, torta, peixe e livro vão na mão, e o personagem salta até o oponente. */
  function atacar(f, t) {
    const o = L[1 - f.lado], tipo = f.golpe, D = o.on && !lado ? o.pe - f.pe : 0, foge = !o.on ? -3 : lado ? Math.abs(o.x - f.x) - 20 : -15;
    if (!f.meio && t > .12) { f.meio = true; falar(f, 'ataque'); if (tipo > 4 && !f.junto) assustar(o); if (cena !== 'inicio' && (tipo > 4 || f.junto)) tipo > 4 ? Som.lanca(tipo) : Som.salto(); }
    if (f.junto) {                                           // os dois acertaram: o choque é no meio da coluna
      const M = lado ? 0 : D / 2 + (f.lado ? -9 : 11), X = lado ? Math.abs(o.x - f.x) / 2 - 7 : f.lado ? 7 : -7, q = suave((t - .14) / .4); if (t < .14) { f.q = Q.agacha; return; }
      if (t < .56) { f.q = t < .36 ? Q.salta : Q.arma2; f.dy = M * q - (lado ? arco(t, .14, .7) * 10 : 0); f.dx = X * q; } else if (t < .7) { f.q = Q.lanca1; f.dy = M - (lado ? arco(t, .14, .7) * 10 : 0); f.dx = X; } else { const k = suave((t - .7) / .32); f.q = Q.bola; f.quarto = t < 1.02 ? (k * 4 | 0) & 3 : 0; f.dy = M * (1 - k) - arco(t, .7, 1.02) * 8; f.dx = X * (1 - k); if (t >= 1.02) f.q = t < 1.14 ? Q.aterra : Q.volta; } f.solo = lado ? 0 : f.dy; f.esp = !lado && !!f.lado && t < .7; return;
    }
    if (tipo < 5) {
      if (tipo === 3) { f.q = t < .16 ? Q.agacha : t < .62 ? (t * 16 | 0) & 1 ? Q.viva1 : Q.ergue : t < .84 ? Q.desce : Q.volta; f.dy = -arco(t, .16, .64) * 12; if (t > .56 && !f.solto) { f.solto = true; lancar(f); } return; }
      if (tipo === 4) { f.q = t < .34 ? Q.beijo : t < .8 ? Q.beijoB : Q.volta; f.dx = t < .34 ? -3 : t < .8 ? 6 : 0; if (t > .38 && !f.solto) { f.solto = true; lancar(f); } return; }
      if (tipo === 2 && t < .42) { girar(f, t * 4.8); f.dy = -arco(t, .04, .44) * 13; f.item = 2; return; }
      const a = tipo === 2 ? .42 : .34; if (t < a) { f.q = t < .14 ? Q.arma1 : Q.arma2; f.dx = -7 * suave(t / .2); f.item = tipo; }
      else { const k = t - a; f.q = tipo === 0 && k < .38 ? (k / .07 | 0) & 1 ? Q.jabB : Q.lanca1 : k < .12 ? Q.lanca1 : k < .38 ? Q.lanca2 : Q.volta; f.dx = k < .4 ? 10 : 10 * (1 - suave((k - .4) / .2)); if (!f.solto) { f.solto = true; poeira(f, 5); lancar(f); } }
      return;
    }
    const alto = tipo === 5, duas = tipo === 7, z = duas ? .78 : .62, fim = z + .3;
    if (t < .15) { f.q = Q.agacha; f.item = tipo; return; }
    if (t < .47) { const q = suave((t - .15) / .32); f.q = t < .3 ? Q.salta : alto ? Q.ergue : Q.arma2; f.dy = D * q - arco(t, .15, .5) * 14 - (alto ? 13 * q : 0); f.dx = foge * q; f.solo = D * q; f.item = tipo; return; }
    if (t < z) { f.item = tipo; f.dx = foge; f.solo = D; f.dy = D - (alto ? 13 : duas ? 0 : 5) * (1 - suave((t - .52) / .1)); if (duas && t > .5 && t < .62) { f.q = Q.lanca1; f.dx += 6; if (!f.quaseBateu) { f.quaseBateu = true; if (o.on) { estouro(o.x, o.pe - 22, 5, GOTA); agir(o.lado, NAO); } if (cena !== 'inicio') Som.pancada(7); } } else f.q = alto ? Q.ergue : Q.arma2; return; }
    if (t < fim) { f.quaseBateu = false; f.q = alto ? Q.desce : t < z + .12 ? Q.lanca1 : Q.lanca2; f.dx = foge + 5; f.dy = D; f.solo = D; if (tipo !== 6) f.item = tipo; if (!f.solto) { f.solto = true; if (o.on) bater(o.lado, tipo); else { estouro(f.x + 16, f.pe - 14, 9, ESTRELA); tremor = .2; Som.pancada(tipo); } } return; }
    const k = suave((t - fim) / .34); if (t < fim + .34) { f.q = Q.bola; f.quarto = 3 - ((k * 4 | 0) & 3) & 3; f.dy = D * (1 - k) - arco(t, fim, fim + .34) * 17; f.dx = (foge + 5) * (1 - k); f.solo = D * (1 - k); return; }
    if (f.quarto || !f.posou) { f.quarto = 0; f.posou = true; poeira(f, 5); if (cena !== 'inicio') Som.queda(.5); } f.q = t < fim + .46 ? Q.aterra : Q.volta; if (t > f.dur - .03) f.posou = false;
  }

  /* Apanhar: o corpo voa até a borda da coluna, bate, rola de volta, cai sentado e sacode a cabeça. */
  function apanhar(f, t) {
    const borda = lado ? -Math.max(5, Math.round(W * .25) - 12) : Math.max(5, W / 2 - 11), gira = borda < 0;   // na faixa, para fora: longe do outro
    if (t < .07) f.q = Q.branco; else if (t < .15) { f.q = Q.impacto; f.dx = -2; }
    else if (t < .35) { const q = (t - .15) / .2; f.q = Q.voa; f.dx = borda * q; f.dy = -Math.sin(q * 1.9) * 13; f.quarto = q > .5 ? gira ? 3 : 1 : 0; }
    else if (t < .42) { f.q = Q.bola; f.quarto = gira ? 3 : 1; f.dx = borda; f.dy = -12; f.sx = .72; f.sy = 1.12; if (!f.meio) { f.meio = true; tremor = .16; estouro(f.x + (borda + (gira ? -7 : 7)) * sentido(f), f.pe - 24, 5, ESTRELA); if (cena !== 'inicio') Som.queda(.8); } }
    else if (t < .72) { const q = (t - .42) / .3; f.q = Q.bola; f.quarto = (gira ? 3 + (q * 4 | 0) : 1 - (q * 4 | 0)) & 3; f.dx = borda * (1 - q) - 3 * q; f.dy = -12 * (1 - q * q) - Math.sin(q * 3.14) * 7; }
    else if (t < 1.28) { f.quarto = 0; f.q = t < .95 ? Q.senta : t < 1.12 ? Q.sentaB : Q.senta; f.dx = -3; f.dy = -(arco(t, .74, .88) * 5); if (!f.solto) { f.solto = true; poeira(f, 8); tremor = .1; if (cena !== 'inicio') Som.queda(.6); } }
    else if (t < 1.44) { f.q = Q.levanta; f.dx = -3; } else { f.q = roda(TR.nao, t); f.pressa = 2.6; }
  }

  function pinga(f, dt, cada, tipo) { f.bafo -= dt; if (f.bafo > 0 || calmo) return; f.bafo = cada; const e = Math.random() < .5 ? -1 : 1; solta(f.x + e * 7, f.pe - 24 + f.dy, e * az(14, 34), az(-34, -14), .5, tipo, 150); }

  /* Para onde os olhos vão: o ponteiro do mouse fora da partida; nela, a tabela ou o oponente. */
  let mouseX = -1, mouseY = 0;
  function mirar(f) {
    const o = R[f.lado].e.olhar; let x = 0, y = 0;
    if (cena === 'luta' && lado) { x = 1; y = f.digita > 0 ? 1 : 0; }
    else if (cena === 'luta') { const a = L[1 - f.lado].acao; x = 1; y = f.digita > 0 ? 1 : a && a !== ENTRA ? f.lado ? 1 : -1 : 0; if (y && !f.digita) x = 0; }
    else if (mouseX >= 0) { const k = esc / dprAtual, a = mouseX - caixaX - f.x * k, b = mouseY - caixaY - (f.pe - 20) * k, m = Math.abs(a) + Math.abs(b); if (m > 30) { x = Math.abs(a) > m * .3 ? Math.sign(a) : 0; y = Math.abs(b) > m * .3 ? Math.sign(b) : 0; } }
    /* Para olhar de lado a cabeça se desloca um pixel e mal tomba. */
    if (cena === 'inicio' && f.lado) x = -x;
    /* Quem muda o olhar de lugar costuma piscar no caminho. */
    if ((x !== o[0] || y !== o[1]) && !calmo && f.pisca > .25 && T - f.ultPisca > 1.4 && Math.random() < .7) f.pisca = .01;
    o[0] = x; o[1] = y; if (f.acao === PARADO && !calmo) { f.ex[3] += x * .6; f.ex[5] += x * .3; f.ex[4] += y * .5; }
  }

  /* Liga e desliga um surto: dura cerca de 'dura' segundos e volta depois de cerca de 'folga'. surto0 guarda quanto durou, para a trilha começar do início. */
  function surto(f, dt, dura, folga) { if ((f.surtoT -= dt) <= 0) { f.emSurto = !f.emSurto; f.surtoT = f.surto0 = f.emSurto ? dura * (.85 + Math.random() * .3) : folga * (.7 + Math.random() * .6); } return f.emSurto; }
  /* Parado também conta a partida: a postura muda quando alguém está por um fio. */
  function parado(f, dt) {
    const v = T + f.fase, ex = f.ex, [fr, ar, bal, pulo] = RITMO[f.nj];
    if (f.digita > 0) { f.digita -= dt; f.q = f.mao ? Q.teclaA : Q.teclaB; f.pressa = 2.4; f.ex[2] = f.mao ? .8 : -.4; return; }
    switch (f.postura) {
      /* Medo vem em ondas: treme um pouco, segura o susto respirando curto, treme de novo. */
      case 'treme': if (surto(f, dt, .7, 1.8)) { f.q = roda(TR.treme, f.surto0 - f.surtoT); f.pressa = 3; pinga(f, dt, .3, LAGRIMA); } else { f.q = Q.tremeA; f.pressa = 1.6; ex[1] = -Math.sin(v * 5.5); ex[16] = ex[20] = Math.sin(v * 5.5 - 1) * .8; } return;
      /* Bufa no ritmo da respiração: a fumaça sai quando ele solta o ar. */
      case 'bufa': { f.q = roda(TR.bufaLenta, v); f.pressa = 1.4; const solta2 = v % .92 >= .46; if (solta2 && !f.bufou) { solta(f.x - 9, f.pe - 26, -26, -16, .5, FUMACA, 0); solta(f.x + 9, f.pe - 26, 26, -16, .5, FUMACA, 0); } f.bufou = solta2; return; }
      case 'sereno': f.q = roda(TR.medita, v); f.dy = -5 + Math.sin(v * 1.8) * 3; return;
      case 'prende': f.q = roda(TR.prende, v); return;
      /* Quase ganhando: dança um compasso, para e respira, dança de novo. */
      case 'danca': if (surto(f, dt, 1.56, 2.4)) { const u = f.surto0 - f.surtoT; f.q = roda(TR.danca, u); f.pressa = 1.9; f.dx = Math.sin(u * 9.2) * 4; f.dy = -quica(u * 9.2) * 4; return; } break;
      case 'murcha': f.q = roda(TR.murcha, v); return;
      case 'pronto': f.q = roda(TR.guarda, v); f.pressa = 1.9; f.dy = -quica(v * 8.7) * 2.5; f.dx = Math.sin(v * 2.4) * 2.5; return;
    }
    if (f.gesto) { f.gestoT += dt; if (f.gestoT < f.fimGesto) { f.q = roda(f.gesto, f.gesto === TR.mala ? Math.min(f.gestoT, TAU * (lances(f) + 1) - .01) : f.gestoT); f.pressa = f.pressaG || 1.6; f.objeto = f.objetoG || 0; if (f.objeto === 3) f.dy = -quica(f.gestoT * 7.85) * 8; else if (f.objeto === 4) { f.dy = -arco(f.gestoT, .04, .34) * 6; f.objeto = 0; } else if (f.objeto === 5) { f.sx = f.gestoT < .07 || f.gestoT > 1.11 && f.gestoT < 1.25 ? .5 : 1; f.objeto = 0; } return; } f.gesto = null; }
    else if ((f.espera -= dt) <= 0) { f.espera = 3 + Math.random() * 4; const n = Math.random(), g = vez === f.lado && n < .55 ? PENSA : n < .2 ? OLHA[f.lado] : GESTOS[f.nj][Math.random() * GESTOS[f.nj].length | 0]; f.gestoT = 0; f.gesto = g[0]; f.fimGesto = g[1]; f.pressaG = g[2]; f.objetoG = g[3] || 0; if (f.objetoG === 1) f.malas = tresLetras(); }
    /* Respira, balança e troca o peso de uma perna para a outra. A cabeça e as mãos seguem com atraso. */
    if ((f.trocaPeso -= dt) <= 0) { f.trocaPeso = 2.8 + Math.random() * 3.5; f.peso = f.peso ? 0 : Math.random() < .5 ? 1 : -1; }
    /* Um pixel de fôlego no tronco; cabeça e mãos vão junto, um pouco depois. A cabeça quase não tomba: tombar entorta o cabelo. */
    f.q = Q.parado0; ex[1] = -Math.sin(v * fr) * ar; ex[0] = Math.max(0, Math.sin(v * fr + 2.6)) * .8; ex[2] = Math.sin(v * fr * .5) * bal + f.peso * 1.2; ex[3] = Math.sin(v * fr * .5 - .9) * .5; ex[4] = Math.sin(v * fr - .8) * .8; ex[5] = -f.peso * .6; ex[16] = Math.sin(v * fr - 1.2) * 1.1; ex[20] = Math.sin(v * fr - 1.7) * 1.1; ex[15] = Math.sin(v * fr * .5 - 1) * .8; ex[19] = Math.sin(v * fr * .5 - 1.4) * .8; ex[12] = Math.sin(v * fr * 1.6); ex[10] = Math.sin(v * 1.3) * .8; if (f.peso > 0) ex[6] = 1; else if (f.peso) ex[8] = -1;
    if (pulo) f.dy = -quica(v * fr * .5) * pulo;
  }
  /* Cada comemoração tem a sua batida, no tempo do movimento. 'e' conta os acontecimentos: só toca quando ele avança. */
  const BATIDAS = [[0, 'chocalho', .55], [.17, 'chocalho', .45], [.34, 'chocalho', .55], [.51, 'chocalho', .45], [.72, 'palma', .8], [.96, 'palma', .8], [1.2, 'pandeiro', .75]];
  function toque(f, e, nome, g = .8, taxa = 1) { if (e <= f.festaN) return; f.festaN = e; if (cena !== 'inicio' && !calmo) Som.tocar(nome, g, 0, taxa); }
  function festejar(f, t) {
    let q;
    switch (f.festa) {
      case 0: if (t >= .12) toque(f, Math.floor((t - .12) / .56), 'cama', .8, Math.floor((t - .12) / .56) % 3 === 2 ? 1.12 : 1);   // pulo: a cama elástica em cada salto, mais aguda no salto com cambalhota
        q = t % 1.68; { const k = q % .56, alto = q > 1.12; f.q = k < .12 ? Q.agacha : k < .5 ? alto ? Q.bola : Q.noAr : Q.aterra; f.dy = -arco(k, .12, .52) * (alto ? 27 : 18); f.quarto = alto && k > .16 && k < .48 ? 3 - ((k - .16) / .32 * 4 | 0) & 3 : 0; } break;
      case 1: toque(f, Math.floor(t * 1.7), 'giro', .75); girar(f, t * 1.7); f.dy = -quica(t * 5.3) * 13; break;
      case 2: { const c = Math.floor(t / 1.56), u = t % 1.56; let n = -1; for (let k = 0; k < BATIDAS.length; k++) if (u >= BATIDAS[k][0]) n = k; if (n >= 0) toque(f, c * 7 + n, BATIDAS[n][1], BATIDAS[n][2]); }   // dança: chocalho nos passos, palmas, pandeiro no fim
        f.q = roda(TR.danca, t); f.dx = Math.sin(t * 9.2) * 9; f.dy = -quica(t * 9.2) * 5; f.esp = t % 3.12 > 1.56; break;
      case 3: q = t % 1.3; if (q >= .16) toque(f, Math.floor(t / 1.3) * 2 + (q >= .62 ? 1 : 0), q >= .62 ? 'pouso' : 'salto', q >= .62 ? .6 : .8);   // mortal: zunido na virada, baque no chão
        if (q < .16) f.q = Q.agacha; else if (q < .62) { f.q = Q.bola; f.quarto = 3 - ((q - .16) / .46 * 8 | 0) & 3; f.dy = -arco(q, .16, .62) * 32; break; } else f.q = q < .76 ? Q.aterra : Q.viva1; f.quarto = 0; if (q > .62 && !f.solto) { f.solto = true; poeira(f, 5); } if (q < .1) f.solto = false; break;
      case 4: toque(f, Math.floor(t / .3), 'tenis', .4, Math.floor(t / .3) & 1 ? 1.08 : .96); q = t % 3.2; f.q = roda(TR.lua, t);   // deslize: o tênis chia a cada passo para trás f.esp = q > 1.6; f.dx = (q > 1.6 ? 3.2 - q : q) / 1.6 * -32 + 16; break;
      case 5: toque(f, 0, 'apito', .8); f.q = roda(TR.forca, t);   // gigante: o apito sobe enquanto ele cresce f.sx = f.sy = t < .56 && (t * 14 | 0) & 1 ? 1 : 1.42 + Math.sin(t * 9) * .06; break;
    }
  }
  /* De vez em quando o mascote dá uma corrida em volta do dono. */
  function mascoteCorre(f, dt) { if (!f.temMascote || calmo) { f.bx = 0; return; } if (f.corre > 0) { f.corre = Math.max(0, f.corre - dt); if (f.acao) f.corre = Math.min(f.corre, .3); const q = 1 - f.corre / 1.5; f.bx = -Math.sin(Math.min(1, q) * 3.14) * Math.min(38, lado ? Math.round(W * .25) - 4 : W - 24); } else { f.bx = 0; if (f.acao === PARADO && (f.corridaT -= dt) <= 0) { f.corridaT = 10 + Math.random() * 10; f.corre = 1.5; } } }

  // ---------- desenho
  function carimbar(f, r, x, y) {
    if (f.quarto) {                                          // quartos de volta exatos: o pixel continua inteiro
      const n = f.quarto, cs = n === 2 ? -1 : 0, sn = n === 1 ? 1 : n === 3 ? -1 : 0, voo = f.acao !== DERROTA && f.acao !== 16; g.setTransform(cs, sn, -sn, cs, x | 0, (voo ? y - 16 : y - 9) | 0); g.drawImage(r.cv, -CW / 2, voo ? -36 : -33); g.setTransform(1, 0, 0, 1, 0, 0); return;
    }
    const sx = f.sx, sy = f.sy, w = Math.round(CW * sx), h = Math.round(CH * sy);
    if (f.esp) g.setTransform(-1, 0, 0, 1, (x | 0) * 2, 0);
    if (w === CW && h === CH) g.drawImage(r.cv, (x | 0) - CW / 2, (y | 0) - CH + 1); else g.drawImage(r.cv, (x | 0) - (w >> 1), (y | 0) + 1 - h, w, h);
    if (f.esp) g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function sombra(cx, y, w, telaX = cx) { g.fillStyle = cena === 'inicio' ? TONS[g.canvas === espelho ? 1 : 0][1] : cena === 'atelie' ? TONS[0][1] : CAMPO_DE[campoEm(telaX, y)][1]; g.fillRect(cx - (w >> 1) + 2, y - 1, w - 4, 3); g.fillRect(cx - (w >> 1), y, w, 1); }
  function desenharLutador(f, i) {
    if (!f.on) return; const r = R[i], largo = W >= 54, cx = (f.temMascote ? f.x - (largo ? 7 : 6) : f.x) | 0, x = cx + f.dx * folga, y = f.pe + f.dy, lado = f.esp ? -1 : 1;
    const altura = f.dy - f.solo, sx = (cx + f.dx * folga * .9) | 0; sombra(sx, f.pe + f.solo | 0, f.quarto === 3 && altura > -4 ? 30 : Math.max(8, 20 + altura * .5 | 0) + (f.sx > 1.3 ? 8 : 0), lado && espelhado(f) ? 2 * f.x - sx : sx);
    /* Rápido demais para o olho: o corpo deixa dois rastros. Só no arremesso, no voo e na queda do alto; num pulinho eles borram o desenho.
       Quem acaba de entrar começa sem histórico, para o rastro não nascer onde ele estava antes. */
    const { gx, gy } = r; if (r.novo) { r.novo = false; gx.fill(x); gy.fill(y); }
    if (!calmo && f.acao && (Math.abs(r.vx) > 150 || Math.abs(r.vy) > 300 && (f.acao === ENTRA || f.acao === ATACA))) { g.globalAlpha = .16; carimbar(f, r, gx[5], gy[5]); g.globalAlpha = .32; carimbar(f, r, gx[2], gy[2]); g.globalAlpha = 1; } for (let k = NG - 1; k > 0; k--) { gx[k] = gx[k - 1]; gy[k] = gy[k - 1]; } gx[0] = x; gy[0] = y;
    const mx = x + (r.mx - CW / 2) * lado, my = y + r.my - CH + 1;
    if (f.item === 5 && !f.quarto) coisa(5, x + lado * (f.q === Q.desce ? 17 : 2), f.q === Q.desce ? y - 8 : y + Math.min(r.my, r.ny) - CH - 5);
    const atras = f.item >= 0 && f.item !== 5 && (f.q === Q.arma2 || f.q === Q.arma1 || f.esp); if (atras && !f.quarto) coisa(f.item, mx - 4 * lado, my - 6);
    carimbar(f, r, x, y);
    /* O rastro da mão em golpes largos. */
    const { rx: ax, ry: ay } = r; for (let k = NG - 1; k > 0; k--) { ax[k] = ax[k - 1]; ay[k] = ay[k - 1]; } ax[0] = r.mx; ay[0] = r.my;
    if (!calmo && !f.quarto && (f.acao === ATACA || f.gesto === TR.soco) && Math.abs(ax[0] - ax[3]) + Math.abs(ay[0] - ay[3]) > 9) { g.fillStyle = '#fff6dc'; for (let k = 0; k < 4; k++) { const n = 6, l = 4 - k; for (let u = 0; u < n; u++) g.fillRect(x + (ax[k] + (ax[k + 1] - ax[k]) * u / n - CW / 2) * lado - (l >> 1) | 0, y + ay[k] + (ay[k + 1] - ay[k]) * u / n - CH + 1 | 0, l, l); } }
    if (f.item >= 0 && f.item !== 5 && !f.quarto && !atras) coisa(f.item, mx + 4 * lado, my - 3);
    if (f.objeto === 1) malabares(f, r, x, y, lado);
    else if (f.objeto === 2) { g.drawImage(FX.golpe[8], x + 1 | 0, y - 17 | 0); r.onde[0] = x + 7; r.onde[1] = y - 12; }
    /* O que vai na mão aparece e some numa nuvenzinha, como mágica de desenho animado, em vez de piscar. */
    if (f.objeto !== r.obj) { const o = f.objeto === 1 || f.objeto === 2 ? f.objeto : r.obj; if ((o === 1 || o === 2) && !calmo) { if (f.objeto === 1) malabares(f, r, x, y, lado); for (let k = 0; k < (o === 1 ? 3 : 1); k++) for (let n = 0; n < 2; n++) solta(r.onde[k * 2] + az(-3, 3), r.onde[k * 2 + 1] + az(-3, 2), az(-16, 16), az(-18, -4), az(.18, .28), VAPOR, 0); } r.obj = f.objeto; }
    const hx = (r.hx - CW / 2) * lado, hy = r.hy - CH + 1;
    if (f.mancha > 0 && !f.quarto && f.sx === 1) { const b = FX.mancha[f.tipoMancha]; g.drawImage(b, (x + hx | 0) - 6 + (f.mancha < .8 ? 1 : 0), (y + hy | 0) - 4 + (f.mancha < .8 ? 3 : 0)); }
    if (f.temMascote) desenharMascote(f, i, largo ? f.x + 15 : W - 11);
    if (f.tonto > 0 && (f.t > .75 && !f.quarto || f.acao === DERROTA && f.t > 1 || calmo)) for (let k = 0; k < 3; k++) { const a = T * 7 + k * 2.09, cai = f.quarto === 3, sx = cai ? x - 10 : x + hx, sy = cai ? f.pe - 21 : y + hy - 12; g.drawImage(FX.estrela[k & 1], sx + Math.cos(a) * (cai ? 9 : 11) - 4 | 0, sy + Math.sin(a) * 3 | 0); }
  }
  /* Malabarismo em cascata com três letras do jogo. Os arremessos se alternam entre as mãos a cada TAU segundos, a partir do segundo
     TAU do gesto; cada letra voa de uma mão para a outra num arco e fica um instante na mão antes de subir de novo. Começa com
     duas letras na mão da frente e uma na de trás; perto do fim os arremessos param e as letras assentam nas mãos.
     A letra fica dentro da mão, não em cima dela: segurada na altura da barriga, ela não tampa o rosto.
     Na tela de título o oponente é desenhado espelhado: a letra vai espelhada de antemão, para chegar à tela do lado certo. */
  const TAU = .2, VOO = 3 * TAU - .12, ALTO = 24, PLACA = [['#3fa34d', '#74cd7c', '#2b7440', '#ffffff'], ['#f2b632', '#ffdf86', '#c4861d', CONTORNO], ['#fff6dc', '#ffffff', '#d9c79c', CONTORNO]], placas = new Map();
  const lances = f => Math.floor((f.fimGesto - TAU - .45) / TAU);
  const tresLetras = () => { let s = ''; while (s.length < 3) { const c = String.fromCharCode(97 + Math.random() * 26 | 0); if (!s.includes(c)) s += c; } return s; };
  function placa(ch, i, virar) {
    const chave = ch + i + (virar ? '<' : ''); let c = placas.get(chave); if (c) return c;
    c = novaTela(9, 11); const k = c.getContext('2d', { willReadFrequently: true }), [cor, luz, base, letra] = PLACA[i];
    k.fillStyle = cor; k.fillRect(1, 1, 7, 9); k.fillStyle = luz; k.fillRect(1, 1, 7, 1); k.fillStyle = base; k.fillRect(1, 9, 7, 1); glifo(k, ch, 2, 2, letra); contornar(k, 9, 11);
    if (virar) { const d = novaTela(9, 11), m = d.getContext('2d'); m.setTransform(-1, 0, 0, 1, 9, 0); m.drawImage(c, 0, 0); c = d; }
    placas.set(chave, c); return c;
  }
  function malabares(f, r, x, y, lado) {
    const t = f.gestoT - TAU, fim = lances(f), virar = g.canvas === espelho, mao = [[x + (r.mx - CW / 2) * lado, y + r.my - CH + 1], [x + (r.nx - CW / 2) * lado, y + r.ny - CH + 1]], cheia = [0, 0];
    for (let k = 0; k < 3; k++) {
      let n = -1; for (let m = k; m < fim && TAU * m <= t; m += 3) n = m;
      let px, py, h = k & 1;
      if (n >= 0) { const u = (t - TAU * n) / VOO, de = n & 1; h = de ^ 1; if (u < 1) { const [ax, ay] = mao[de], [bx, by] = mao[h]; px = ax + (bx - ax) * u; py = ay + (by - ay) * u - 4 * ALTO * u * (1 - u); } }
      if (px === undefined) { const s = cheia[h]++; px = mao[h][0] - s * 3 * lado; py = mao[h][1] - s * 2; }
      g.drawImage(placa(f.malas[k], k, virar), px - 4 | 0, py - 6 | 0); r.onde[k * 2] = px; r.onde[k * 2 + 1] = py - 1;
    }
  }
  /* O que está na mão, centrado nela. */
  function coisa(n, x, y) { const b = n === 0 ? letra(palavra[0] || 'a') : FX.golpe[n]; if (b) g.drawImage(b, x - b.width / 2 | 0, y - b.height / 2 | 0); }
  /* O mascote tem humor próprio: comemora, se encolhe quando o dono apanha, abana o rabo, corre em volta e entra correndo. */
  function desenharMascote(f, i, mx) {
    let n = 0, dy = 0, dx = 0, vira = false; const v = T + f.fase * 3, a = f.acao;
    if (calmo) n = a === FESTA ? 4 : a === DERROTA ? 5 : 0;
    else if (a === ENTRA) { const q = Math.max(0, 1 - f.t / .8); if (q > 0) { n = 6 + ((f.t * 14 | 0) & 1); const fora = cena === 'inicio'; dx = fora ? -q * (mx + 16) : q * (W - mx + 16); dy = -((f.t * 14 | 0) & 1) * 2; vira = !fora; } }
    else if (f.corre > 0) { n = 6 + ((v * 15 | 0) & 1); dx = f.bx; dy = -quica(v * 15) * 4; vira = f.corre > .75; }
    else if (a === FESTA || a === CURA || a === 18) { const q = quica(v * 8); dy = -q * 11; n = q > .35 ? 4 : 5; }
    else if (a === APANHA || a === CHOCA || a === 12) { n = 5; dx = (v * 24 | 0) & 1; }
    else if (a === DERROTA) n = f.t < .6 ? 5 : v % 2 < 1 ? 1 : 3;
    else if (a === ATACA && f.t > .3) { const q = quica(v * 10); n = 4; dy = -q * 7; }
    else {                                                   // à toa: respira e, de vez em quando, pisca, abana o rabo ou dá um pulinho, sem hora marcada
      if (!f.mEv && (f.mProx -= passoT) <= 0) { const s = Math.random(); f.mEv = s < .45 ? 3 : s < .82 ? 2 : 4; f.mT = f.mT0 = f.mEv === 3 ? .13 : f.mEv === 2 ? .8 + Math.random() * .7 : .46; }
      if (f.mEv && (f.mT -= passoT) <= 0) { f.mEv = 0; f.mProx = 1.4 + Math.random() * 3.6; }
      const q = f.mEv ? 1 - f.mT / f.mT0 : 0; n = f.mEv === 3 ? 3 : f.mEv === 2 ? ((q * f.mT0 * 9 | 0) & 1 ? 2 : 0) : f.mEv === 4 ? q < .17 || q > .9 ? 5 : 4 : v % 1.5 < .75 ? 0 : 1;
      if (f.mEv === 4) dy = -arco(q, .17, .9) * 6;
    }
    const px0 = mx + dx | 0; sombra(px0, f.pe, 14 + dy * .5 | 0); if (vira) g.setTransform(-1, 0, 0, 1, px0 * 2, 0); g.drawImage(masc[i], n * MW, 0, MW, MH, px0 - 10, f.pe + 1 - MH + dy | 0, MW, MH); if (vira) g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function desenharBalao(f, i) {
    if (!f.on || f.balao <= 0) return;
    const b = bmpEmoji[f.emoji] ??= spriteEmoji(f.emoji), q = 1.9 - f.balao, e = calmo ? 1 : q < .1 ? q * 12 : q < .2 ? 1.2 - (q - .1) * 2 : f.balao < .12 ? f.balao * 8 : 1, w = BW * e | 0, h = BH * e | 0;
    const x = (cena === 'inicio' || lado) && i ? f.x - 13 : Math.min(W - 11, f.x + 13), y = Math.max(BH + 1, f.pe - 24 + (calmo ? 0 : Math.sin(T * 6) * 1.5));
    g.drawImage(b, x - (w >> 1) | 0, y - h | 0, w, h);
  }
  const bmpEmoji = [];

  /* Corações: batem quando restam poucos; o perdido pisca, trinca e cai em dois; o ganho salta. */
  function desenharVidas(i) {
    const n = vidaMax, passo = Math.min(9, (W - 2) / 5 | 0), x0 = L[i].x - (passo * 5 + 2 >> 1) | 0; if (!n) return; const bate = !calmo && vida[i] && vida[i] <= 2 ? T % .9 : 9, grande = bate < .1 || bate > .2 && bate < .3;
    for (let k = 0; k < n; k++) {
      const x = x0 + passo * (k % 5), y = L[i].topoVidas + (k / 5 | 0) * 8;
      if (k === vida[i] && quebra[i] > 0) {
        const q = 1 - quebra[i]; if (q < .12) { g.drawImage(FX.claro, x, y - 1); continue; } if (q < .38) { g.drawImage(FX.trincado, x + ((q * 40 | 0) & 1), y); continue; }
        const u = (q - .38) / .62; g.drawImage(FX.vazio, x, y); if (u < .7 || (T * 24 | 0) & 1) { g.drawImage(FX.meio[0], x - u * 8 | 0, y + u * u * 26 - u * 8 | 0); g.drawImage(FX.meio[1], x + 4 + u * 8 | 0, y + u * u * 26 - u * 8 | 0); } continue;
      }
      if (k >= vida[i]) { g.drawImage(FX.vazio, x, y); continue; }
      if (k === vida[i] - 1 && ganha[i] > 0) { const q = 1 - ganha[i]; if (q < .5) g.drawImage(q < .1 || q > .3 ? FX.cheio : FX.claro, x - 1, y - 1 - Math.sin(q * 6.28) * 5 | 0); else g.drawImage(FX.coracao, x, y); continue; }
      if (grande) g.drawImage(FX.cheio, x - 1, y - 1); else g.drawImage(FX.coracao, x, y);
    }
  }

  function quadro(agora) {
    if (!visivel || !rodando) { rodando = false; return; }
    const ini = medida ? performance.now() : 0;
    let dt = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora;
    if (congela > 0) { congela -= dt; dt = 0; }
    T += dt; passoT = dt; if (tremor > 0) tremor -= dt; if (powT > 0) powT -= dt; if (raioT > 0) raioT -= dt; if (clarao > 0) clarao -= dt; if (ondaT > 0) ondaT -= dt; if (cena === 'inicio' && !calmo) teatro(dt);
    let ativo = tremor > 0 || powT > 0 || raioT > 0 || congela > 0 || ondaT > 0;

    for (let i = 0; i < 2; i++) { if (L[i].on) { mover(L[i], dt); mirar(L[i]); animar(L[i], i, dt); if (L[i].acao && !(calmo && L[i].dur > 99) || L[i].postura && !calmo || L[i].balao > 0 || L[i].mancha > 0) ativo = true; } if (quebra[i] > 0) { quebra[i] = Math.max(0, quebra[i] - dt * 1.4); ativo = true; } if (ganha[i] > 0) { ganha[i] = Math.max(0, ganha[i] - dt * 1.6); ativo = true; } }
    if (choqueT > 0) { choqueT -= dt; ativo = true; if (choqueT <= 0) { const y = (L[0].pe + L[1].pe - 36) / 2; powT = .6; powX = W / 2; powY = y; powI = 4; estouro(W / 2, y, 14, ESTRELA); ondaT = .28; ondaX = W / 2; ondaY = y; Som.pancada(0); Som.pancada(5); if (!calmo) { tremor = .3; congela = .1; clarao = .07; } if (choqueCura >= 0) L[choqueCura].prox = CURA; if (aoBater) { const f = aoBater; aoBater = null; f(); } } }

    const ox = tremor > 0 && !calmo ? (Math.random() * 3 | 0) - 1 : 0, oy = tremor > 0 && !calmo ? (Math.random() * 3 | 0) - 1 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); pintarCampos();
    if (vidaMax) { desenharVidas(0); desenharVidas(1); }
    /* Quem ataca passa na frente. */
    const frente = L[1].acao === ATACA ? 1 : 0, um = i => i ? L[1].on && lutadorEspelhado(L[1]) : desenharLutador(L[0], 0); if (cena === 'inicio') { um(0); um(1); } else if (lado) { um(1 - frente); um(frente); } else desenharLutador(L[1 - frente], 1 - frente); if (!lado && cena !== 'inicio') desenharLutador(L[frente], frente);

    // projéteis em arco
    for (let i = 0; i < NT; i++) {
      if (tk[i] < 0) continue; ativo = true; tt[i] += dt; const q = tt[i] / td[i]; if (q < 0) continue;
      if (q >= 1) { const a = talvo[i], fim = tfim[i], tipo = tk[i]; tk[i] = -1; if (fim === 1) bater(a, tipo); else if (!fim) { estouro(tx1[i], ty1[i], 2, ESTRELA); if (cena !== 'inicio') Som.ping(i); if (L[a].acao === PARADO) { L[a].gesto = TR.nao; L[a].gestoT = 0; L[a].fimGesto = .4; L[a].pressaG = 2.6; L[a].objetoG = 0; } } continue; }
      const b = tbmp[i], e = tk[i] === 5 ? q * q : q, x = tx0[i] + (tx1[i] - tx0[i]) * e + Math.sin(q * 3.14) * talto[i], y = ty0[i] + (ty1[i] - ty0[i]) * e - Math.sin(q * 3.14) * tsobe[i];
      // rastro: as últimas posições, em quadrados que diminuem
      g.fillStyle = TRILHA[tk[i]]; for (let k = RASTRO - 1; k > 0; k--) { const j = i * RASTRO + k; rx[j] = rx[j - 1]; ry[j] = ry[j - 1]; const w = 6 - k; if (!calmo) g.fillRect((rx[j] | 0) - (w >> 1), (ry[j] | 0) - (w >> 1), w, w); } rx[i * RASTRO] = x; ry[i * RASTRO] = y;
      if (tk[i] === 5) g.drawImage(b, x - b.width / 2 | 0, y - b.height / 2 | 0);
      else { const n = ((q * 8 | 0) + i) & 3, cs = n === 0 ? 1 : n === 2 ? -1 : 0, sn = (n === 1 ? 1 : n === 3 ? -1 : 0) * (talvo[i] ? 1 : -1); g.setTransform(cs, sn, -sn, cs, x | 0, y | 0); g.drawImage(b, -(b.width >> 1), -(b.height >> 1)); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    if (ondaT > 0 && !calmo) { const b = FX.onda[Math.min(4, (1 - ondaT / .28) * 5 | 0)]; if (b) g.drawImage(b, ondaX - 22 | 0, ondaY - 22 | 0); }
    if (raioT > 0 && (raioT > .24 || (raioT * 30 | 0) & 1)) g.drawImage(FX.raio, raioX - 12 | 0, raioY - 100);

    // partículas
    for (let i = 0; i < NP; i++) {
      if (pt[i] >= pd[i]) continue; ativo = true; pt[i] += dt; pvy[i] += pg[i] * dt; px[i] += pvx[i] * dt; py[i] += pvy[i] * dt;
      const q = pt[i] / pd[i], k = pk[i]; let b;
      if (k === POEIRA) b = FX.fumaca[q < .2 ? 0 : q < .6 ? 1 : 0]; else if (k === VAPOR) b = FX.fumaca[4]; else if (k === FUMACA) b = FX.fumaca[q < .3 ? 1 : q < .6 ? 2 : q < .85 ? 1 : 0]; else if (k === ESTRELA) b = FX.estrela[(q * 8 | 0) & 1]; else if (k === CORACAO) b = FX.coracao; else if (k === GOTA) b = FX.gota[0]; else if (k === LAGRIMA) b = FX.gota[1]; else if (k >= COISA) b = FX.golpe[k - COISA]; else b = FX.papel[(k - PAPEL) % 6];
      if (q > .75 && (T * 24 | 0) & 1) continue; if (k >= COISA) { const n = (q * 8 | 0) & 3; g.setTransform(n === 0 ? 1 : n === 2 ? -1 : 0, n === 1 ? 1 : n === 3 ? -1 : 0, n === 1 ? -1 : n === 3 ? 1 : 0, n === 0 ? 1 : n === 2 ? -1 : 0, px[i] | 0, py[i] | 0); g.drawImage(b, -(b.width >> 1), -(b.height >> 1)); g.setTransform(1, 0, 0, 1, 0, 0); continue; }
      g.drawImage(b, px[i] - (b.width >> 1) | 0, py[i] - (b.height >> 1) | 0);
    }
    desenharBalao(L[1], 1); desenharBalao(L[0], 0);
    if (powT > 0) { if (!FX.pow.length) criarTextos(); const b = FX.pow[powI], e = powT > .46 ? .6 : powT > .38 ? 1.15 : .9, w = b.width * e | 0, h = b.height * e | 0; g.drawImage(b, powX - w / 2 | 0, powY - h / 2 | 0, w, h); }

    if (ox || oy) g.drawImage(cv, ox, oy);

    if (medida && medida.n < medida.cpu.length) { medida.cpu[medida.n] = performance.now() - ini; medida.em[medida.n++] = agora; }
    // Em repouso a cena anda a 30 quadros por segundo; em ação, na taxa da tela.
    if (calmo && !ativo) { rodando = false; return; }
    if (ativo || (medida && medida.cheio)) requestAnimationFrame(quadro); else setTimeout(pedir, 26);
  }
  /* Na tela inicial, de tempos em tempos um provoca e o outro responde. */
  let cenaT = 5;
  function teatro(dt) {
    for (let i = 0; i < 2; i++) { const f = L[i]; if (f.agenda > 0 && (f.agenda -= dt) <= 0 && f.on && f.acao === PARADO) { agir(i, f.agendada); if (f.agendada === PALPITE) continue; f.emoji = f.jeito.reage.eleAcertou[1]; f.balao = 1.6; } }
    if ((cenaT -= dt) > 0 || !L[0].on || !L[1].on || L[0].acao || L[1].acao) return; cenaT = 4 + Math.random() * 4; const i = Math.random() * 2 | 0, a = L[i], o = L[1 - i];
    if (Math.random() < .25) { agir(i, PALPITE); o.agenda = .5; o.agendada = PALPITE; return; }
    agir(i, REAGE[a.jeito.reage.acertei[0]]); a.emoji = a.jeito.reage.acertei[1]; a.balao = 1.6; o.agenda = 1.1; o.agendada = REAGE[o.jeito.reage.eleAcertou[0]];
  }
  const pedir = () => requestAnimationFrame(quadro);
  function acordar() { if (!rodando && visivel && g) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }

  /* Pixel sempre inteiro. Na partida, a coluna tem duas metades iguais, uma por jogador: nome, vidas e personagem. */
  function medirTela() {
    const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
    const chaveTela = [cena, vidaMax > 5, r.width, r.height, r.left, r.top, window.devicePixelRatio].join(); if (g && chaveTela === telaVista) return acordar(); telaVista = chaveTela;
    const linhaNome = r.width > 340 ? 50 : r.width > 217 ? 38 : 26, vd = cena === 'luta' ? vidaMax > 5 ? 18 : 10 : 0;
    const dpr = Math.min(3, window.devicePixelRatio || 1), so = cena === 'atelie', luta = cena === 'luta', titulo = cena === 'inicio'; lado = luta && r.width > r.height * 1.25;
    const c = titulo ? Math.min(r.width / (r.width < 760 ? 120 : 213), r.height / 98) : so ? Math.min(r.width / 42, r.height / 50) : lado ? Math.min(r.width / 112, (r.height - linhaNome) / (vd + 50)) : Math.min(r.width / (r.width > 217 ? 56 : 31), (r.height / 2 - linhaNome) / (vd + 45));
    esc = Math.max(1, Math.floor(c * dpr));
    const w = Math.ceil(r.width * dpr / esc), h = Math.ceil(r.height * dpr / esc);
    if (w !== W || h !== H || !g) { W = w; H = h; cv.width = W; cv.height = H; g = cv.getContext('2d', { alpha: false }); g.imageSmoothingEnabled = false; g.fillStyle = FUNDO; g.fillRect(0, 0, W, H); }
    folga = Math.min(1, Math.max(.15, (W - 30) / 20));
    dprAtual = dpr; caixaX = r.left; caixaY = r.top; const px = esc / dpr, nome = luta ? Math.ceil(linhaNome / px) : 0, meio = H + 1 >> 1, a = L[0], b = L[1];
    a.x = b.x = W >> 1;
    if (so) a.pe = Math.min(H - 3, 46 + (H - 50) * .2 | 0);
    else if (luta && lado) { a.x = Math.round(W * .25); b.x = W - a.x; a.pe = b.pe = H - 4; a.topoVidas = b.topoVidas = nome; if (espelho?.width !== W * 2 || espelho.height !== H) { espelho = novaTela(W * 2, H); espelho.getContext('2d').imageSmoothingEnabled = false; } }
    else if (luta) { b.topoVidas = nome; b.pe = meio - 4; a.pe = H - 4; a.topoVidas = meio + nome; }
    else { const pe = Math.max(170, Math.min(380, r.height * .35));   // o mesmo --chao do estilo.css
      a.pe = b.pe = H - Math.round(pe / px) - 7; a.x = Math.round(Math.max(28, W * .15)); b.x = W - a.x; montarTitulo(); }
    placaB = nome + vd; placaA = a.topoVidas + vd; divisa = lado ? H : b.pe + 4; cv.parentElement.classList.toggle('lado', lado); if (luta || so) montarCampos();
    cv.parentElement.style.setProperty('--meio', meio * px + 'px');
    acordar();
  }
  function posturas() {
    const fio = cena === 'luta' && vidaMax ? 2 : 0; 
    for (let i = 0; i < 2; i++) { const meu = vida[i], dele = vida[1 - i]; L[i].postura = meu > 0 && meu <= fio ? L[i].jeito.postura[0] : dele > 0 && dele <= fio ? L[i].jeito.postura[1] : ''; }
  }
  function curar(i) { agir(i, CURA); if (!calmo) for (let k = 0; k < 7; k++) solta(L[i].x + az(-12, 12), L[i].pe - az(10, 34), az(-6, 6), az(-34, -14), az(.6, 1.1), CORACAO, 0); }

  return {
    /* Os estouros dos golpes usam a fonte da página, então são desenhados depois que ela chega. */
    preparar() { if (!FX.pow.length) criarTextos(); },
    iniciar(canvas) {
      cv = canvas; criarEfeitos();
      const mq = matchMedia('(prefers-reduced-motion: reduce)'); calmo = mq.matches; mq.addEventListener('change', () => { calmo = mq.matches; acordar(); });
      new ResizeObserver(medirTela).observe(cv); addEventListener('pointermove', e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });
      document.addEventListener('visibilitychange', () => { visivel = !document.hidden; acordar(); });
      medirTela();
    },
    cena(n) { cena = n; L[1].on = n !== 'atelie' && L[1].cod !== '0'; vez = -1; cenaT = 4; for (const f of L) { f.acao = PARADO; f.tonto = 0; f.quarto = 0; f.esp = false; f.gesto = null; f.postura = ''; f.prox = 0; f.balao = 0; f.mancha = 0; f.agenda = 0; f.digita = 0; f.ot = 1; f.junto = f.quaseBateu = f.posou = false; f.corre = 0; } tk.fill(-1); pt.set(pd); powT = 0; choqueT = 0; aoBater = null; R[0].novo = R[1].novo = true; if (n !== 'luta') vidaMax = 0; medirTela(); }, glifo,
    lutador(i, cod, entrar) {
      const f = L[i], a = lerAvatar(cod); f.cod = cod; f.on = true; vestirLutador(i, cod);
      f.golpe = a[CAMPO.golpe]; f.festa = a[CAMPO.festa]; f.nj = a[CAMPO.jeito]; f.jeito = TEMPERAMENTOS[f.nj]; f.voz = a[CAMPO.voz]; f.bicho = a[CAMPO.mascote]; pintarCores(); if (entrar) agir(i, ENTRA); acordar();
    },
    tirar(i) { L[i].on = false; acordar(); },
    vidas(a, b, max) { vidaMax = max; const n = [a, b]; for (let i = 0; i < 2; i++) { if (n[i] < vida[i]) { quebra[i] = 1; Som.quebra(); } else if (n[i] > vida[i]) { ganha[i] = 1; Som.cura(); } vida[i] = n[i]; } posturas(); acordar(); },
    zerarVidas(n) { vidaMax = n; vida[0] = vida[1] = n; quebra.fill(0); ganha.fill(0); posturas(); },
    palpite(i) { if (L[i].acao === PARADO || L[i].acao === PALPITE) agir(i, PALPITE); },
    /* Digita junto: a cada letra, as mãos se alternam. */
    toque(i) { const f = L[i]; if (f.acao === PARADO && !calmo) { f.mao ^= 1; f.digita = .45; f.gesto = null; f.espera = 5; acordar(); } },
    /* Acende o chão de quem joga agora. -1 apaga. */
    vez(i) { vez = i; acordar(); },
    /* Onde está o personagem, em pixels da página, e a letra em pixels para as outras animações. */
    centro(i) { const r = cv.getBoundingClientRect(), k = r.width / W; return [r.left + L[i].x * k, r.top + (L[i].pe - 18) * k, k]; }, letra,
    nao(i) { if (L[i].acao === PARADO) agir(i, NAO); },
    festa(i) { agir(i, FESTA); confete(L[i]); },
    derrota(i) { agir(i, DERROTA); },
    golpe(de, pal, fim) { palavra = pal; aoBater = fim; agir(de, ATACA); },
    /* Os dois acertaram: os golpes se chocam no meio e o mais rápido recupera uma vida. */
    choque(cura, fim) { choqueT = .56; choqueCura = cura; aoBater = fim; for (let i = 0; i < 2; i++) { agir(i, ATACA); L[i].junto = true; L[i].dur = 1.3; } },
    /* Ninguém acertou: o raio cai nos dois. */
    castigo(fim) { aoBater = fim; relampago(0); setTimeout(() => L[1].on && cena === 'luta' && relampago(1), 260); },
    demonstrar(festa) { palavra = 'letra'; agir(0, festa ? FESTA : ATACA); if (festa) { const f = L[0], n = ++vezFesta; setTimeout(() => { if (n === vezFesta && cena === 'atelie' && f.acao === FESTA) { f.acao = PARADO; f.quarto = 0; f.esp = false; } }, 2400); } },
    /* Peça nova: um gesto que mostra onde ela está. */
    /* Rosto e pele: um pulinho e fica de frente, parado, para a escolha ser vista. Girar mostraria as costas.
       Clicar de novo enquanto o gesto ainda está no ar só o estica: trocar de cor em sequência não reinicia o movimento. */
    mostrarPeca(id) {
      const f = L[0], rosto = id === 'pele' || id === 'olhos' || id === 'boca' || id === 'rosto' || id === 'cor', k = rosto ? TR.posa : { cabelo:TR.cabelo, chapeu:TR.cabelo, corChapeu:TR.cabelo, corCabelo:TR.cabelo, baixo:TR.pezinho, corBaixo:TR.pezinho, pes:TR.pezinho, corPes:TR.pezinho, topo:TR.forca, corTopo:TR.forca, costas:TR.vira, corCostas:TR.vira, corpo:TR.forca, mascote:TR.aponta }[id];
      const dura = k === TR.posa ? 1.3 : k === TR.vira ? 1.25 : k === TR.cabelo ? 1.1 : 1, objeto = k === TR.posa ? 4 : k === TR.vira ? 5 : 0;
      if (calmo) return; if (id === 'mascote' && f.bicho) { Som.mascote(f.bicho); f.corre = 1.5; } if (id === 'voz') { f.falou = -9; falar(f, 'oi'); agir(0, REAGE.provoca); return; }
      if (k && f.acao === PARADO && f.gesto === k && f.gestoT < f.fimGesto) { if (k !== TR.vira) f.fimGesto = f.gestoT + dura; return acordar(); }
      if (k) { f.acao = PARADO; f.quarto = 0; f.gesto = k; f.gestoT = 0; f.fimGesto = dura; f.pressaG = k === TR.cabelo ? 1.8 : 2; f.objetoG = objeto; f.digita = 0; f.espera = 3 + Math.random() * 2; } else agir(0, REAGE.gira); acordar();
    },
    /* Figura do golpe para a tela de personalização. */
    icone(i) { return i === 0 ? letra('a') : FX.golpe[i] || (FX.icoRaio ??= doMapa(`
....yyy
...yyy.
..yyy..
.yyyyyy
...yyy.
..yyy..
..yy...
.yy....
.y.....`, {})); },
    /* Reação do temperamento a um acontecimento. Devolve o emoji que combina com ela. */
    reagir(i, evento) {
      const f = L[i], r = f.jeito.reage[evento]; if (!f.on || !r) return -1;
      const a = REAGE[r[0]]; if (f.acao === PARADO || f.acao === PALPITE) agir(i, a); else if (f.acao !== FESTA && f.acao !== DERROTA) f.prox = a;
      return r[1];
    },
    /* Emoji no balão, com o movimento que combina com ele. */
    emoji(i, e, mover = true) { const f = L[i]; if (!f.on || !EMOJIS[e]) return; f.emoji = e; f.balao = 1.9; if (mover && f.acao === PARADO) agir(i, REAGE[EMOJIS[e].m]); acordar(); },
    movimento(i, nome) { agir(i, REAGE[nome]); },
    medir(n, cheio) { medida = { cpu: new Float64Array(n), em: new Float64Array(n), n: 0, cheio }; acordar(); return medida; },
    get estado() { return { W, H, esc, cena, vez, vida: [...vida], acoes: L.map(f => f.acao), quadros: L.map(f => NOMES[f.q]), largura: W }; },
  };
})();
