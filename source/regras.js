/* Regras do duelo. Funções puras: não tocam na tela, na rede nem no relógio.   */

const VIDAS = [5, 8, 10], LETRAS = [5, 6, 8];
const TEMPO = 120;          // Palpite: segundos por rodada
const PRESSAO = 30;         // Palpite: tempo que sobra para o outro depois do primeiro acerto
const JOGOS = {
  palpite: { n:'Palpite' },
  caca: { n:'Caça-palavras', seg:30 },         // segundos por palavra, na sua vez
  cruz: { n:'Cruzadas', seg:20 },
};

/* A partir de certo ponto cada jogador tem menos tentativas, para a partida terminar. */
const tentativas = r => r < 3 ? 6 : r < 6 ? 5 : r < 9 ? 4 : 3;

const SEM_ACENTO = { á:'a',à:'a',â:'a',ã:'a',é:'e',ê:'e',í:'i',ó:'o',ô:'o',õ:'o',ú:'u',ü:'u',ç:'c' };
const limpar = s => s.toLowerCase().replace(/[áàâãéêíóôõúüç]/g, c => SEM_ACENTO[c]);

/* Listas em ordem alfabética: um algarismo diz quantas letras a palavra repete da anterior,
   e depois vem o resto dela. Cada tamanho só é aberto quando alguém joga com ele. */
function abrirLista(s, n) {
  const l = []; let w = '';
  for (let i = 0; i < s.length;) { const k = +s[i], f = i + 1 + n - k; w = w.slice(0, k) + s.slice(i + 1, f); l.push(w); i = f; }
  return l;
}
/* RESP: palavras que podem ser sorteadas. EXIBE: tudo o que se aceita como palpite, sem acento → com acento. */
const RESP = {}, EXIBE = {};
function abrirPalavras(n, fonte) {
  if (RESP[n]) return;
  const m = EXIBE[n] = new Map(); RESP[n] = abrirLista(fonte[n].R, n).map(w => { const k = limpar(w); m.set(k, w); return k; });
  for (const w of abrirLista(fonte[n].V, n)) { const k = limpar(w); if (!m.has(k)) m.set(k, w); }
}
const exibir = k => EXIBE[k.length]?.get(k) || k;

/* 2 = lugar certo, 1 = existe em outro lugar, 0 = não existe. Respeita letras repetidas. */
function avaliar(chute, palavra) {
  const n = palavra.length, r = Array(n).fill(0), sobra = {};
  for (let i = 0; i < n; i++) if (chute[i] === palavra[i]) r[i] = 2; else sobra[palavra[i]] = (sobra[palavra[i]] || 0) + 1;
  for (let i = 0; i < n; i++) if (!r[i] && sobra[chute[i]] > 0) { r[i] = 1; sobra[chute[i]]--; }
  return r;
}

/* Os dois aparelhos chegam à mesma palavra a partir da mesma semente, sem repetir na partida. */
function palavraDaRodada(semente, r, letras = 5) {
  const L = RESP[letras], n = L.length;
  let passo = 1 + (semente >>> 8) % (n - 1);
  while (mdc(passo, n) > 1) passo = passo % (n - 1) + 1;
  return L[((semente % n) + r * passo) % n];
}
const mdc = (a, b) => b ? mdc(b, a % b) : a;

const acertouEm = (chutes, palavra) => chutes.indexOf(palavra) + 1;

/* ---------- vidas ----------
   Palpite. placar = [[a, b], ...]: em quantas tentativas cada um acertou, ou 0 se errou.
   Só um acertou: o outro perde 1. Ninguém acertou: os dois perdem 1.
   Os dois acertaram: quem usou menos tentativas ganha 1; se já está com todas as vidas, o outro perde 1.
   Os dois ficariam sem vida juntos: continuam com 1 e jogam o desempate.                               */
function contarVidas(max, placar) {
  const v = [max, max];
  for (const [a, b] of placar) {
    if (a && b) { if (a !== b) { const i = a < b ? 0 : 1; if (v[i] < max) v[i]++; else v[1 - i]--; } }
    else { if (!a) v[0]--; if (!b) v[1]--; if (!v[0] && !v[1]) v[0] = v[1] = 1; }
  }
  return v;
}
/* Caça-palavras e cruzadas: um turno de cada vez. placar = [1, 0, 1...], 1 para quem achou a palavra.
   Quem não acha perde 1. SEQUENCIA acertos seguidos roubam 1 vida: o outro perde e quem acertou ganha, até o limite.
   comeca = quem jogou o primeiro turno. Devolve as vidas e a sequência atual de cada um. */
const SEQUENCIA = 3, quemJoga = (comeca, turno) => (comeca + turno) % 2;
function andamento(max, comeca, placar) {
  const v = [max, max], seq = [0, 0];
  placar.forEach((ok, t) => {
    const q = quemJoga(comeca, t); if (!ok) { v[q]--; seq[q] = 0; return; }
    if (++seq[q] === SEQUENCIA) { seq[q] = 0; v[1 - q]--; v[q] = Math.min(max, v[q] + 1); }
  });
  return { v, seq };
}

/* Palpite da máquina. foco (0 a 1) é a chance de respeitar todas as pistas. */
function chuteDaMaquina(chutes, palavra, foco, sorteio = Math.random) {
  const pistas = chutes.map(c => [c, avaliar(c, palavra)]), casas = [...palavra].map((_, i) => i);
  const serve = w => pistas.every(([c, p]) => { const q = avaliar(c, w); return casas.every(i => q[i] === p[i]); });
  const verdes = w => pistas.every(([c, p]) => casas.every(i => p[i] !== 2 || w[i] === c[i]));
  const segue = sorteio() < foco ? serve : verdes, todas = RESP[palavra.length];
  const lista = todas.filter(w => !chutes.includes(w) && segue(w)), L = lista.length ? lista : todas;
  return L[sorteio() * L.length | 0];
}

/* Níveis: 1 vitória leva ao nível 2, 2 ao 3, 4 ao 4, 6 ao 5, 9 ao 6... Cada nível pede um pouco mais que o anterior. */
const vitoriasPara = nivel => nivel * nivel / 4 | 0;
const nivelCom = vitorias => { let n = 1; while (vitoriasPara(n + 1) <= vitorias) n++; return n; };

/* Campeonato: oito participantes em eliminação direta. Tudo sai da semente, então basta guardar
   a semente e a fase. A casa 0 é a sua; os outros números são posições em ordem de força (0 a 6). */
const FASES = ['Quartas de final', 'Semifinal', 'Final'];
function chave(semente) {
  const r = aoAcaso(semente), fracos = embaralhar([0, 1, 2], r), medios = embaralhar([3, 4], r), fortes = embaralhar([5, 6], r);
  const casas = [-1, fracos[0], medios[0], fracos[1], fortes[0], fracos[2], fortes[1], medios[1]];
  return { casas, rivais:[fracos[0], medios[0], fortes[0]], foraNa:fase => fase < 1 ? [] : fase < 2 ? [1, 3, 5, 7] : [1, 2, 3, 5, 6, 7] };
}

/* Sorteio repetível: a mesma semente dá sempre a mesma sequência. */
function aoAcaso(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function embaralhar(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
