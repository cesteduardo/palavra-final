/* Níveis e peças. As vitórias (contra a máquina, no campeonato e online) sobem o nível, e cada
   nível libera um mascote, roupas e sons de teclado. Os títulos de campeonato liberam peças próprias.
   O que não está aqui é livre desde o começo: corpo, rosto, cabelo, cores, golpes,
   comemorações, temperamentos e as roupas básicas.                                       */
const LIBERA = {
  2: { mascote:['Pato'], tecl:['Vermelho'], pes:['Bota'], topo:['Social'], chapeu:['Bandana'] },
  3: { mascote:['Sapo'], tecl:['Amarelo'], chapeu:['Jornal'], baixo:['Rasgada'], topo:['Xadrez'], costas:['Violão'] },
  4: { mascote:['Galinha'], topo:['Bolinhas'], chapeu:['Palha', 'Flor'] },
  5: { mascote:['Coruja'], tecl:['Marrom'], topo:['Jaqueta'], baixo:['Listrada'], chapeu:['Fone', 'Hélice'] },
  6: { mascote:['Tatu'], topo:['Camisa 10'], costas:['Casco'], chapeu:['Cacto'] },
  7: { mascote:['Jabuti'], tecl:['Azul'], topo:['Vestido'], baixo:['Saião'], costas:['Capa'], chapeu:['Cozinheiro'] },
  8: { mascote:['Arara'], topo:['Coração'], pes:['Patins'], chapeu:['Gatinho'] },
  9: { mascote:['Geleia'], tecl:['Preto'], topo:['Poncho'], costas:['Balão'], chapeu:['Melancia'] },
  10: { mascote:['Capivara'], topo:['Quimono'], baixo:['Samba-canção'], chapeu:['Cangaceiro'] },
  11: { mascote:['Peixe no aquário'], tecl:['Turquesa'], pes:['Pé de pato'], chapeu:['Peixe', 'Cartola'] },
  12: { mascote:['Livro vivo'], topo:['Terno'], chapeu:['Bruxa', 'Pirata'] },
  13: { mascote:['Onça'], tecl:['Roxo'], topo:['Esqueleto'], costas:['Espada'], chapeu:['Chifres'] },
  14: { mascote:['Fantasma'], costas:['Asas de morcego'], chapeu:['Auréola', 'Astronauta'] },
  15: { mascote:['Dragão'], tecl:['Creamy'], topo:['Armadura'], costas:['Mochilão a jato', 'Asas de anjo'] },
};
const TITULOS = { 1:{ chapeu:['Louros'] }, 2:{ topo:['Campeão'] }, 3:{ mascote:['Taça'] }, 5:{ chapeu:['Coroa'] } };

const cadaPeca = (tabela, fn) => { for (const n in tabela) for (const id in tabela[n]) for (const nome of tabela[n][id]) { const k = CAMPO[id]; fn(+n, k, CAMPOS[k][2].findIndex(o => o.n === nome)); } };
cadaPeca(LIBERA, (n, k, i) => { CAMPOS[k][2][i].nv = n; });
cadaPeca(TITULOS, (n, k, i) => { CAMPOS[k][2][i].tt = n; });
const pecasDe = (tabela, n) => { const l = []; cadaPeca({ [n]:tabela[n] || {} }, (_, k, i) => l.push([k, i])); return l; };

const codPeca = (k, i) => k.toString(36) + i.toString(36);
/* q: perfil. tem guarda peças que a pessoa já usava antes de existirem níveis: continuam dela. */
const liberada = (q, k, i) => { const o = CAMPOS[k][2][i]; return !(o.nv > nivelCom(q.v)) && !(o.tt > q.tt) || q.tem.includes(codPeca(k, i)); };

/* Perfis de antes dos níveis: ficam as peças em uso e as que as vitórias já tinham liberado. */
const ANTES = { chapeu:{ Cartola:2, Astronauta:3, Coroa:5, Chifres:8, 'Auréola':12 }, mascote:{ Fantasma:4 }, costas:{ 'Asas de anjo':6 } };
function pecasDeAntes(avatares, vitorias) {
  const t = new Set(), por = (k, i) => { const o = CAMPOS[k][2][i]; if (o.nv || o.tt) t.add(codPeca(k, i)); };
  for (const a of avatares) lerAvatar(a).forEach((i, k) => por(k, i));
  for (const id in ANTES) for (const nome in ANTES[id]) if (vitorias >= ANTES[id][nome]) por(CAMPO[id], CAMPOS[CAMPO[id]][2].findIndex(o => o.n === nome));
  return [...t];
}

/* Estatísticas do perfil. Contam as partidas terminadas contra a máquina, no campeonato e online.
   desde: quando começou a contar. p partidas, v vitórias, s sequência atual, m melhor sequência,
   u últimas partidas (1 venceu, 0 perdeu). Em cada jogo: r rodadas ou turnos seus, a palavras
   certas, t tentativas gastas nas certas (Palpite) ou décimos de segundo (turnos), b vidas
   roubadas, d quantas palavras saíram em cada tentativa.                                   */
const ULTIMAS = 12, NUM_JOGO = ['p', 'v', 'r', 'a', 't', 'b'], contaZero = () => ({ desde:0, p:0, v:0, s:0, m:0, u:'', j:Object.fromEntries(Object.keys(JOGOS).map(k => [k, { p:0, v:0, r:0, a:0, t:0, b:0, d:[0, 0, 0, 0, 0, 0] }])) });
/* O perfil pode vir de outra versão ou de outro aparelho: só entram números inteiros e coerentes. */
function arrumarContas(x) {
  const q = contaZero(), n = v => Number.isSafeInteger(v) && v > 0 ? Math.min(v, 1e9) : 0; if (!x || typeof x !== 'object') return q;
  for (const k of ['desde', 'p', 's', 'm']) q[k] = k === 'desde' ? (Number.isSafeInteger(x[k]) && x[k] > 0 && x[k] < 8e15 ? x[k] : 0) : n(x[k]); q.v = Math.min(n(x.v), q.p); q.m = Math.max(q.m, q.s); q.u = typeof x.u === 'string' && /^[01]*$/.test(x.u) ? x.u.slice(-ULTIMAS) : '';
  for (const k in q.j) { const o = x.j && Object.hasOwn(x.j, k) ? x.j[k] : null; if (!o) continue; for (const c of NUM_JOGO) q.j[k][c] = n(o[c]); q.j[k].v = Math.min(q.j[k].v, q.j[k].p); q.j[k].a = Math.min(q.j[k].a, q.j[k].r); if (Array.isArray(o.d)) q.j[k].d = q.j[k].d.map((_, i) => n(o.d[i])); }
  return q;
}
/* Soma uma partida terminada. seg: décimos de segundo que você gastou nas palavras achadas. */
function somarPartida(q, { jogo, placar, comeca = 0, seg = 0 }, venceu, hoje) {
  const o = q.j[jogo]; q.desde ||= hoje; q.p++; o.p++; if (venceu) { q.v++; o.v++; q.s++; q.m = Math.max(q.m, q.s); } else q.s = 0; q.u = (q.u + (venceu ? 1 : 0)).slice(-ULTIMAS);
  if (jogo === 'palpite') for (const [n] of placar) { o.r++; if (n) { o.a++; o.t += n; o.d[Math.min(6, n) - 1]++; } }
  else { let seq = 0; placar.forEach((ok, t) => { if (quemJoga(comeca, t)) return; o.r++; if (!ok) { seq = 0; return; } o.a++; if (++seq === SEQUENCIA) { seq = 0; o.b++; } }); o.t += Math.round(seg); }
  return q;
}
const parteDe = (a, b) => b ? Math.round(a / b * 100) : 0;
/* Peças que dependem de nível ou título: quantas a pessoa já tem, e quantas existem. */
const colecao = q => { let tem = 0, ha = 0; for (const t of [LIBERA, TITULOS]) cadaPeca(t, (_, k, i) => { ha++; if (liberada(q, k, i)) tem++; }); return [tem, ha]; };
