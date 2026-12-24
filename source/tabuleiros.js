/* Tabuleiros do caça-palavras e das cruzadas. Funções puras, adaptadas do Caderno
   (palavra/caca.js e palavra/comum.js). A mesma semente monta o mesmo tabuleiro nos
   dois aparelhos.                                                                     */

/* BANCO: palavra com acento, letras sem acento e pista. */
let BANCO = null;
const abrirPistas = txt => { BANCO ??= txt.trim().split('\n').map(l => { const i = l.indexOf(':'), w = l.slice(0, i); return { w, L:limpar(w), d:l.slice(i + 1) }; }); };

/* Palavras do tabuleiro k de uma partida, sem repetir até o banco acabar. */
function fatia(semente, k, n, de, ate) {
  const L = embaralhar(BANCO.filter(p => p.L.length >= de && p.L.length <= ate), aoAcaso(semente)), ini = k * n % L.length;
  return Array.from({ length:n }, (_, i) => L[(ini + i) % L.length]);
}

/* ---------- caça-palavras ----------
   Começa em 12 × 12 com 10 palavras e cresce até 14 × 14 com 12. As palavras vão em todos os
   sentidos, até de trás para a frente, e se cruzam. As casas que sobram ganham iscas: começos
   e finais das próprias palavras, que não levam a lugar nenhum.                             */
const RUMOS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];   // [coluna, linha]
const ladoDe = k => 12 + Math.min(k, 2);
function montarCaca(semente, k) {
  const n = ladoDe(k), r = aoAcaso(semente + k * 7919), quer = fatia(semente, k, 12, 4, 9).slice(0, n - 2).sort((a, b) => b.L.length - a.L.length);
  /* Casas de uma palavra a partir de um ponto e um rumo sorteados, ou nada se sair da grade ou bater em outra letra. */
  const sortear = (g, L, d) => {
    const [dx, dy] = RUMOS[d], m = L.length - 1, x = r() * n | 0, y = r() * n | 0, fx = x + dx * m, fy = y + dy * m; if (fx < 0 || fx >= n || fy < 0 || fy >= n) return null;
    const cs = [...L].map((_, j) => (y + dy * j) * n + x + dx * j); return cs.every((c, j) => !g[c] || g[c] === L[j]) ? cs : null;
  };
  let melhor = null, nota = -1;
  for (let t = 0; t < 12; t++) {
    const g = Array(n * n).fill(''), pal = [], usos = Array(8).fill(0);
    for (const p of quer) {
      let bom = null, topo = -99;
      for (let i = 0, ok = 0; i < 500 && ok < 40; i++) {
        const d = r() * 8 | 0, cs = sortear(g, p.L, d); if (!cs || pal.some(q => q.cs.filter(c => cs.includes(c)).length > 1)) continue; ok++;
        const v = cs.filter(c => g[c]).length * 2 - usos[d] * 3 - (d ? 0 : 2) + r() * 2; if (v > topo) { topo = v; bom = { cs, d }; }   // cruzar vale mais; repetir o rumo vale menos
      }
      if (bom) { bom.cs.forEach((c, j) => { g[c] = p.L[j]; }); usos[bom.d]++; pal.push({ ...p, cs:bom.cs }); }
    }
    /* Serve quando todas as palavras couberam, em seis rumos ou mais e sem repetir demais nenhum. Senão, tenta de novo. */
    const rumos = usos.filter(Boolean).length, certo = pal.length === quer.length && rumos > 5 && Math.max(...usos) < 5 && usos[0] < 3, v = pal.length * 10 + rumos; if (certo || v > nota) { nota = v; melhor = { g, pal }; }
    if (certo) break;
  }
  const { g, pal } = melhor, soltas = pal.map(p => p.L).join('');
  for (let i = 0; i < n * 6; i++) { const L = pal[r() * pal.length | 0].L, m = 2 + (r() * 2 | 0), isca = r() < .7 ? L.slice(0, m) : L.slice(-m), cs = sortear(g, isca, r() * 8 | 0); if (cs) cs.forEach((c, j) => { g[c] = isca[j]; }); }
  for (let c = 0; c < g.length; c++) if (!g[c]) g[c] = soltas[r() * soltas.length | 0];
  return { k, larg:n, alt:n, g, pal:pal.sort((a, b) => a.L < b.L ? -1 : 1) };
}
/* Casas da linha reta (deitada, em pé ou diagonal) que melhor segue o dedo de a até [x, y]. */
function reta(a, x, y, n) {
  const ax = a % n, ay = a / n | 0, dx = x - ax, dy = y - ay; if (!dx && !dy) return [a];
  const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(o)), uy = Math.round(Math.sin(o)), cs = [];
  for (let j = 0; j <= Math.max(Math.abs(dx), Math.abs(dy)); j++) { const X = ax + ux * j, Y = ay + uy * j; if (X < 0 || X >= n || Y < 0 || Y >= n) break; cs.push(Y * n + X); }
  return cs;
}
/* Qual palavra ainda não achada está nessas casas, lida em qualquer sentido. -1 se nenhuma. */
function palavraEm(tab, cs, feitas) {
  const s = cs.map(c => tab.g[c]).join(''), v = [...s].reverse().join('');
  return cs.length < 2 ? -1 : tab.pal.findIndex((p, i) => !feitas.some(f => f.i === i) && (p.L === s || p.L === v));
}

/* ---------- cruzadas ----------
   Monta 20 grades com a mesma semente e fica com a melhor: mais palavras, mais cruzamentos,
   menor área. Só vale palavra que cruza outra, sem encostar em nenhuma que não cruze. */
function montarCruz(semente, k, alvo = 8, LARG = 9, ALT = 8) {
  const r = aoAcaso(semente + k * 7919), W = fatia(semente, k, 14, k < 1 ? 3 : 4, k < 1 ? 7 : 9);
  let melhor = null;
  for (let t = 0; t < 20; t++) {
    const resto = embaralhar(W.slice(), r), g = new Map(), postas = [], casa = (x, y) => x * 100 + y;
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    const cabe = (L, x, y, h) => {
      const dx = h ? 1 : 0, dy = h ? 0 : 1, n = L.length, X0 = Math.min(x0, x), X1 = Math.max(x1, x + dx * (n - 1)), Y0 = Math.min(y0, y), Y1 = Math.max(y1, y + dy * (n - 1));
      if (X1 - X0 >= LARG || Y1 - Y0 >= ALT || g.has(casa(x - dx, y - dy)) || g.has(casa(x + dx * n, y + dy * n))) return -1;
      let cruza = 0;
      for (let i = 0; i < n; i++) {
        const cx = x + dx * i, cy = y + dy * i, c = g.get(casa(cx, cy));
        if (c) { if (c.L !== L[i] || (h ? c.h : c.v)) return -1; cruza++; }
        else if (g.has(casa(cx - dy, cy - dx)) || g.has(casa(cx + dy, cy + dx))) return -1;
      }
      if (postas.length ? !cruza || cruza === n : false) return -1;   // cruza outra e sobra letra para digitar
      const area = (X1 - X0 + 1) * (Y1 - Y0 + 1) - (x1 - x0 + 1) * (y1 - y0 + 1);
      return cruza * 10 - area * .35 - Math.abs((X1 - X0) - (Y1 - Y0)) * .6 + 100;
    };
    const por = (o, x, y, h) => {
      const dx = h ? 1 : 0, dy = h ? 0 : 1, n = o.L.length;
      for (let i = 0; i < n; i++) { const q = casa(x + dx * i, y + dy * i), c = g.get(q) || { L:o.L[i] }; if (h) c.h = true; else c.v = true; g.set(q, c); }
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + dx * (n - 1)); y0 = Math.min(y0, y); y1 = Math.max(y1, y + dy * (n - 1));
      postas.push({ ...o, x, y, h }); resto.splice(resto.indexOf(o), 1);
    };
    por(resto.find(o => o.L.length >= 6 && o.L.length <= LARG) || resto[0], 0, 0, true);
    while (postas.length < alvo && resto.length) {
      let bom = null, nota = -1;
      for (const o of resto) for (const p of postas) for (let i = 0; i < p.L.length; i++) for (let j = 0; j < o.L.length; j++) if (p.L[i] === o.L[j]) {
        const h = !p.h, px = p.x + (p.h ? i : 0), py = p.y + (p.h ? 0 : i), x = h ? px - j : px, y = h ? py : py - j, v = cabe(o.L, x, y, h);
        if (v >= 0) { const s = v + r() * 6; if (s > nota) { nota = s; bom = { o, x, y, h }; } }
      }
      if (!bom) break; por(bom.o, bom.x, bom.y, bom.h);
    }
    const larg = x1 - x0 + 1, alt = y1 - y0 + 1; let cruzes = 0; for (const c of g.values()) if (c.h && c.v) cruzes++;
    const nota = postas.length * 100 + cruzes * 12 - larg * alt * .6 - Math.abs(larg - alt) * 2;
    if (!melhor || nota > melhor.nota) melhor = { nota, postas, x0, y0, larg, alt };
  }
  const { postas, x0, y0, larg, alt } = melhor, g = Array(larg * alt).fill('');
  /* Na ordem em que entraram na grade: cada palavra cruza uma que já saiu, e as letras dela ajudam. */
  const pal = postas.map(p => ({ w:p.w, L:p.L, d:p.d, h:p.h, cs:[...p.L].map((_, i) => (p.y - y0 + (p.h ? 0 : i)) * larg + (p.x - x0) + (p.h ? i : 0)) }));
  pal.forEach(p => p.cs.forEach((c, j) => { g[c] = p.L[j]; }));
  return { k, larg, alt, g, pal };
}

/* Digitação nas cruzadas. dadas: letras que já estão na grade ('' nas casas livres); digitado: o que a pessoa
   digitou, em ordem. Vale escrever a palavra inteira ou só as letras que faltam. */
function encaixar(dadas, digitado) {
  const casas = dadas.slice(), n = casas.length; let p = 0;
  for (const c of digitado) {
    if (p < n && dadas[p] && dadas[p] === c) { p++; continue; }
    while (p < n && dadas[p]) p++;
    if (p >= n) break; casas[p++] = c;
  }
  let cursor = p; while (cursor < n && dadas[cursor]) cursor++;
  return { casas, cursor, cheia:casas.every(Boolean) };
}
const completou = (dadas, digitado, palavra) => { const s = digitado.join(''); return s === palavra || s === [...palavra].filter((_, i) => !dadas[i]).join('') || encaixar(dadas, digitado).casas.join('') === palavra; };
