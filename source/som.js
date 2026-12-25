/* Sons sintetizados na hora com Web Audio, sem música. As exceções são gravações reais: os teclados, e os mascotes, golpes e
   comemorações (CC0, do Freesound, numa tira só feita por gerar/sons.py). Enquanto a tira não está pronta, toca o sintetizado.
   Tudo passa por um compressor, para golpes simultâneos não estourarem. Cada som varia um
   pouco a cada vez, e os do teclado e da revelação seguem uma escala, para nunca desafinar. */
const Som = (() => {
  let ac = null, saida = null, chuva = null, vol = 2; const NIVEL = [0, .34, 1], ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const acaso = (a, b) => a + Math.random() * (b - a);
  function abrir() {
    if (!vol) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .002; c.release.value = .14;
        /* Limite macio: o que passaria do teto arredonda em vez de rachar. */
        const meio = ac.createGain(), teto = ac.createWaveShaper(); meio.gain.value = .5; teto.curve = Float32Array.from({ length:257 }, (_, i) => Math.tanh((i - 128) / 64) * .92); saida = ac.createGain(); saida.connect(c).connect(meio).connect(teto).connect(ac.destination);
        /* Ruído em degraus, como o dos consoles antigos. */
        chuva = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = chuva.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
      }
      saida.gain.value = NIVEL[vol]; if (ac.state === 'suspended') Promise.resolve(ac.resume()).catch(() => {}); if (!pedido) { const ocioso = window.requestIdleCallback; ocioso ? ocioso(carregarBanco, { timeout:2500 }) : setTimeout(carregarBanco, 300); }   // decodifica a tira quando o navegador folga, sem disputar o primeiro clique
    } catch { ac = null; } return ac;
  }
  const pronto = () => ac && vol && (saida.gain.value = NIVEL[vol]);
  /* Ganho que sobe em 'sobe' segundos e some até o fim. */
  function envelope(i, dur, g, sobe = .003) { const a = ac.createGain(); a.gain.setValueAtTime(.0001, i); a.gain.linearRampToValueAtTime(g, i + sobe); a.gain.exponentialRampToValueAtTime(.0006, i + dur); a.connect(saida); return a; }
  function nota(f, t, dur, tipo = 'square', f2 = f, g = .1, sobe) {
    if (!pronto()) return; const i = ac.currentTime + t, o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, i); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), i + dur);
    o.connect(envelope(i, dur, g, sobe)); o.start(i); o.stop(i + dur + .03);
  }
  function chiado(t, dur, f, f2 = f, g = .2, tipo = 'bandpass', q = 1, sobe) {
    if (!pronto()) return; const i = ac.currentTime + t, s = ac.createBufferSource(), k = ac.createBiquadFilter(); s.buffer = chuva; s.loop = true; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, i); if (f2 !== f) k.frequency.exponentialRampToValueAtTime(Math.max(40, f2), i + dur);
    s.connect(k).connect(envelope(i, dur, g, sobe)); s.start(i, Math.random() * .8); s.stop(i + dur + .03);
  }
  const seq = (ns, passo, dur, tipo, g, t = 0) => ns.forEach((f, i) => f && nota(f, t + i * passo, dur, tipo, f, g));
  const madeira = (f, t = 0, g = .16) => { nota(f, t, .05, 'triangle', f * .7, g); chiado(t, .018, 2600, 1800, g * .8, 'bandpass', 2); };
  const sino = (f, t = 0, g = .09, dur = .5) => { nota(f, t, dur, 'sine', f, g); nota(f * 2.76, t, dur * .5, 'sine', f * 2.76, g * .5); nota(f * 5.4, t, dur * .2, 'sine', f * 5.4, g * .25); };
  const baque = (g = 1, t = 0) => { nota(170, t, .2, 'sine', 42, .55 * g); chiado(t, .11, 900, 160, .5 * g, 'lowpass', .8); };

  // ---------- voz: um timbre passa por duas ressonâncias, que são a forma da boca em cada vogal
  const VOGAL = { a:[820, 1250], e:[520, 1900], i:[320, 2450], o:[480, 860], u:[340, 740] };
  /* [quando, quanto dura, altura no começo, no fim, vogal, vogal final, tremor] */
  const FALAS = {
    esforco:[[0, .11, 1.1, 1.55, 'u']], ataque:[[0, .24, 1.1, 1.75, 'i', 'a']], dor:[[0, .26, 1.95, .95, 'a', 'i']], viva:[[0, .13, 1.2, 1.5, 'e'], [.16, .13, 1.35, 1.6, 'e'], [.32, .42, 1.6, 1.9, 'e']], cai:[[0, .7, 1.7, .5, 'o', 'u', 5]],
    alegre:[[0, .12, 1.2, 1.5, 'i'], [.13, .26, 1.5, 2.05, 'u', 'i']], nao:[[0, .1, 1.05, .95, 'u'], [.15, .13, .85, .7, 'u']], oi:[[0, .22, 1.05, 1.6, 'o', 'i']], choque:[[0, .55, 1.6, 1.4, 'e', 'i', 28]],
    riso:[[0, .08, 1.45, 1.3, 'a'], [.12, .08, 1.4, 1.25, 'a'], [.24, .08, 1.32, 1.18, 'a'], [.36, .08, 1.25, 1.1, 'a'], [.48, .13, 1.18, .95, 'a']], bravo:[[0, .17, .95, .8, 'u', 'a'], [.2, .3, .92, .62, 'a', 'o', 22]], medo:[[0, .55, 1.7, 1.85, 'i', 'i', 13]],
    choro:[[0, .42, 1.7, 1.15, 'u', 'a', 7], [.5, .5, 1.6, 1, 'u', 'a', 7]], provoca:[[0, .13, 1.45, 1.4, 'e', 'a'], [.17, .13, 1.2, 1.18, 'e', 'a'], [.34, .24, 1.6, 1.5, 'e', 'a'], [.62, .13, 1.45, 1.4, 'e', 'a'], [.79, .24, 1.2, 1.12, 'e', 'a']],
    zen:[[0, 1, .8, .78, 'o', 'u', 4]], drama:[[0, .75, 2, .7, 'o', 'a', 6]], suspiro:[[.1, .5, 1.1, .6, 'a', 'u']],
  };
  function fala(n, humor) {
    const v = VOZES[n] || VOZES[0], linhas = FALAS[humor]; if (!v.f || !linhas || !pronto()) return; const jeito = acaso(.95, 1.06);
    if (humor === 'suspiro') chiado(0, .5 * v.r, 1700, 600, .2, 'bandpass', 1.2, .12);
    for (const [t0, d0, a, b, v1, v2 = v1, trem = 0] of linhas) {
      const i = ac.currentTime + t0 * v.r, d = d0 * v.r, o = ac.createOscillator(), e = envelope(i, d, v.onda === 'sine' ? .34 : .62, .014); let f1 = v.f * a * jeito, f2 = v.f * b * jeito; o.type = v.onda;
      if (v.robo) { const n = Math.max(2, Math.round(d / .05)); for (let k = 0; k < n; k++) { const q = f1 + (f2 - f1) * k / n; o.frequency.setValueAtTime(98 * 2 ** (Math.round(12 * Math.log2(q / 98)) / 12) * (k & 1 ? 1.06 : 1), i + k * d / n); } }
      else if (v.bolha) { const n = Math.max(1, Math.round(d / .07)); for (let k = 0; k < n; k++) { const q = f1 + (f2 - f1) * k / n; o.frequency.setValueAtTime(q * .8, i + k * d / n); o.frequency.exponentialRampToValueAtTime(q * 1.7, i + (k + .85) * d / n); } }
      else { o.frequency.setValueAtTime(f1, i); o.frequency.exponentialRampToValueAtTime(f2, i + d); }
      if (trem) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = trem; m.gain.value = v.f * a * .07; l.connect(m).connect(o.frequency); l.start(i); l.stop(i + d + .02); }
      for (const [k, peso] of [[0, 1], [1, .6]]) { const r = ac.createBiquadFilter(), w = ac.createGain(); r.type = 'bandpass'; r.Q.value = k ? 9 : 5; r.frequency.setValueAtTime(VOGAL[v1][k] * v.k, i); r.frequency.linearRampToValueAtTime(VOGAL[v2][k] * v.k, i + d * .8); w.gain.value = peso; o.connect(r).connect(w).connect(e); if (v.ar) { const s = ac.createBufferSource(); s.buffer = chuva; s.loop = true; const sg = ac.createGain(); sg.gain.value = .35; s.connect(sg).connect(r); s.start(i); s.stop(i + d + .02); } }
      const seco = ac.createGain(); seco.gain.value = v.onda === 'sine' ? .6 : .13; o.connect(seco).connect(e); o.start(i); o.stop(i + d + .03);
    }
  }

  // ---------- gravações: uma tira só, decodificada logo depois do primeiro clique. O índice diz onde começa e quanto dura cada som.
  let banco = null, indice = null, inicio = 0, pedido = false;
  function carregarBanco() {
    if (pedido || !ac) return; pedido = true;
    try {
      const [j, b] = document.getElementById('sons').textContent.trim().split('\n'), cru = Uint8Array.from(atob(b), c => c.charCodeAt(0)); indice = JSON.parse(j);
      /* O MP3 chega com um atraso do codificador que muda de navegador para navegador: o primeiro som começa no primeiro instante audível. */
      ac.decodeAudioData(cru.buffer, f => { const d = f.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .04) i++; inicio = Math.max(0, i / f.sampleRate - .0035); banco = f; }, () => {})?.catch?.(() => {});
    } catch {}
  }
  /* Toca um som da tira, com uma variação pequena de altura a cada vez. Devolve falso enquanto a tira não está pronta. */
  function gravado(nome, g = 1, quando = 0, taxa = 1) {
    if (!banco) { carregarBanco(); return false; } const s = indice[nome]; if (!s) return false; if (!pronto()) return true;
    const f = ac.createBufferSource(), a = ac.createGain(); f.buffer = banco; f.playbackRate.value = taxa * acaso(.96, 1.04); a.gain.value = g; f.connect(a).connect(saida); f.start(ac.currentTime + Math.max(0, quando), inicio + s[0], s[1]); return true;
  }
  /* Gravados, na ordem de GOLPES e de MASCOTES. O peso do corpo que cai entra baixinho por baixo das pancadas mais duras. */
  const G = gravado, LANCA_G = [() => { let ok = false; for (let k = 0; k < 5; k++) ok = G('zunido', .42, k * .07, 1 + k * .07); return ok; }, () => G('esguicho', .8), () => G('brilho', .85), () => true, () => G('beijo', .9), () => G('salto', .7), () => G('salto', .7), () => G('salto', .7), () => G('salto', .7)];
  const BATE_G = [() => G('madeira', .95) && G('pouso', .4), () => G('respingo', 1), () => G('sino', .9) && G('pouso', .35), () => G('trovao', 1) && G('choque', .75, .03), () => G('estouro', .9) && G('brilho', .5, .05, 1.2),
    () => G('bigorna', 1) && G('pouso', .6), () => G('torta', 1), () => G('tapa', 1), () => G('livrada', 1) && G('pouso', .45)];
  const BICHO_G = [null, () => G('cachorro', .85) && G('cachorro', .7, .2, .92), () => G('gato', .85), () => G('capivara', .85), () => G('arara', .8), () => G('galinha', .8), () => G('geleia', .85), () => G('pato', .85) && G('pato', .7, .24, 1.06), () => G('livro', .9),
    () => G('peixe', .85), () => G('tatu', .9), () => G('fantasma', .8), () => G('taca', .8), () => G('sapo', .9), () => G('coruja', .85), () => G('jabuti', .9, 0, .92), () => G('onca', .85), () => G('dragao', .85)];

  // ---------- golpes, na ordem de GOLPES: letras, tinta, estrela, raio, coração, bigorna, torta, peixada, livrada
  const LANCA = [
    () => { for (let k = 0; k < 5; k++) { chiado(k * .07, .08, 900, 2600, .13, 'bandpass', 2); nota(ESCALA[k] * .75, k * .07, .06, 'square', ESCALA[k], .05); } }, () => { chiado(0, .3, 400, 1500, .22, 'bandpass', 1.5); nota(180, 0, .22, 'sine', 620, .22); }, () => { for (let k = 0; k < 6; k++) sino(ESCALA[k] * 2, k * .045, .035, .2); }, () => {}, () => { nota(700, 0, .05, 'sine', 1500, .2); chiado(0, .04, 3000, 5000, .2, 'highpass'); seq([659, 784, 988], .08, .16, 'triangle', .1, .06); },
  ];
  const BATE = [
    () => { baque(.8); for (let k = 0; k < 4; k++) madeira(acaso(420, 900), k * .035, .2); }, () => { baque(.5); chiado(0, .28, 2400, 300, .5, 'lowpass', 4); nota(420, .02, .16, 'sine', 110, .3); nota(300, .14, .12, 'sine', 620, .14); }, () => { baque(.9); sino(1568, 0, .16, .7); sino(2093, .05, .1, .6); },
    () => { chiado(0, .1, 5200, 2600, .6, 'highpass'); chiado(.05, .9, 1400, 70, .8, 'lowpass', 1); for (let k = 0; k < 9; k++) nota(acaso(90, 2400), k * .055, .035, 'sawtooth', acaso(90, 1200), .12); nota(70, 0, .8, 'sine', 30, .5); }, () => { nota(880, 0, .06, 'sine', 2100, .25); baque(.5, .03); seq([784, 988, 1319], .07, .2, 'triangle', .14, .08); },
    () => { baque(1.3); for (const [f, g] of [[523, .16], [1246, .12], [1967, .09], [3051, .05]]) nota(f, 0, .8, 'square', f * .995, g * .55); chiado(0, .05, 5000, 3000, .5, 'highpass'); }, () => { baque(.6); chiado(0, .2, 700, 260, .8, 'lowpass', 6); chiado(.1, .24, 1500, 380, .3, 'bandpass', 3); nota(240, .03, .2, 'sine', 80, .3); }, () => { chiado(0, .06, 2300, 1500, .9, 'bandpass', .8); nota(520, .01, .11, 'sine', 190, .3); nota(240, .1, .1, 'sine', 460, .16); }, () => { baque(1.15); chiado(0, .05, 1500, 900, .7, 'bandpass', .9); chiado(.09, .16, 3800, 2200, .12, 'highpass'); },
  ];
  // ---------- mascotes, na ordem de MASCOTES
  const latido = t => { chiado(t, .09, 1100, 500, .3, 'bandpass', 2); nota(430, t, .1, 'sawtooth', 210, .16); };
  const BICHO = [
    () => {}, () => { latido(0); latido(.17); }, () => { nota(620, 0, .16, 'sawtooth', 900, .07, .04); nota(900, .15, .34, 'sawtooth', 480, .08, .03); }, () => { for (let k = 0; k < 4; k++) nota(980, k * .09, .06, 'triangle', 1500, .14); }, () => { for (const t of [0, .2]) { nota(1100, t, .15, 'sawtooth', 640, .1); chiado(t, .15, 2600, 1500, .24, 'bandpass', 3); } }, () => { for (const [t, f] of [[0, 520], [.12, 500], [.24, 540], [.37, 860]]) nota(f, t, t > .3 ? .28 : .07, 'sawtooth', f * (t > .3 ? .8 : .85), .1); }, () => { nota(200, 0, .14, 'sine', 460, .3); nota(320, .15, .2, 'sine', 130, .3); },
    () => { for (const t of [0, .2]) { nota(340, t, .13, 'sawtooth', 230, .13); chiado(t, .12, 1000, 700, .22, 'bandpass', 5); } }, () => { for (let k = 0; k < 5; k++) chiado(k * .05, .045, 3400 - k * 260, 2200, .22, 'bandpass', 1.5); }, () => { for (let k = 0; k < 5; k++) nota(acaso(420, 800), k * .08, .06, 'sine', acaso(1000, 1600), .2); }, () => { for (let k = 0; k < 8; k++) madeira(300 + k * 22, k * .04, .1); }, () => { nota(420, 0, .8, 'sine', 640, .16, .2); nota(424, .1, .8, 'triangle', 380, .08, .2); }, () => { sino(1047, 0, .12, .6); sino(1568, .1, .12, .7); },
    () => { for (const t of [0, .2]) { nota(130, t, .15, 'square', 190, .14); chiado(t, .14, 700, 1100, .16, 'bandpass', 6); } }, () => { nota(392, 0, .16, 'sine', 370, .3, .03); nota(370, .24, .4, 'sine', 311, .32, .05); }, () => { madeira(220, 0, .2); madeira(196, .22, .2); }, () => { nota(92, 0, .55, 'sawtooth', 58, .26, .06); chiado(0, .5, 420, 180, .34, 'bandpass', 3, .05); }, () => { nota(120, 0, .2, 'sawtooth', 70, .2); chiado(.14, .5, 900, 2600, .42, 'bandpass', .8, .08); },
  ];

  // ---------- teclados gravados: cinco batidas por tira, uma a cada 0,12 s (fileiras Q, A e Z, Enter e Apagar). A tira só é decodificada quando alguém vai usá-la.
  const tiras = new Map(), FILEIRAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], PASSO = .12;
  function teclado(t) {
    if (!t || !abrir()) return null; let f = tiras.get(t); if (f) return f; tiras.set(t, f = { b:null, de:0, ao:null });
    const cru = Uint8Array.from(atob(document.getElementById('teclas').textContent.trim().split('\n')[t - 1]), c => c.charCodeAt(0));
    ac.decodeAudioData(cru.buffer, b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .06) i++; f.de = Math.max(0, i / b.sampleRate - .002); f.b = b; f.ao?.(); f.ao = null; }, () => {})?.catch?.(() => {}); return f;
  }
  function bater(t, qual, quando = 0) {
    const f = teclado(t); if (!f?.b) return false; if (!pronto()) return true;
    const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = f.b; s.playbackRate.value = acaso(.98, 1.03); a.gain.value = acaso(.62, .72); s.connect(a).connect(saida); s.start(ac.currentTime + quando, f.de + qual * PASSO, PASSO - .004); return true;
  }

  return {
    abrir, get nivel() { return vol; }, set nivel(v) { vol = v; }, fala,
    // teclado e tabela
    teclado, tecla(n = -1, letra = '', t = 0) { if (!bater(t, letra ? FILEIRAS.findIndex(l => l.includes(letra)) : Math.random() * 3 | 0)) madeira(n < 0 ? acaso(500, 560) : ESCALA[n % 8] * .8); }, apaga(t = 0) { if (bater(t, 4)) return; madeira(330, 0, .14); nota(420, 0, .07, 'triangle', 210, .08); }, enter(t = 0) { bater(t, 3); },
    /* Uma palavrinha digitada, para conhecer o teclado. */
    ouvir(t) { const toca = () => [0, 1, 2, 1, 3].forEach((q, i) => t ? bater(t, q, i * .13 + (i > 3 ? .06 : 0)) : i < 4 && madeira(ESCALA[i] * .8, i * .13)); const f = teclado(t); if (f && !f.b) f.ao = toca; else toca(); }, escolhe() { madeira(660, 0, .13); nota(880, .03, .06, 'triangle', 990, .07); }, botao() { baque(.22); madeira(440, .01, .12); }, volta() { madeira(520, 0, .12); madeira(370, .06, .12); },
    revela(v, c = 0) { const f = ESCALA[c % 8]; if (v === 2) { sino(f, 0, .15, .4); nota(f, 0, .12, 'square', f, .045); } else if (v === 1) nota(f * .75, 0, .14, 'triangle', f * .75, .2); else { chiado(0, .05, 500, 260, .3, 'lowpass', 1); nota(150, 0, .08, 'triangle', 110, .2); } },
    erro() { nota(196, 0, .1, 'square', 185, .09); nota(147, .11, .17, 'square', 131, .09); chiado(0, .05, 700, 400, .15); }, acerto() { seq([659, 784, 1047, 1319], .055, .16, 'triangle', .18); seq([1319, 1568, 2093], .07, .1, 'square', .03, .16); }, ping(n = 0) { sino(ESCALA[n % 8] * 1.5, 0, .06, .16); },
    // corpo
    passo() { chiado(0, .045, acaso(380, 560), 200, .32, 'lowpass', 1); }, salto() { nota(210, 0, .17, 'triangle', 640, .17); chiado(0, .12, 700, 1900, .1, 'bandpass', 1.5); }, queda(g = 1) { baque(.75 * g); chiado(.02, .16, 600, 220, .16 * g, 'lowpass'); },
    lanca(n) { if (!LANCA_G[n]?.()) (LANCA[n] || (n > 4 ? this.salto : LANCA[0]))(); }, pancada(n = 0) { if (!BATE_G[n]?.()) (BATE[n] || BATE[0])(); },
    /* Um som gravado avulso, para as comemorações. Antes de a tira ficar pronta, fica em silêncio, como era. */
    tocar: gravado,
    quebra() { for (let k = 0; k < 3; k++) chiado(.18 + k * .045, .03, 4200 - k * 700, 2600, .3, 'bandpass', 3); nota(740, .2, .3, 'triangle', 311, .16); }, cura() { seq([523, 659, 784, 1047, 1319], .06, .2, 'triangle', .15); sino(2093, .3, .05, .5); },
    mascote(n) { if (!BICHO_G[n]?.()) (BICHO[n] || BICHO[0])(); }, emoji() { nota(480, 0, .07, 'sine', 1150, .24); },
    // partida
    vez(minha) { if (minha) { madeira(784, 0, .16); madeira(1047, .09, .18); } else madeira(440, 0, .1); }, tique(falta = 5) { madeira(falta <= 1 ? 1320 : 740 + (5 - falta) * 90, 0, .2); }, tempo() { nota(233, 0, .34, 'sawtooth', 220, .1); nota(247, 0, .34, 'square', 233, .06); }, alerta() { seq([880, 1175, 880, 1175], .08, .09, 'triangle', .2); },
    troca() { for (let k = 0; k < 6; k++) chiado(k * .035, .05, 500 + k * 380, 900 + k * 420, .12, 'bandpass', 2.5); }, confete() { for (let k = 0; k < 7; k++) { const t = k * .09 + acaso(0, .06); chiado(t, .03, acaso(1500, 3800), 900, .3, 'bandpass', 1.5); nota(acaso(300, 700), t, .04, 'sine', 180, .14); } },
    vitoria() { const m = [523, 523, 523, 659, 784, 0, 659, 784, 1047], g = .1; seq(m, .1, .15, 'square', g); seq(m.map(f => f * .75), .1, .15, 'triangle', g * 1.3); seq(m.map((f, i) => i % 3 ? 0 : f / 4), .1, .22, 'triangle', .22); seq([1047, 1319, 1568, 2093], .05, .4, 'triangle', .08, .92); },
    derrota() { [[311, .26], [294, .26], [277, .26], [262, .8]].forEach(([f, d], i) => { const t = i * .3; nota(f, t, d, 'sawtooth', i === 3 ? f * .84 : f * .97, .11, .03); nota(f / 2, t, d, 'triangle', i === 3 ? f * .42 : f * .48, .2, .03); }); }, titulo() { seq([784, 988, 1175, 1568], .07, .3, 'triangle', .16); baque(.8, .28); sino(1568, .28, .12, .8); },
  };
})();
