// node testes/regras.test.mjs
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const dir = new URL('../source/', import.meta.url), ler = f => readFileSync(new URL(f, dir), 'utf8');
const c = vm.createContext({}); vm.runInContext(['regras.js', 'tabuleiros.js', 'sprites.js', 'progresso.js'].map(ler).join('\n') + `;globalThis.R={VIDAS,LETRAS,RESP,EXIBE,limpar,abrirPalavras,avaliar,palavraDaRodada,contarVidas,andamento,quemJoga,tentativas,chuteDaMaquina,vitoriasPara,nivelCom,chave,abrirPistas,banco:()=>BANCO,montarCaca,montarCruz,reta,palavraEm,encaixar,completou,CAMPOS,CAMPO,LIBERA,TITULOS,liberada,pecasDe,pecasDeAntes,lerAvatar,escreverAvatar,contaZero,arrumarContas,somarPartida,parteDe,colecao}`, c);
const R = c.R, igual = (a, b, m) => assert.equal(JSON.stringify(a), JSON.stringify(b), m), fonte = JSON.parse(ler('palavras.json')); for (const n of R.LETRAS) R.abrirPalavras(n, fonte);

// vidas
igual(R.VIDAS, [5, 8, 10], 'vidas'); igual(R.LETRAS, [5, 6, 8], 'letras');
const vidas = (max, p, v, m) => igual(R.contarVidas(max, p), v, m);
vidas(5, [[3, 0]], [5, 4], 'só um acertou'); vidas(5, [[0, 2]], [4, 5]); vidas(5, [[0, 0]], [4, 4], 'ninguém acertou'); vidas(5, [[3, 3]], [5, 5], 'empate mantém');
vidas(5, [[2, 4]], [5, 4], 'cheio e mais direto: o outro perde'); vidas(5, [[0, 1], [2, 4]], [5, 5], 'mais direto recupera'); vidas(5, [[0, 1], [4, 2]], [3, 5]); vidas(8, [[0, 0], [1, 0]], [7, 6]);
vidas(5, Array(4).fill([0, 0]), [1, 1]); vidas(5, Array(9).fill([0, 0]), [1, 1], 'desempate: ninguém perde junto'); vidas(5, [...Array(5).fill([0, 0]), [2, 0]], [1, 0], 'o desempate decide');
igual(R.andamento(5, 0, [1, 1, 0, 0, 0]), { v: [3, 4], seq: [0, 0] }, 'turnos: perde quem não acha'); igual(R.andamento(5, 1, [0, 1]), { v: [5, 4], seq: [1, 0] });
igual(R.andamento(5, 0, [1, 1, 1, 1]), { v: [5, 5], seq: [2, 2] }); igual(R.andamento(5, 0, [1, 1, 1, 1, 1]), { v: [5, 4], seq: [0, 2] }, 'três seguidos roubam uma vida'); igual(R.andamento(5, 0, [0, 1, 1, 0, 1, 1, 1]), { v: [5, 3], seq: [0, 1] }, 'e recuperam uma'); igual(R.andamento(5, 0, [1, 1, 0, 1, 1, 1]), { v: [3, 5], seq: [1, 0] }, 'errar zera a sequência');
for (const p of [.3, .6, .85]) for (let s = 0; s < 400; s++) { const T = []; while (R.andamento(10, 0, T).v.every(x => x > 0) && T.length < 900) T.push(Math.random() < p ? 1 : 0); assert(T.length < 900, 'a partida por turnos termina'); const v = R.andamento(10, 0, T).v; assert(v.filter(x => x === 0).length === 1 && v.every(x => x <= 10), 'sempre há um vencedor'); }
igual([0, 2, 3, 5, 6, 8, 9, 20].map(R.tentativas), [6, 6, 5, 5, 4, 4, 3, 3]);

// Palpite
igual(R.avaliar('arara', 'raras'), [1, 1, 1, 1, 0]); igual(R.avaliar('terra', 'terra'), [2, 2, 2, 2, 2]); igual(R.avaliar('sossa', 'casas'), [1, 0, 2, 0, 1]); igual(R.avaliar('ababa', 'banal'), [1, 1, 1, 0, 0]);
igual(R.avaliar('cabelo', 'camelo'), [2, 2, 0, 2, 2, 2]); igual(R.avaliar('elefante', 'telefone'), [1, 1, 1, 1, 0, 1, 1, 2]);
for (const n of R.LETRAS) {
  const L = R.RESP[n], E = R.EXIBE[n]; assert(L.every(w => w.length === n && /^[a-z]+$/.test(w) && E.has(w)) && [...E].every(([k, v]) => k === R.limpar(v) && k.length === n), 'palavras válidas'); assert.equal(new Set(L).size, L.length, 'sem repetidas');
  for (let s = 0; s < 1000; s++) { const x = Math.random() * 2 ** 32 >>> 0, v = new Set(); for (let r = 0; r < 60; r++) { const w = R.palavraDaRodada(x, r, n); assert(w); v.add(w); } assert.equal(v.size, 60, 'palavra repetida na partida ' + x); }
  for (let i = 0; i < 100; i++) { const w = L[i], g = []; while (g.length < 6 && !g.includes(w)) g.push(R.chuteDaMaquina(g, w, 1)); assert(new Set(g).size === g.length && g.every(k => E.has(k))); }
}

// pistas e tabuleiros
R.abrirPistas(ler('pistas.txt')); const B = R.banco(); assert(B.every(p => /^[a-z]{3,10}$/.test(p.L) && p.d.length > 2 && p.d.length < 60)); assert.equal(new Set(B.map(p => p.L)).size, B.length);
for (const p of B) assert(!new RegExp(`(^|[^a-z])${p.L}([^a-z]|$)`).test(R.limpar(p.d)), 'a pista entrega a palavra: ' + p.w);
let palavras = 0, cruzes = 0;
for (let s = 0; s < 250; s++) for (const k of [0, 1, 2, 5]) {
  const x = Math.random() * 2 ** 32 >>> 0, a = R.montarCaca(x, k); igual(a, R.montarCaca(x, k), 'a mesma semente dá o mesmo caça-palavras'); const n = 12 + Math.min(k, 2); assert.equal(a.larg, n); assert.equal(a.pal.length, n - 2, 'todas as palavras cabem'); assert(a.g.length === n * n && a.g.every(l => /^[a-z]$/.test(l)));
  const rumos = a.pal.map(p => p.cs[1] - p.cs[0]), usos = {}, visto = new Set(); rumos.forEach(d => { usos[d] = (usos[d] || 0) + 1; }); assert(Object.keys(usos).length >= 6, 'seis direções ou mais'); assert(Math.max(...Object.values(usos)) <= 4 && (usos[1] || 0) <= 2, 'quase nada deitado para a frente');
  a.pal.forEach(p => { const c = p.cs.filter(q => visto.has(q)).length; cruzes += c; p.cs.forEach(q => visto.add(q)); });
  for (const [i, p] of a.pal.entries()) { assert.equal(p.cs.map(q => a.g[q]).join(''), p.L); const f = p.cs.at(-1), z = p.cs[0]; igual(R.reta(z, f % n, f / n | 0, n), p.cs, 'linha reta'); assert.equal(R.palavraEm(a, p.cs, []), i); assert.equal(R.palavraEm(a, R.reta(f, z % n, z / n | 0, n), []), i, 'também de trás para a frente'); assert.equal(R.palavraEm(a, p.cs, [{ i }]), -1, 'só uma vez'); }
  const b = R.montarCruz(x, k); igual(b, R.montarCruz(x, k)); assert(b.pal.length >= 5 && b.larg <= 9 && b.alt <= 8, 'tamanho'); palavras += b.pal.length;
  const cheias = new Set(); b.pal.forEach((p, i) => { assert.equal(p.cs.map(q => b.g[q]).join(''), p.L); const livres = p.cs.filter(q => !cheias.has(q)); assert(livres.length && (!i || livres.length < p.cs.length), 'cruza outra e sobra letra'); p.cs.forEach(q => cheias.add(q)); });
  /* Toda sequência de duas letras ou mais, deitada ou em pé, é uma das palavras. */
  const ler2 = (n, m, em) => { for (let i = 0; i < n; i++) { let t = ''; for (let j = 0; j <= m; j++) { const l = j < m ? b.g[em(i, j)] : ''; if (l) t += l; else { if (t.length > 1) assert(b.pal.some(p => p.L === t), 'sequência solta: ' + t); t = ''; } } } }; ler2(b.alt, b.larg, (i, j) => i * b.larg + j); ler2(b.larg, b.alt, (i, j) => j * b.larg + i);
}
igual(R.encaixar(['', 'a', '', 'a'], ['c']), { casas: ['c', 'a', '', 'a'], cursor: 2, cheia: false }); assert(R.completou(['', 'a', '', 'a'], [...'cs'], 'casa')); assert(R.completou(['', 'a', '', 'a'], [...'casa'], 'casa')); assert(!R.completou(['', 'a', '', 'a'], [...'ct'], 'casa')); assert(R.completou(['a', '', ''], [...'ave'], 'ave')); assert(R.completou(['a', '', '', ''], [...'nta'], 'anta'));

// níveis, peças e campeonato
igual([1, 2, 3, 4, 5, 10, 15].map(R.vitoriasPara), [0, 1, 2, 4, 6, 25, 56]); igual([0, 1, 2, 3, 4, 55, 56].map(R.nivelCom), [1, 2, 3, 3, 4, 14, 15]);
for (const T of [R.LIBERA, R.TITULOS]) for (const n in T) for (const [k, i] of R.pecasDe(T, n)) { assert(i >= 0, 'peça que não existe no nível ' + n); assert(!R.liberada({ v: 0, tt: 0, tem: [] }, k, i)); assert(R.liberada({ v: 56, tt: 5, tem: [] }, k, i)); }
const fechadas = v => R.CAMPOS.reduce((s, [, , L], k) => s + L.filter((_, i) => !R.liberada({ v, tt: 0, tem: [] }, k, i)).length, 0); for (let n = 2; n <= 15; n++) assert(fechadas(R.vitoriasPara(n)) < fechadas(R.vitoriasPara(n) - 1), 'todo nível libera alguma peça'); assert.equal(fechadas(56), 4, 'no nível 15 só faltam as de campeonato');
for (let s = 0; s < 300; s++) { const k = R.chave(s * 7919); igual([...k.casas].sort((a, b) => a - b), [-1, 0, 1, 2, 3, 4, 5, 6]); assert(k.rivais[0] < k.rivais[1] && k.rivais[1] < k.rivais[2], 'cada fase é mais difícil'); assert.equal(k.foraNa(1).length, 4); assert.equal(k.foraNa(2).length, 6); assert(k.rivais.every((r, f) => !k.foraNa(f).includes(k.casas.indexOf(r)))); }
// estatísticas
const e = R.contaZero(), soma = (p, v) => R.somarPartida(e, p, v, 1000); igual([e.p, e.v, e.s, e.u], [0, 0, 0, '']);
soma({ jogo: 'palpite', placar: [[3, 0], [0, 4], [5, 5], [6, 0]] }, true); igual(e.j.palpite, { p: 1, v: 1, r: 4, a: 3, t: 14, b: 0, d: [0, 0, 1, 0, 1, 1] }, 'só contam as suas rodadas e tentativas');
soma({ jogo: 'caca', comeca: 0, placar: [1, 1, 1, 0, 1, 1, 0, 1, 1], seg: 81.6 }, true); igual(e.j.caca, { p: 1, v: 1, r: 5, a: 4, t: 82, b: 1, d: [0, 0, 0, 0, 0, 0] }, 'turnos ímpares são do oponente; três seguidas roubam uma vida');
soma({ jogo: 'cruz', comeca: 1, placar: [1, 0, 1, 1, 1] }, false); igual([e.j.cruz.r, e.j.cruz.a, e.j.cruz.v], [2, 1, 0], 'quem começa é o oponente'); igual([e.p, e.v, e.s, e.m, e.u, e.desde], [3, 2, 0, 2, '110', 1000]);
for (let i = 0; i < 20; i++) soma({ jogo: 'cruz', placar: [1] }, true); igual([e.s, e.m, e.u.length], [20, 20, 12]); igual(R.arrumarContas(JSON.parse(JSON.stringify(e))), e, 'salvar e reler não muda nada');
for (const ruim of [null, 7, 'x', [], {}, { p: -3, v: 9, s: 1.5, m: 'a', u: '10x', j: { palpite: { p: 2, v: 5, a: 9, r: 1, d: 'oi' }, outro: { p: 1 } } }, { p: 1e99, j: null, desde: 1e99 }, JSON.parse('{"j":{"__proto__":{"p":3}}}')]) { const q = R.arrumarContas(ruim); assert(q.v <= q.p && q.m >= q.s && q.u === '' && Object.keys(q.j).join() === 'palpite,caca,cruz' && Object.values(q.j).every(o => o.v <= o.p && o.a <= o.r && o.d.length === 6 && o.d.every(Number.isInteger)), 'perfil estranho vira números coerentes'); }
igual([R.parteDe(1, 3), R.parteDe(0, 0), R.parteDe(5, 5)], [33, 0, 100]); igual(R.colecao({ v: 0, tt: 0, tem: [] })[0], 0); { const [t, h] = R.colecao({ v: 56, tt: 5, tem: [] }); assert.equal(t, h); assert.equal(h, fechadas(0) ); }
console.log('regras: ok,', R.LETRAS.map(n => `${n} letras: ${R.RESP[n].length} sorteáveis e ${R.EXIBE[n].size} aceitas`).join('; ') + ';', B.length, 'pistas; cruzadas com', (palavras / 1000).toFixed(1), 'palavras e caça-palavras com', (cruzes / 1000).toFixed(1), 'cruzamentos, em média');
