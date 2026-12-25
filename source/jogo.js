/* Telas e fluxo da partida. */
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); for (const k in props) if (k.includes('-') || k === 'role') e.setAttribute(k, props[k]); e.append(...filhos); return e; };
const av = o => { const a = CAMPOS.map(() => 0); for (const k in o) a[CAMPO[k]] = o[k]; return escreverAvatar(a); };
const limparNome = (s, padrao) => String(s ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 14) || padrao;

/* Oponentes em ordem de força. foco: o quanto jogam bem. ritmo: segundos entre uma tentativa e outra no Palpite. */
const BOTS = [
  { n:'Dona Vírgula', foco:.15, ritmo:[13, 24], a:av({ pele:1, cabelo:3, corCabelo:5, rosto:1, topo:16, corTopo:7, corPes:5, olhos:5, boca:8, mascote:5, golpe:8, festa:2, jeito:2, corpo:1, voz:1, tecl:3 }) },
  { n:'Tia Reticência', foco:.25, ritmo:[12, 22], a:av({ pele:3, cabelo:5, corCabelo:11, rosto:1, topo:15, corTopo:6, corBaixo:5, corPes:5, olhos:3, mascote:6, golpe:4, festa:2, jeito:5, corpo:5, voz:0, tecl:8 }) },
  { n:'Seu Trema', foco:.38, ritmo:[11, 20], a:av({ pele:1, cabelo:10, corCabelo:5, rosto:3, topo:4, corTopo:4, corBaixo:11, pes:1, corPes:11, olhos:1, boca:6, chapeu:2, mascote:10, golpe:7, jeito:6, corpo:5, voz:3, tecl:5 }) },
  { n:'Zé Crase', foco:.5, ritmo:[9, 17], a:av({ pele:3, cabelo:0, corCabelo:0, rosto:3, topo:6, corTopo:2, baixo:1, corBaixo:4, pes:2, corPes:1, olhos:2, boca:2, chapeu:15, corChapeu:11, mascote:1, golpe:5, festa:0, jeito:1, corpo:4, voz:2, tecl:1 }) },
  { n:'Prof. Cedilha', foco:.68, ritmo:[8, 15], a:av({ pele:5, cabelo:1, corCabelo:0, rosto:1, topo:16, corTopo:7, corPes:1, boca:8, mascote:8, golpe:6, festa:1, jeito:7, corpo:3, voz:0, tecl:4 }) },
  { n:'Conde Aspas', foco:.8, ritmo:[7, 13], a:av({ pele:9, cabelo:12, corCabelo:0, topo:9, corTopo:0, corBaixo:5, corPes:5, olhos:3, boca:5, chapeu:7, corChapeu:5, costas:7, corCostas:5, mascote:11, golpe:1, festa:4, jeito:3, corpo:2, voz:2, tecl:7 }) },
  { n:'Dr. Hífen', foco:.92, ritmo:[6, 11], a:av({ pele:0, cabelo:12, corCabelo:0, rosto:9, topo:9, corTopo:5, corBaixo:5, corPes:5, olhos:3, boca:1, costas:1, corCostas:0, mascote:2, golpe:3, festa:4, jeito:3, corpo:2, voz:4, tecl:6 }) },
];
const NIVEIS = [['Fácil', 0], ['Médio', 3], ['Difícil', 6]];
const MODELOS = [
  av({ pele:4, cabelo:1, corCabelo:0, topo:3, corTopo:1, corBaixo:3, corPes:0, mascote:1, jeito:0 }),
  av({ pele:2, cabelo:18, corCabelo:4, topo:1, corTopo:5, corBaixo:9, corPes:11, olhos:2, golpe:3, festa:3, jeito:1, corpo:4, voz:3 }),
  av({ pele:1, cabelo:7, corCabelo:7, topo:7, corTopo:10, baixo:2, corBaixo:10, corPes:4, olhos:0, golpe:2, mascote:2, festa:1, jeito:5, corpo:1, voz:1 }),
  av({ pele:6, cabelo:10, topo:2, corTopo:8, corBaixo:11, pes:3, olhos:4, boca:0, golpe:1, festa:2, jeito:4, corpo:2, voz:5 }),
];

// ---------- perfil: grava no aparelho e, quando a página permite, na conta de quem joga
const CHAVE = 'palavra-final', CONTRA = [['maquina', 'Máquina'], ['local', 'Dois aqui'], ['online', 'Online'], ['copa', 'Campeonato']];
let perfil = { n:'Você', slots:MODELOS.slice(), ativo:0, p2:{ n:'Jogador 2', a:MODELOS[2] }, jogo:'palpite', letras:5, vidas:5, contra:'maquina', nivel:0, som:2, v:0, tt:0, tem:[], copa:null, porta:'campanha', camp:'0000000', viu:'', e:contaZero(), t:0 };
const arrumar = p => {
  const q = { ...perfil, ...p }, cod = (c, d) => typeof c === 'string' && /^[0-9a-z]{1,40}$/.test(c) ? escreverAvatar(lerAvatar(c)) : d;
  q.n = limparNome(q.n, 'Você'); q.slots = MODELOS.map((m, i) => cod(q.slots?.[i], m)); q.ativo = q.ativo >= 0 && q.ativo < 4 ? q.ativo | 0 : 0;
  q.p2 = { n:limparNome(q.p2?.n, 'Jogador 2'), a:cod(q.p2?.a, MODELOS[2]) }; if (!VIDAS.includes(q.vidas)) q.vidas = 5; if (!LETRAS.includes(q.letras)) q.letras = 5; if (!Object.hasOwn(JOGOS, q.jogo)) q.jogo = 'palpite'; if (!NIVEIS[q.nivel]) q.nivel = 0;
  if (!CONTRA.some(c => c[0] === q.contra)) q.contra = 'maquina'; q.v = Math.max(0, q.v | 0); q.tt = Math.max(0, q.tt | 0);
  if (!/^[0-7]{7}$/.test(q.camp)) q.camp = '0000000'; if (q.porta !== 'campanha' && !Object.hasOwn(JOGOS, q.porta)) q.porta = 'campanha'; q.viu = typeof q.viu === 'string' ? q.viu.slice(0, 40) : '';
  q.e = arrumarContas(p.e); q.tem = Array.isArray(p.tem) ? p.tem.filter(x => typeof x === 'string').slice(0, 99) : pecasDeAntes([...q.slots, q.p2.a], q.v);
  /* 'termo': como o Palpite se chamava nos primeiros perfis salvos. */
  const c = q.copa?.jogo === 'termo' ? { ...q.copa, jogo:'palpite' } : q.copa; q.copa = c && Number.isInteger(c.s) && FASES[c.f] && Object.hasOwn(JOGOS, c.jogo) && LETRAS.includes(c.n) && VIDAS.includes(c.v) ? c : null; q.som = [0, 1, 2].includes(q.som) ? q.som : 2; return q;
};
try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s) perfil = arrumar(s); } catch {}
let docPerfil = null, esperaSalvar = 0;
function salvar() {
  perfil.t = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(perfil)); } catch {}
  clearTimeout(esperaSalvar); esperaSalvar = setTimeout(() => docPerfil?.set({ ...perfil }).catch(() => {}), 1200);
}
async function ligarConta() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
    const doc = db.doc(`data/users/${await user.id()}/perfil`), s = await doc.get(); if (s.metadata?.fromCache) return;
    docPerfil = doc; const d = s.exists ? s.data() : null;
    if (d && d.t > perfil.t) { perfil = arrumar(JSON.parse(JSON.stringify(d))); try { localStorage.setItem(CHAVE, JSON.stringify(perfil)); } catch {} if (noMenu(tela)) { DESENHAR[tela](); mostrarRival(false); } else if (tela === 'numeros') desenharNumeros(); apresentar(); }
    else if (perfil.t) doc.set({ ...perfil }).catch(() => {});
  } catch {}
}
const meuAvatar = () => perfil.slots[perfil.ativo];

// ---------- telas
let tela = ''; const DESENHAR = { inicio:() => desenharInicio(), preparo:() => desenharPreparo(), campanha:() => desenharCampanha() }, noMenu = t => Object.hasOwn(DESENHAR, t);
function irPara(t) {
  /* Entre as telas do menu a cena é a mesma: só os controles trocam, sem cortina. */
  if (tela && tela !== t) { if (!(noMenu(tela) && noMenu(t))) Efeitos.trocar(); Som.troca(); }
  const mesma = noMenu(tela) && noMenu(t); tela = t; $('app').dataset.tela = t; for (const n of ['inicio', 'campanha', 'preparo', 'luta', 'atelie', 'numeros']) $(n).hidden = n !== t;
  if (!mesma) Arena.cena(t === 'numeros' ? 'atelie' : noMenu(t) ? 'inicio' : t); t === 'inicio' ? Titulo.entrar() : Titulo.sair();
  pararArte(); if (!noMenu(t)) return; DESENHAR[t](); mostrarRival(false);
  (t !== 'preparo' ? portas().querySelector('.esta') : $('jogar').hidden ? $('contra').querySelector('[aria-pressed=true]') : $('jogar')).focus({ preventScroll:true });
}
function desenho(canvasOrigem) { const c = novaTela(canvasOrigem.width, canvasOrigem.height); c.getContext('2d').drawImage(canvasOrigem, 0, 0); return c; }
const opcao = (texto, marcada, acao, extra = {}) => { const b = el('button', { className:'op', type:'button', textContent:texto, onclick:acao, ...extra }); b.setAttribute('aria-pressed', marcada); return b; };
const marcar = (pai, i) => [...pai.querySelectorAll('.op')].forEach((b, k) => b.setAttribute('aria-pressed', k === i));

const rivalDaCopa = () => BOTS[chave(perfil.copa.s).rivais[perfil.copa.f]];
function mostrarRival(entrar) {
  Arena.lutador(0, meuAvatar());
  const a = tela === 'campanha' ? BOTS[advers].a : tela === 'inicio' && perfil.porta === 'campanha' ? BOTS[daVezNaCampanha()].a : perfil.contra === 'local' ? perfil.p2.a : perfil.contra === 'maquina' ? BOTS[NIVEIS[perfil.nivel][1]].a : perfil.contra === 'copa' ? (perfil.copa ? rivalDaCopa() : BOTS[6]).a : Sala.outros()[0]?.presence.a;
  a ? Arena.lutador(1, escreverAvatar(lerAvatar(a)), entrar) : Arena.tirar(1);
}
/* Figura de cada jogo: nove casas. 0 vazia, 1 amarela, 2 verde, 3 creme. */
const FIGURAS = { palpite:'010102222', caca:'300020003'.replace(/[23]/g, '1'), cruz:'030333030' };
function figura(k) { const c = novaTela(17, 17), g = c.getContext('2d'); [...FIGURAS[k]].forEach((v, i) => ret(g, ['#3f63c8', '#f2b632', '#3fa34d', '#f6ecd2'][v], i % 3 * 6, (i / 3 | 0) * 6, 5, 5)); return c; }
/* Desenhos dos botões, em uma cor só. */
/* Ícones: cada letra é uma cor da paleta. O contorno escuro é calculado, sempre de um pixel. */
const TINTAS = { w:'#fffaf0', s:'#cdbb98', y:'#ffcf3f', o:'#c4861d', r:'#e8553f', R:'#a12b22', g:'#3fa34d', G:'#74cd7c', d:'#2b7440', b:'#3f63c8', n:'#1a1424', p:'#eab07c', q:'#c98a55', c:'#5b3420' };
const DESENHOS = {
  camisa:'...yy..yy...|.yyyyooyyyy.|yyyyyyyyyyyy|yyyyyyyyyyyy|oo.yyyyyy.oo|...yyyyyy...|...yyyyyy...|...yyyyyy...|...yyyyyy...|...oooooo...',
  barras:'........GGG.|........ggg.|........ggg.|....yyy.ggg.|....yyy.ggg.|....yyy.ggg.|rrr.yyy.ggg.|rrr.yyy.ggg.|rrr.yyy.ggg.|rrr.yyy.ggg.|RRR.ooo.ddd.',
  livro:'.wwww..wwww.|wwwwwwwwwwww|wbbbwsswbbbw|wwwwwsswwwww|wbbbwsswbbbw|wwwwwsswwwww|wbbwwsswbbww|wwwwwsswwwww|rwwwwsswwwwr|rrrrrrrrrrrr|.RRRRRRRRRR.',
  som0:'.....w......|....ww......|..wwww.r..r.|wwwwww.rrrr.|wwwwww..rr..|ssssss..rr..|ssssss.rrrr.|..ssss.R..R.|....ss......|.....s......',
  som1:'.....w......|....ww......|..wwww......|wwwwww.y....|wwwwww..y...|ssssss..y...|ssssss.y....|..ssss......|....ss......|.....s......',
  som2:'.....w...y..|....ww....y.|..wwww.....y|wwwwww.y...y|wwwwww..y..y|ssssss..y..y|ssssss.y...y|..ssss.....y|....ss....y.|.....s...y..',
  pausa:'.www..www.|.www..www.|.www..www.|.www..www.|.www..www.|.www..www.|.www..www.|.www..www.|.sss..sss.',
  volta:'....w......|...ww......|..www......|.wwwwwwwwww|wwwwwwwwwww|sssssssssss|.ssssssssss|..sss......|...ss......|....s......',
  desfazer:'...w.......|..ww.......|.wwwwwww...|wwwwwwwww..|.wwwwwwwww.|..ww...www.|...w...www.|......wwww.|..wwwwwww..|..ssssss...',
  jogar:'www.......|wwwww.....|wwwwwww...|wwwwwwwww.|wwwwwwwwww|ssssssssss|sssssssss.|sssssss...|sssss.....|sss.......',
  tique:'..........|........ww|.......www|ww....www.|www..www..|.wwwwww...|..wwww....|...ss.....',
  certo:'.GGGGGGGGGG.|gggggggggggg|gggggggggwwg|ggggggggwwwg|gwwggggwwwgg|gwwwggwwwggg|ggwwwwwwgggg|gggwwwwggggg|ggggwwgggggg|gggggggggggg|.dddddddddd.',
  dado:'.wwwwwwwwww.|wwwwwwwwwwww|wwrrwwwwrrww|wwrrwwwwrrww|wwwwwwwwwwww|wwwwwrrwwwww|wwwwwrrwwwww|wwwwwwwwwwww|wwrrwwwwrrww|wwrrwwwwrrww|ssssssssssss|.ssssssssss.',
  rosto:'...cccccc...|..cccccccc..|.cccccccccc.|.ccppppppcc.|.cppppppppc.|.ppnppppnpp.|.ppnppppnpp.|.pppppppppp.|..pprrrrpp..|..qqqqqqqq..|....qqqq....',
  pata:'...yy..yy...|...yy..yy...|yy.yy..yy.yy|yy........yy|yy..yyyy..yy|...yyyyyy...|..yyyyyyyy..|..yyyyyyyy..|..oooooooo..|...oo..oo...',
  balao:'.wwwwwwwwww.|wwwwwrrwwwww|wwwwwrrwwwww|wwwwwrrwwwww|wwwwwwwwwwww|wwwwwrrwwwww|ssssssssssss|.ssssssssss.|..sss.......|..ss........|..s.........',
  miniCerto:'.GGGGGG.|gggggwwg|gwggwwgg|gwwwwggg|ggwwgggg|.dddddd.', miniTranca:'.wwww.|ww..ww|yyyyyy|yynnyy|yyyyyy|oooooo',
};
function icone(nome) {
  const m = DESENHOS[nome].split('|'), larg = m[0].length, n = nome.startsWith('mini') ? 10 : 14, c = novaTela(n, n), g = c.getContext('2d'), x0 = n - larg >> 1, y0 = n - m.length >> 1, tem = (x, y) => (m[y]?.[x] ?? '.') !== '.';
  for (let y = -1; y <= m.length; y++) for (let x = -1; x <= larg; x++) { if (tem(x, y)) ret(g, TINTAS[m[y][x]], x + x0, y + y0, 1, 1); else if (tem(x - 1, y) || tem(x + 1, y) || tem(x, y - 1) || tem(x, y + 1)) ret(g, '#1a1424', x + x0, y + y0, 1, 1); }
  c.className = 'icone'; c.style.setProperty('--n', n); return c;
}
const SONS = ['Sem som', 'Som baixo', 'Som alto'], mostrarSom = (b = $('som')) => { b.replaceChildren(icone('som' + perfil.som), SONS[perfil.som]); b.title = SONS[perfil.som]; };
const trocarSom = b => { perfil.som = (perfil.som + 1) % 3; Som.nivel = perfil.som; Som.abrir(); mostrarSom(b); Som.acerto(); salvar(); };
const descrever = c => `${JOGOS[c.jogo].n}${c.jogo === 'palpite' ? ` de ${c.n} letras` : ''}, ${c.v} vidas`;

/* O que se faz em cada jogo, no próprio cartão. */
const RESUMOS = { palpite:'5, 6 ou 8 letras', caca:`${JOGOS.caca.seg} segundos`, cruz:`${JOGOS.cruz.seg} segundos` };
/* A figura de cada jogo na tela de título. Ela joga sozinha quando a porta é apontada: passo a passo até o fim. */
const casaArte = (g, x, y, n, [cor, luz, bas], letra, tinta) => { ret(g, cor, x, y, n, n); ret(g, luz, x, y, n, 1); ret(g, bas, x, y + n - 1, n, 1); if (letra) Arena.glifo(g, letra, x + (n - 5 >> 1), y + (n - 7 >> 1), tinta); };
const TOM = { verde:['#3fa34d', '#74cd7c', '#2b7440'], ouro:['#f2b632', '#ffe08a', '#c4861d'], nada:['#3454b4', '#4d70d8', '#263f8e'], vazia:['#1a2c72', '#22388a', '#142360'], creme:['#f6ecd2', '#fffdf4', '#cdbb98'], fosca:['#7f8bbd', '#97a3d4', '#66719f'] };
const ARTES = {
  palpite:[10, (g, q) => ['mel', 'sal', 'sol'].forEach((w, j) => { const v = avaliar(w, 'sol'); [...w].forEach((l, i) => { const n = q - j * 3 - i; casaArte(g, 2 + i * 13, 2 + j * 13, 12, n > 0 ? [TOM.nada, TOM.ouro, TOM.verde][v[i]] : TOM.vazia, n > 0 && l, '#fff'); }); })],
  caca:[6, (g, q) => ['areti', 'bcose', 'luhan', 'pemod', 'gaviu'].forEach((w, j) => [...w].forEach((l, i) => { const x = 1 + i * 8, y = 1 + j * 8; if (i === j && q > i) { ret(g, q > 5 ? '#3fa34d' : '#f2b632', x, y, 8, 8); if (i && q <= 5) ret(g, '#f2b632', x - 1, y - 1, 2, 2); } Arena.glifo(g, l, x + 2, y + 1, i === j && q > i ? q > 5 ? '#fff' : CONTORNO : '#8fa8f0'); }))],
  cruz:[10, (g, q) => [['c', 0, 1, 1], ['r', 1, 1, 2], ['u', 2, 1, 3], ['z', 3, 1, 4], ['a', 3, 0, 5], ['u', 3, 2, 6], ['l', 3, 3, 7], ['e', 0, 0, 8], ['o', 0, 2, 9]].forEach(([l, x, y, n]) => casaArte(g, 1 + x * 10, 1 + y * 10, 9, q >= n ? TOM.creme : TOM.fosca, q >= n && l, CONTORNO))],
};
ARTES.campanha = [6, (g, q) => { ret(g, '#c8437c', 0, 0, 42, 42); const cod = BOTS[daVezNaCampanha()].a; const s = sprite(cod); g.imageSmoothingEnabled = false; g.drawImage(s, (s.width >> 1) - 10, Math.max(0, topoDe(cod) - 1), 21, 21, 0, q & 1 ? 0 : 2, 42, 42); }];
function arte(c, k, q = 99) { const g = c.getContext('2d'); ret(g, '#0e1a4c', 0, 0, 42, 42); ARTES[k][1](g, q); }
let apontada = '', passoArte = 0; const pararArte = () => { clearInterval(passoArte); passoArte = 0; }; const portas = () => $(tela === 'campanha' ? 'duelos' : 'portas');
function porta(k, i, resumo, abrir) {
  const b = el('button', { className:'porta', type:'button', onclick:abrir, onpointerenter:() => apontar(k), onfocus:() => apontar(k) }, novaTela(42, 42), el('span', {}, el('strong', { textContent:JOGOS[k]?.n || 'Campanha' }), el('small', { textContent:resumo }), ...(k === 'campanha' ? [] : [el('em')])));
  b.dataset.jogo = k; b.style.setProperty('--i', i); return b;
}
/* Uma porta de cada vez, pelo mouse ou pelas setas. É ela que o Enter abre. */
function apontar(k, calado) {
  if (k === apontada && !calado) return; if (!calado) Som.escolhe(); apontada = k; pararArte();
  for (const b of portas().children) {
    const sim = b.dataset.jogo === k; b.classList.toggle('esta', sim); b.tabIndex = sim ? 0 : -1; if (!calado && (!sim || calmo.matches)) arte(b.firstChild, b.dataset.jogo);
    if (sim && !calado) { b.focus({ preventScroll:true }); if (!calmo.matches) { let q = 0; arte(b.firstChild, k, 0); passoArte = setInterval(() => { arte(b.firstChild, k, ++q); if (q >= ARTES[k][0]) pararArte(); }, 95); } }
  }
  /* Ao entrar na tela, as figuras ficam para depois da primeira pintura: as portas ainda estão subindo. */
  if (calado) { const d = portas(); requestAnimationFrame(() => setTimeout(() => { for (const b of d.children) if (!b.classList.contains('esta') || !passoArte) arte(b.firstChild, b.dataset.jogo); })); }
}
/* Cada linha de opções: [id, itens [valor, texto, nome por extenso], valor atual, o que fazer ao escolher] */
const LINHAS = [
  ['letras', LETRAS.map(n => [n, n, `${n} letras`]), c => c.n, v => { perfil.letras = v; }],
  ['vidas', VIDAS.map(n => [n, n, `${n} vidas`]), c => c.v, v => { perfil.vidas = v; }],
  ['contra', CONTRA, () => perfil.contra, v => { perfil.contra = v; mostrarRival(true); }],
];
function desenharInicio() {
  const d = $('portas'), vez = daVezNaCampanha(), n = feitos();
  if (!d.children.length) { const c = porta('campanha', 0, '', abrirCampanha); c.classList.add('larga'); c.querySelector('span').append(el('p', { className:'passos' }, ...BOTS.map(() => el('i')))); d.append(c, ...EM_ORDEM.map((k, i) => porta(k, i + 1, RESUMOS[k], () => preparar(k)))); }
  d.querySelector('.larga small').textContent = n === BOTS.length * 3 ? 'Completa' : n ? `${BOTS[vez].n}: ${vencidos(vez)}\u00a0de\u00a03` : 'Vença os sete adversários'; [...d.querySelectorAll('.passos i')].forEach((e, i) => { e.className = perfil.camp[i] === '7' ? 'cheia' : i === vez ? 'vez' : ''; });
  for (const b of d.querySelectorAll('.porta:not(.larga)')) { const v = perfil.e.j[b.dataset.jogo].v; b.querySelector('em').textContent = v ? plural(v, 'vitória', 'vitórias') : ''; }
  apontar(perfil.porta, true); mostrarSom(); acertarHora(); $('meuNome').textContent = perfil.n; desenharNivel();
  const c = perfil.copa; $('continua').hidden = !c; if (c) $('continua').textContent = `Continuar campeonato: ${FASES[c.f].toLowerCase()}`; if (lutaPronta) adiantarMontagem();
}
/* Campeonato em andamento é de um jogo só: quem abre outro jogo cai em Máquina, e o campeonato fica guardado. */
function preparar(k) { if (perfil.contra === 'copa' && perfil.copa && perfil.copa.jogo !== k) perfil.contra = 'maquina'; perfil.jogo = perfil.porta = k; salvar(); irPara('preparo'); }

/* Campanha: um adversário de cada vez, do mais fraco ao mais forte. Para passar, é preciso vencê-lo nos três jogos.
   perfil.camp tem um algarismo por adversário, com um bit para cada jogo vencido: 7 é vencido nos três. */
const NA_CAMPANHA = [[5, 5], [5, 5], [5, 5], [6, 5], [6, 8], [8, 8], [8, 10]];   // letras do Palpite e vidas, por adversário
const EM_ORDEM = Object.keys(JOGOS), venceuNo = (i, k) => +perfil.camp[i] >> EM_ORDEM.indexOf(k) & 1, vencidos = i => EM_ORDEM.filter(k => venceuNo(i, k)).length, feitos = () => BOTS.reduce((s, _, i) => s + vencidos(i), 0);
const daVezNaCampanha = () => { const i = perfil.camp.search(/[^7]/); return i < 0 ? BOTS.length - 1 : i; };
let advers = 0;
function abrirCampanha() { perfil.porta = 'campanha'; advers = daVezNaCampanha(); salvar(); irPara('campanha'); }
function desenharCampanha() {
  const t = $('trilha'), vez = daVezNaCampanha(), b = BOTS[advers], [letras, vidas] = NA_CAMPANHA[advers], faltam = EM_ORDEM.filter(k => !venceuNo(advers, k)), d = $('duelos');
  if (!t.children.length) BOTS.forEach((_, i) => t.append(opcao('', false, () => { if (i === advers) return; advers = i; Som.escolhe(); desenharCampanha(); mostrarRival(true); }, { className:'op retrato' })));
  [...t.children].forEach((e, i) => { e.disabled = i > vez; e.tabIndex = i === advers ? 0 : -1; e.setAttribute('aria-pressed', i === advers); e.classList.toggle('vencido', perfil.camp[i] === '7'); e.title = i > vez ? `Vença ${BOTS[i - 1].n} para abrir` : BOTS[i].n; e.setAttribute('aria-label', e.title); e.replaceChildren(retrato(BOTS[i].a, i > vez), ...(i > vez ? [icone('miniTranca')] : perfil.camp[i] === '7' ? [icone('miniCerto')] : [])); });
  $('feitos').textContent = `${feitos()} de ${BOTS.length * 3} vitórias`; $('qualAdv').textContent = `Adversário ${advers + 1} de ${BOTS.length}`; $('nomeAdv').textContent = b.n;
  $('falta').textContent = !faltam.length ? 'Vencido nos três jogos' : faltam.length === 3 ? 'Vença os três jogos para passar' : `Falta vencer: ${faltam.map(k => JOGOS[k].n).join(' e ')}`;
  if (!d.children.length) d.append(...EM_ORDEM.map((k, i) => porta(k, i, '', () => jogarCampanha(k))));
  [...d.children].forEach((e, i) => { const k = EM_ORDEM[i], ok = venceuNo(advers, k); e.classList.toggle('feita', !!ok); e.querySelector('small').textContent = `${k === 'palpite' ? `${letras} letras, ` : ''}${vidas} vidas`; e.querySelector('em').textContent = ok ? 'Vencido' : ''; e.querySelector('.icone')?.remove(); if (ok) e.append(icone('certo')); });
  apontar(faltam[0] || 'palpite', true); if (lutaPronta) adiantarMontagem();
}
/* Onde começa a cabeça (ou o chapéu) na figura: cada tipo físico tem uma altura. */
const topos = new Map(), topoDe = cod => { if (!topos.has(cod)) { const s = sprite(cod), d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let i = 3; while (i < d.length && !d[i]) i += 4; topos.set(cod, (i >> 2) / s.width | 0); } return topos.get(cod); };
/* Rosto num quadrado. Quem ainda não foi enfrentado aparece só em silhueta. */
function retrato(cod, escuro) { const c = novaTela(20, 20), g = c.getContext('2d'); g.drawImage(sprite(cod), -6, 2 - topoDe(cod)); if (escuro) { g.globalCompositeOperation = 'source-in'; ret(g, '#0a133d', 0, 0, 20, 20); } return c; }
/* Só o rosto, para a barra de título de cada grade. */
const cabeca = cod => { const c = novaTela(14, 14), s = sprite(cod); c.getContext('2d').drawImage(s, 7 - (s.width >> 1), -5 - topoDe(cod)); return c; };
function jogarCampanha(k) { const [n, v] = NA_CAMPANHA[advers]; Som.abrir(); contraMaquina(advers, { jogo:k, n, v, camp:advers }); }
/* Nenhuma linha muda de lugar. No campeonato em andamento, a chave ocupa o lugar das regras, que já estão decididas. */
function desenharPreparo() {
  const copa = perfil.contra === 'copa' ? perfil.copa : null, c = copa || escolhas(), q = $('qual');
  if (q.dataset.jogo !== c.jogo) { q.dataset.jogo = c.jogo; const t = novaTela(42, 42); arte(t, c.jogo); q.replaceChildren(t, JOGOS[c.jogo].n); }
  for (const [id, itens, atual, escolher] of LINHAS) {
    const f = $(id); if (!f.querySelector('.op')) itens.forEach(([v, n, longo]) => f.append(opcao(n, false, () => { escolher(v); Som.escolhe(); salvar(); desenharPreparo(); }, longo ? { 'aria-label':longo } : {})));
    escolherEm(f, itens.findIndex(([v]) => v === atual(c))); 
  }
  $('linhaLetras').hidden = !!copa || c.jogo !== 'palpite'; $('bonus').hidden = !!copa || c.jogo === 'palpite'; $('linhaVidas').hidden = !!copa; $('extra').classList.toggle('copa', !!copa);
  $('jogar').replaceChildren(icone('jogar'), perfil.contra === 'copa' && !copa ? 'Sortear a chave' : 'Jogar'); desenharExtra(); desenharQuem(); if (lutaPronta) adiantarMontagem();
}
/* Os nomes embaixo dos dois personagens. */
function desenharQuem() {
  const c = perfil.copa, o = perfil.contra === 'online' ? Sala.outros()[0] : null, por = (id, n, t) => $(id).replaceChildren(el('strong', { textContent:n }), el('small', { textContent:t }));
  por('quemEu', perfil.contra === 'local' && perfil.n === 'Você' ? 'Jogador 1' : perfil.n, `Nível ${nivelCom(perfil.v)}`);
  if (perfil.contra === 'maquina') por('quemEle', BOTS[NIVEIS[perfil.nivel][1]].n, NIVEIS[perfil.nivel][0]); else if (perfil.contra === 'local') por('quemEle', perfil.p2.n, 'No mesmo teclado');
  else if (perfil.contra === 'copa') c ? por('quemEle', rivalDaCopa().n, FASES[c.f]) : por('quemEle', BOTS[6].n, 'O mais forte'); else o ? por('quemEle', limparNome(o.presence.n, 'Visitante'), 'Online') : por('quemEle', 'Ninguém ainda', 'Online');
}
/* Marca a opção e deixa só ela no caminho do Tab: dentro da linha, anda-se com as setas. */
const escolherEm = (f, i) => { marcar(f, i); f.querySelectorAll('.op').forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; }); };
/* Setas no menu: para cima e para baixo trocam de linha; para os lados, trocam a opção. */
function andarNoMenu(tecla) {
  const linhas = [...$(tela).querySelectorAll('#continua,.porta:last-child,#barra,header,fieldset,.andar,#jogar')].map(l => l.matches('.porta') ? [...l.parentNode.children] : l.matches('button') ? [l] : [...l.querySelectorAll('button')].filter(b => !b.matches(':disabled'))).filter(l => l.length && l[0].offsetParent);
  const foco = document.activeElement, y = linhas.findIndex(l => l.includes(foco)), escolhida = l => l.find(b => b.matches('[aria-pressed=true],.esta')) || l.find(b => b.dataset.jogo === perfil.jogo) || l[0];
  if (y < 0) return (linhas.flat().find(b => b.matches('.esta')) || escolhida(linhas.at(-1))).focus();
  const passo = /Right|Down/.test(tecla) ? 1 : -1; if (/Up|Down/.test(tecla)) return escolhida(linhas[(y + passo + linhas.length) % linhas.length]).focus();
  const l = linhas[y], b = l[(l.indexOf(foco) + passo + l.length) % l.length]; b.focus(); if (b.classList.contains('op')) b.click();
}
/* As horas, na barra do pé. */
function acertarHora() { const h = new Date(); $('hora').textContent = [h.getHours(), h.getMinutes()].map(n => String(n).padStart(2, '0')).join(':'); }
setInterval(() => { if (tela === 'inicio' && !document.hidden) acertarHora(); }, 10000);
/* Nível e quantas vitórias já contam para o próximo. */
function marcasDeNivel() {
  const n = nivelCom(perfil.v), b = el('span', { className:'marcas' }); for (let i = vitoriasPara(n); i < vitoriasPara(n + 1); i++) b.append(el('i', { className:i < perfil.v ? 'cheia' : '' }));
  return [el('b', { textContent:`Nível ${n}` }), b];
}
function desenharNivel() {
  const n = nivelCom(perfil.v) + 1; $('nivel').replaceChildren(...marcasDeNivel(), ...(perfil.tt ? [el('span', { textContent:`${perfil.tt} ${perfil.tt > 1 ? 'títulos' : 'título'}` })] : [])); $('nivel').title = `${faltam(vitoriasPara(n) - perfil.v)} para o nível ${n}`;
}
function campoDeNome() {
  const c = el('input', { maxLength:14, autocomplete:'off', spellcheck:false, placeholder:'Visitante', onchange:() => { perfil.n = limparNome(c.value, 'Você'); salvar(); apresentar(); }, onkeydown:e => { if (e.key === 'Enter') c.blur(); } });
  return el('label', { className:'campo' }, 'Seu nome', c);
}
/* A chave inteira: quatro de cada lado, final no meio. Verde é você, vermelho é o próximo adversário e quem saiu fica apagado. */
function desenharChave(c) {
  const k = chave(c.s), fora = k.foraNa(c.f), t = novaTela(200, 84), g = t.getContext('2d'), rival = [1, 2, 4][c.f];
  const vaga = (fase, x, y, i) => {   // i: quem ocupa a vaga, ou -1 se ainda não se sabe
    const eu = i === 0, dele = i === rival && fase === c.f, saiu = i >= 0 && (fora.includes(i) || fase < c.f && !eu && i === [1, 2, 4][fase]), [cor, luz, bas] = eu ? TOM.verde : dele ? ['#d8432e', '#f7806a', '#a12b22'] : ['#22388a', '#3f5dc0', '#101d52'];
    ret(g, bas, x, y, 20, 18); ret(g, luz, x, y, 20, 1); ret(g, cor, x, y + 1, 20, 16); if (i < 0) return; g.save(); g.beginPath(); g.rect(x, y + 1, 20, 16); g.clip(); g.globalAlpha = saiu ? .3 : 1; const cod = k.casas[i] < 0 ? meuAvatar() : BOTS[k.casas[i]].a; g.drawImage(sprite(cod), x - 6, y + 2 - topoDe(cod)); g.restore();
  };
  for (const lado of [0, 1]) {
    const X = n => lado ? 180 - n : n, fio = (x, y, w, h, ouro) => ret(g, ouro ? '#ffcf3f' : '#3f5dc0', lado ? 200 - x - w : x, y, w, h), b = lado * 4;
    for (const j of [0, 1]) { const y = 8 + j * 44, meu = !b && !j && c.f > 0; fio(20, y, 5, 2); fio(20, y + 22, 5, 2); fio(25, y, 2, 24); if (meu) { fio(20, y, 5, 2, 1); fio(25, y, 2, 13, 1); } fio(25, y + 11, 5, 2, meu); }
    const meu = !b && c.f > 1; fio(50, 19, 5, 2); fio(50, 63, 5, 2); fio(55, 19, 2, 46); if (meu) { fio(50, 19, 5, 2, 1); fio(55, 19, 2, 23, 1); } fio(55, 41, 5, 2, meu); fio(80, 41, 8, 2);
    [0, 1, 2, 3].forEach(i => vaga(0, X(0), i * 22, b + i)); [0, 1].forEach(j => vaga(1, X(30), 11 + j * 44, c.f > 0 ? b + j * 2 : -1)); vaga(2, X(60), 33, c.f > 1 ? b : -1);
  }
  ret(g, '#c4861d', 93, 36, 14, 8); ret(g, '#ffcf3f', 95, 34, 10, 11); ret(g, '#fff0ae', 96, 35, 2, 7); ret(g, '#ffcf3f', 99, 45, 2, 4); ret(g, '#c4861d', 95, 49, 10, 2);
  t.className = 'chave'; t.setAttribute('role', 'img'); t.setAttribute('aria-label', `${FASES[c.f]}: você contra ${rivalDaCopa().n}. ${8 - fora.length} participantes ainda no campeonato.`); return t;
}
let extraAtual = '';
function desenharExtra() {
  if (tela !== 'preparo') return;
  const x = $('extra'), online = perfil.contra === 'online'; $('jogar').hidden = online;
  const outros = online ? Sala.outros().slice(0, 8) : [], assinatura = perfil.contra + JSON.stringify(perfil.copa) + (online ? Sala.estado + (convite?.to || '') + outros.map(p => p.peer + p.presence.n + p.presence.a + p.presence.s).join() : perfil.nivel + perfil.p2.n);
  if (assinatura === extraAtual && x.childNodes.length) return; extraAtual = assinatura;
  // online, o campo de nome fica fora da lista para não perder o foco quando alguém entra ou sai
  let lista = x; if (online && Sala.estado === 'dentro') { lista = x.querySelector('.presentes'); if (!lista) { lista = el('div', { className:'presentes' }); x.replaceChildren(...(perfil.n === 'Você' ? [campoDeNome()] : []), lista); } } lista.replaceChildren(); const par = (n, ...c) => el('div', { className:'par' }, el('span', { textContent:n }), ...c);
  if (perfil.contra === 'maquina') {
    const f = el('fieldset', { className:'trilho', 'aria-label':'Dificuldade' });
    NIVEIS.forEach(([n], i) => f.append(opcao(n, false, () => { perfil.nivel = i; escolherEm(f, i); desenharQuem(); mostrarRival(true); Som.escolhe(); salvar(); }))); escolherEm(f, perfil.nivel); x.append(par('Dificuldade', f));
  } else if (perfil.contra === 'copa') {
    const c = perfil.copa; if (!c) x.append(par('Torneio', el('p', { className:'menor', textContent:'Três vitórias seguidas levam o título. As regras escolhidas aqui valem até o fim.' })));
    else x.append(el('div', { className:'andar' }, el('div', { className:'fase' }, el('strong', { textContent:FASES[c.f] }), el('span', { textContent:`Contra ${rivalDaCopa().n}` }), el('button', { className:'texto', textContent:'Recomeçar', onclick:() => confirmar('Recomeçar o campeonato?', `Você está na fase: ${FASES[c.f].toLowerCase()}. Ela se perde.`, 'Recomeçar', () => { perfil.copa = null; salvar(); desenharPreparo(); mostrarRival(true); }) })), desenharChave(c)));
  } else if (perfil.contra === 'local') {
    x.append(par('Jogador 2', el('button', { className:'andar', textContent:'Mudar nome e personagem', onclick:() => abrirAtelie('p2') })));
  } else if (Sala.estado !== 'dentro') {
    x.append(el('p', { textContent:Sala.estado === 'ligando' ? 'Conectando…' : 'O duelo online não está disponível neste acesso.' }));
  } else if (!outros.length) {
    lista.append(el('p', { textContent:'Ninguém mais está aqui agora. Convide alguém e espere nesta tela.' }), el('claude-share'));
  } else for (const p of outros) {
    const livre = p.presence.s !== 'duelo', esperando = convite?.to === p.peer, nome = limparNome(p.presence.n, 'Visitante');
    lista.append(el('div', { className:'linha' }, desenho(sprite(escreverAvatar(lerAvatar(p.presence.a)), 'parado0')), el('span', { textContent:p.isMe ? `${nome} (outra aba)` : nome }),
      el('button', { className:'forte', disabled:!livre, textContent:!livre ? 'Em duelo' : esperando ? 'Cancelar' : 'Desafiar', onclick:() => esperando ? cancelarConvite() : desafiar(p.peer) })));
  }
}

// ---------- partida
let P = null, grades = [], teclas = {}, digitado = [], cursor = 0, relogioId = 0;
let pular = null, pularEm = 0;   // fora do online, Enter ou toque adianta o resultado da rodada
const adiantar = () => { if (pular && !parouEm && P?.fase === 'mostra' && P.modo !== 'online' && agora() > pularEm) pular(); };
/* Relógio da partida. Na pausa ele para, e tudo o que depende dele espera junto: prazos, jogadas da máquina e os passos marcados com depois(). */
let parouEm = 0, perdido = 0, naFila = [];
const agora = () => (parouEm || Date.now()) - perdido, local = () => P.modo === 'local';
const depois = (ms, fn) => { const m = P, em = agora() + ms, ver = () => { if (!P || P !== m) return; if (parouEm) return naFila.push(ver); const falta = em - agora(); falta > 3 ? setTimeout(ver, falta) : fn(); }; setTimeout(ver, ms); };
/* Contra a máquina e online, a palavra é a mesma. Em “Dois aqui” os dois veem a tela, então cada um tem a sua. */
const palavra = i => palavraDaRodada(P.sem, local() ? P.r * 2 + i : P.r, P.n);
const turno = () => P.jogo !== 'palpite', vidasAgora = () => turno() ? andamento(P.v, P.comeca, P.placar).v : contarVidas(P.v, P.placar);
/* O som do teclado é de quem digita. */
const tecladoDe = i => lerAvatar(P.j[i].a)[CAMPO.tecl];
const ativo = () => local() ? P.vezDe ?? 0 : 0, chutes = i => P.g[i][P.r] || [];
const nome = i => P.j[i].n, voce = i => !local() && i === 0;
const dizer = (t, ruim) => { const a = $('aviso'); if (a.textContent !== t && t) mexer(a, ['translateY(-9px) scale(.86)', 'translateY(2px) scale(1.05)', 'none'], 170); a.textContent = t; a.className = ''; if (ruim) { void a.offsetWidth; a.classList.add('ruim'); const m = P; setTimeout(() => { if (P === m && P?.fase === 'joga' && a.textContent === t) P.guia && GUIA[P.jogo][P.guia - 1] ? guiar(P.guia) : dizer(turno() ? textoVez() : local() ? `Vez de ${nome(P.vezDe)}` : `Rodada ${P.r + 1}`); }, 1800); } };
/* Primeira partida de cada jogo contra a máquina: o relógio espera, e a faixa do alto diz o que fazer.
   P.guia: 1 espera o primeiro gesto, 2 e 3 são as dicas seguintes, 0 é partida comum. */
const conhece = k => perfil.viu.includes(k) || perfil.e.j[k].p > 0, aprendeu = k => { if (!perfil.viu.includes(k)) { perfil.viu += k + ' '; salvar(); } };
const casa = (c, t) => [el('b', { className:c }), t], GUIA = {
  palpite:[() => [`Digite uma palavra de ${P.n} letras e aperte Enter`], () => [...casa('c2', 'lugar certo'), ...casa('c1', 'outro lugar'), ...casa('c0', 'não existe')], () => ['Se só um acertar, o outro perde 1 vida']],
  caca:[() => ['Arraste da primeira à última letra de', el('strong', { textContent:tab.pal[P.alvo].w })]],
  cruz:[() => ['Digite a palavra da pista. O relógio espera a primeira letra']],
};
function guiar(n) { P.guia = n; const a = $('aviso'); a.replaceChildren(...GUIA[P.jogo][n - 1]()); a.className = 'guia'; $('vivo').textContent = a.textContent; mexer(a, ['translateY(-9px) scale(.86)', 'translateY(2px) scale(1.05)', 'none'], 170); }
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const mexer = (e, quadros, ms) => { if (!calmo.matches) e.animate(quadros.map(t => ({ transform:t })), ms); };
const sacudir = i => mexer(grades[i].caixa, ['none', 'translate(-10px,5px) rotate(-1.4deg)', 'translate(9px,-4px) rotate(1.2deg)', 'translate(-6px,3px)', 'translate(4px,0)', 'none'], 420);

/* A tela da partida é montada na primeira folga depois da abertura, ou no clique em Jogar, o que vier antes. */
let lutaPronta = false; const naFolga = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout:1200 }) : f => setTimeout(f, 60);
function adiantarMontagem() { naFolga(() => { if (!P) montarLuta(); document.fonts?.ready.then(Arena.preparar); naFolga(() => { if (!P && perfil.jogo === 'palpite') { abrirPalavras(perfil.letras, PALAVRAS); naFolga(() => { if (!P && perfil.jogo === 'palpite') montarCasas(perfil.letras); }); } else if (!P) abrirPistas(PISTAS); }); }); }
function montarLuta() {
  if (lutaPronta) return; lutaPronta = true;
  // grades[0] é a sua, grades[1] a do oponente; na página, a do oponente vem primeiro
  for (const lado of [1, 0]) {
    const nome = el('h2'), dentro = el('div'), caixa = el('section', { className:'quadro' + (lado ? '' : ' eu') }, nome, el('div', { className:'linhas' }, dentro));
    dentro.addEventListener('pointerdown', e => { const b = e.target.closest('.vez b'); if (b) { cursor = +b.dataset.c; pintarDigitado(); } });
    grades[lado] = { caixa, dentro, nome, linhas:[] }; $('mesa').append(caixa);
  }
  ligarCaca();
  const T = $('teclado');
  ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'].forEach((l, i) => { const d = el('div', { className:'f' + (i + 1) }); for (const k of l) { const id = k === '+' ? 'enter' : k === '-' ? 'apaga' : k, b = el('button', { type:'button', tabIndex:-1, textContent:id === 'enter' ? 'Enviar' : id === 'apaga' ? 'Apagar' : k }); b.dataset.k = id; teclas[id] = b; d.append(b); } T.append(d); });
  T.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); Som.abrir(); tecla(b.dataset.k); } });
  T.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) tecla(b.dataset.k); } });
  $('abreEmojis').append(desenho(spriteEmoji(0, false)));
  EMOJIS.forEach((e, i) => { const b = el('button', { type:'button', 'aria-label':e.n, title:e.n, onclick:() => mandarEmoji(i) }, desenho(spriteEmoji(i, false))); if (i < 9) b.dataset.tecla = i + 1; $('emojis').append(b); });
}

/* As casas das duas grades, só refeitas quando muda o número de letras. */
function montarCasas(n) {
  digitado = Array(n).fill(''); $('luta').style.setProperty('--col', n); for (const id of ['mesa', 'painel']) $(id).style.setProperty('--col', n);
  for (const q of grades) if (q.linhas[0]?.cs.length !== n) {
    q.linhas = Array.from({ length:6 }, (_, r) => { const cs = Array.from({ length:n }, (_, c) => { const b = el('b'); b.style.setProperty('--i', c); b.dataset.c = c; return b; }), f = el('div', { className:'fila', role:'group' }, ...cs); f.style.setProperty('--r', r); return { f, cs }; });
    q.dentro.replaceChildren(...q.linhas.map(l => l.f));
  }
}

function comecar(cfg) {
  parouEm = perdido = 0; naFila = [];
  P = { jogo:'palpite', n:5, comeca:cfg.sem & 1, tab:0, feitas:[], meus:[], r:0, placar:[], g:[[[]], [[]]], d:[false, false], prazo:[0, 0], fase:'conta', ...cfg };
  Arena.zerarVidas(P.v); entrarNaLuta(); Arena.lutador(0, P.j[0].a, true); Arena.lutador(1, P.j[1].a, true); for (const i of [0, 1]) Som.teclado(tecladoDe(i));
  dizer('Prepare-se'); depois(1100, turno() ? anunciarVez : comecarRodada);
}
function entrarNaLuta() {
  const T = !turno(), caca = P.jogo === 'caca'; montarLuta(); if (T) { abrirPalavras(P.n, PALAVRAS); montarCasas(P.n); } tab = null; digitadas = [];
  $('sair').style.visibility = ''; $('mesa').hidden = !T; $('tabuleiro').hidden = T; $('teclado').hidden = caca; $('tabuleiro').className = P.jogo; $('casas').replaceChildren(); $('lista').replaceChildren(); $('pista').textContent = ''; $('tempo').className = ''; teclas.enter.textContent = T ? 'Enviar' : 'Limpar'; $('nomeA').classList.remove('vez'); $('nomeB').classList.remove('vez');
  $('nomeA').textContent = nome(0); $('nomeB').textContent = nome(1); $('painel').hidden = true; $('emojis').hidden = true; $('mesa').classList.toggle('igual', local()); grades.forEach((q, i) => { q.nome.replaceChildren(cabeca(P.j[i].a), nome(i)); q.caixa.classList.toggle('maior', !i); });
  $('relogio').textContent = ''; clearInterval(relogioId); relogioId = setInterval(tique, 200); for (const q of grades) { q.caixa.classList.remove('espera'); q.linhas.forEach(l => { l.f.hidden = false; l.f.className = 'fila'; l.cs.forEach(limparCel); }); } pintarTeclas(); irPara('luta');   // a tela só aparece pronta, para o navegador medir uma vez só
}
const limparCel = b => { b.textContent = ''; b.className = ''; };

function comecarRodada() {
  const n = tentativas(P.r); P.fase = 'joga'; P.d = [false, false]; P.folga = 0; P.g[0][P.r] ??= []; P.g[1][P.r] ??= []; P.avisou = [false, false]; P.vezDe = P.r % 2; P.revela = false;
  const fim = agora() + (P.modo === 'local' ? 30 : TEMPO) * 1000; P.prazo = [fim, fim];
  if (P.modo === 'maquina') P.jogaEm = agora() + sorteia(BOTS[P.bot].ritmo) * 700;
  digitado.fill(''); cursor = 0; $('painel').hidden = true; montarGrades(); pintarTeclas();
  dizer(P.modo === 'local' ? `Vez de ${nome(P.vezDe)}` : `Rodada ${P.r + 1}`); if (P.r && tentativas(P.r - 1) !== n) dizer(`Agora são ${n} tentativas`);
  if (P.guia) guiar(P.guia); if (P.modo === 'online') { publicar(); lerRival(); }
  tique();
}
const sorteia = ([a, b]) => (a + Math.random() * (b - a));
function montarGrades() {
  const n = tentativas(P.r);
  grades.forEach((q, lado) => { const g = chutes(lado); q.dentro.style.setProperty('--n', n); q.dentro.className = 'chega'; setTimeout(() => { q.dentro.className = ''; }, 700); q.linhas.forEach((l, i) => { l.f.hidden = i >= n; l.f.className = 'fila'; l.f.removeAttribute('aria-label'); l.cs.forEach(limparCel); if (i < g.length) pintarFila(lado, i); }); });
  marcarVez();
}
/* Acende a linha em que se digita. Em “Dois aqui”, a grade grande é a de quem joga; a troca espera as letras virarem. */
let trocaId = 0;
function trocarGrades(a, ja) { clearTimeout(trocaId); const m = P, vai = () => { if (P !== m || grades[a].caixa.classList.contains('maior')) return; grades.forEach((q, i) => { q.caixa.classList.toggle('maior', i === a); mexer(q.caixa, i === a ? ['scale(.7)', 'scale(1.02)', 'none'] : ['scale(1.2)', 'scale(.98)', 'none'], 220); }); }; ja ? vai() : trocaId = setTimeout(vai, 950); }
function marcarVez() {
  const a = ativo(), i = chutes(a).length; Arena.vez(local() ? a : -1); if (local()) trocarGrades(a, !chutes(0).length && !chutes(1).length);
  grades.forEach((q, lado) => { q.caixa.classList.toggle('espera', local() && lado !== a); q.linhas.forEach((l, k) => l.f.classList.toggle('vez', lado === a && k === i && !P.d[a])); if (lado !== a) { const l = q.linhas[chutes(lado).length]; if (l) l.cs.forEach(limparCel); } });
  pintarDigitado();
}
/* Do oponente aparecem só as cores; as letras são reveladas no fim da rodada. */
function pintarFila(lado, i, soLetras) {
  const l = grades[lado].linhas[i], k = chutes(lado)[i], w = palavra(lado), v = k ? avaliar(k, w) : Array(P.n).fill(0), d = k ? exibir(k) : '–'.repeat(P.n), ver = lado === 0 || local() || P.revela;
  if (soLetras) { l.cs.forEach((b, c) => { b.textContent = d[c]; }); return; }
  l.f.className = 'fila feita' + (k === w ? ' ganhou' : ''); l.cs.forEach((b, c) => { b.textContent = ver ? d[c] : ''; b.className = 'r' + v[c]; });
  const s = !k ? 'Tempo esgotado' : ver ? `${d}: ${[...d].map((x, c) => `${x} ${['não tem', 'em outro lugar', 'lugar certo'][v[c]]}`).join(', ')}` : `${v.filter(x => x === 2).length} no lugar certo, ${v.filter(x => x === 1).length} em outro lugar`; l.f.setAttribute('aria-label', s); return s;
}
/* Marca quantas letras o oponente já digitou na linha em que está. */
function pintarRascunho(n) {
  const l = grades[1].linhas[chutes(1).length]; if (!l || P.d[1] || l.f.hidden) return;
  l.cs.forEach((b, c) => { const q = c < n ? 'oculta' : ''; if (b.className !== q) b.className = q; });
}
function pintarDigitado(nova = -1) {
  teclas.enter.classList.toggle('cheio', P.fase === 'joga' && digitado.every(Boolean));
  const a = ativo(), i = chutes(a).length, l = grades[a].linhas[i]; if (!l || i >= tentativas(P.r) || P.fase !== 'joga' || P.d[a]) return;
  l.cs.forEach((b, c) => { b.textContent = digitado[c]; b.className = (c === cursor ? 'cursor' : '') + (c === nova ? ' nova' : ''); });
}
function pintarTeclas() {
  const m = {}, a = ativo(); if (P.fase !== 'conta' && !turno()) for (const k of chutes(a)) if (k) avaliar(k, palavra(a)).forEach((v, i) => { m[k[i]] = Math.max(m[k[i]] ?? 0, v); });
  for (const k in teclas) if (k.length === 1) { const c = k in m ? 'r' + m[k] : ''; if (teclas[k].className !== c) teclas[k].className = c; }
}

function tecla(k) {
  if (P?.fase === 'mostra' && k === 'enter') return adiantar();
  if (!P || P.fase !== 'joga' || parouEm || P.d[ativo()]) return;
  if (teclas[k]) mexer(teclas[k], ['translateY(4px) scale(.96,.92)', 'none'], 120);
  if (turno()) return teclaTurno(k);
  if (k === 'enter') return enviar();
  if (P.modo === 'online') contarLetras();
  if (k === 'apaga') { if (digitado[cursor]) digitado[cursor] = ''; else if (cursor > 0) digitado[--cursor] = ''; Som.apaga(tecladoDe(ativo())); return pintarDigitado(); }
  if (k === 'esq' || k === 'dir') { cursor = Math.max(0, Math.min(P.n - 1, cursor + (k === 'dir' ? 1 : -1))); return pintarDigitado(); }
  if (k.length > 1) return; const n = P.n, c = cursor; digitado[c] = k; let p = c; for (let j = 1; j <= n; j++) if (!digitado[(c + j) % n]) { p = (c + j) % n; break; } cursor = p === c ? Math.min(n - 1, c + 1) : p; Som.tecla(c, k, tecladoDe(ativo())); Arena.toque(ativo()); pintarDigitado(c);
}
function recusar(t) { const f = grades[ativo()].linhas[chutes(ativo()).length].f; f.classList.remove('erro'); void f.offsetWidth; f.classList.add('erro'); dizer(t, true); Som.erro(); Arena.nao(ativo()); }

function enviar() {
  const quem = ativo(), k = digitado.join(''), g = chutes(quem), w = palavra(quem);
  if (k.length < P.n) return recusar('Faltam letras'); if (!EXIBE[P.n].has(k)) return recusar('Palavra não aceita'); if (g.includes(k)) return recusar('Essa já foi');
  Som.enter(tecladoDe(quem)); g.push(k); digitado.fill(''); cursor = 0; const v = avaliar(k, w), acertou = k === w, fim = acertou || g.length >= tentativas(P.r);
  $('vivo').textContent = pintarFila(quem, g.length - 1); v.forEach((x, c) => setTimeout(Som.revela, c * 90 + 120, x, c)); Efeitos.faiscas(grades[quem].linhas[g.length - 1].cs.filter((_, c) => v[c] === 2), .09, .2 + .09 * Math.max(0, v.indexOf(2)));
  if (P.modo === 'online') publicar();
  if (P.guia && P.guia < 3) { const n = ++P.guia; aprendeu('palpite'); if (!fim) depois(700, () => P.fase === 'joga' && !P.d[0] && guiar(n)); }
  if (acertou) depois(620, () => acertar(quem)); else { Arena.palpite(quem); if (!v.some(Boolean)) depois(650, () => reagir(quem, 'errei')); }
  if (local()) { if (fim) P.d[quem] = true; return proximaVez(); }
  depois(560, pintarTeclas); if (fim) finalizar(0); marcarVez();
}
/* “Dois aqui”: um palpite de cada vez. Quem já terminou não joga mais nesta rodada. */
function proximaVez() {
  if (P.d[0] && P.d[1]) { marcarVez(); depois(1300, encerrar); return; }
  const o = 1 - P.vezDe; if (!P.d[o]) P.vezDe = o; P.prazo[0] = P.prazo[1] = agora() + 30000; P.avisou = [false, false]; dizer(`Vez de ${nome(P.vezDe)}`); marcarVez(); pintarTeclas(); tique();
}

/* Um lado terminou a rodada: acertou, gastou as tentativas ou ficou sem tempo. */
function finalizar(i) {
  if (P.d[i]) return; if (i === 1) pintarRascunho(0); P.d[i] = true; const o = 1 - i, ok = chutes(i).includes(palavra(i));
  if (P.modo === 'online' && i === 0) publicar();
  // Você terminou: a máquina usa o tempo que ainda teria, mas mostra as jogadas em ritmo rápido.
  if (P.modo === 'maquina' && i === 0) { P.folga = Math.max(0, (ok ? Math.min(P.prazo[1], agora() + PRESSAO * 1000) : P.prazo[1]) - agora()) / 1000; P.jogaEm = agora() + 700; }
  if (ok && !P.d[o]) { P.prazo[o] = Math.min(P.prazo[o], agora() + PRESSAO * 1000); if (i === 1) { dizer(`${nome(1)} acertou! Corra`); Som.alerta(); } }
  if (i === 0 && !P.d[1]) dizer(ok ? `Acertou! Falta ${nome(1)}` : `Falta ${nome(1)}`);
  if (P.d[0] && P.d[1]) depois(1300, encerrar);
}
function acertar(i) { Som.acerto(); reagir(i, 'acertei'); reagir(1 - i, 'eleAcertou'); }

/* Reação do temperamento. A máquina também mostra o emoji; o seu só sai quando você manda. */
function reagir(i, evento) { const e = Arena.reagir(i, evento); if (i === 1 && P?.modo === 'maquina' && e >= 0 && Math.random() < .8) Arena.emoji(1, e, false); }

function jogadaDaMaquina() {
  const b = BOTS[P.bot], g = P.g[1][P.r];
  if (P.d[0]) { P.folga -= sorteia(b.ritmo); if (P.folga < 0) return finalizar(1); }
  const k = chuteDaMaquina(g, palavra(1), b.foco); g.push(k); pintarFila(1, g.length - 1); Arena.palpite(1); Som.tecla(-1, '', tecladoDe(1));
  if (k === palavra(1)) { depois(200, () => acertar(1)); return finalizar(1); }
  if (g.length >= tentativas(P.r)) return finalizar(1);
  if (!avaliar(k, palavra(1)).some(Boolean)) depois(500, () => reagir(1, 'errei'));
  P.jogaEm = agora() + (P.d[0] ? 600 : sorteia(b.ritmo) * 1000);
}

function tique() {
  if (!P || P.fase !== 'joga' || parouEm) return; const t = agora(); if (turno()) return tiqueTurno(t);
  if (P.guia === 1) { P.prazo = [t + TEMPO * 1000, t + TEMPO * 1000]; P.jogaEm = t + 4000; }
  if (P.modo === 'maquina' && !P.d[1]) { if (t >= P.jogaEm) jogadaDaMaquina(); else { const passo = P.d[0] ? 100 : 260; pintarRascunho(Math.max(0, P.n - Math.floor((P.jogaEm - t) / passo))); } }
  if (P.fase !== 'joga') return;
  if (local()) { const i = P.vezDe, g = chutes(i); if (!P.d[i] && t >= P.prazo[i]) { g.push(''); pintarFila(i, g.length - 1); digitado.fill(''); cursor = 0; if (g.length >= tentativas(P.r)) P.d[i] = true; proximaVez(); } }
  else { if (!P.d[0] && t >= P.prazo[0]) finalizar(0); if (P.modo === 'maquina' && !P.d[0] && !P.d[1] && t >= P.prazo[1]) finalizar(1); }
  if (P.modo === 'online') vigiarRival(t);
  const lado = local() ? P.vezDe : P.d[0] ? 1 : 0, s = Math.max(0, Math.ceil((P.prazo[lado] - t) / 1000)), txt = P.d[lado] || (P.modo === 'maquina' && P.d[0]) ? '' : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, R = $('relogio');
  if (R.textContent !== txt) { R.textContent = txt; R.classList.toggle('pressa', s <= 10 || (!local() && P.d[0] !== P.d[1] && s <= PRESSAO)); if (s <= 5 && s > 0 && !P.d[ativo()]) Som.tique(s); }
  if (s === 10 && txt) for (const i of [0, 1]) if (!P.d[i] && !P.avisou[i] && (!local() || i === P.vezDe)) { P.avisou[i] = true; reagir(i, 'tempo'); }
}

function mostrarVidas(antes, v) {
  Arena.vidas(v[0], v[1], P.v); if (!turno()) for (const i of [0, 1]) if (v[i] < antes[i]) sacudir(i);
  if (v[0] < antes[0] && perfil.som && !local()) navigator.vibrate?.(40);
}
function encerrar() {
  if (P.fase !== 'joga') return; P.fase = 'mostra'; if (P.guia) { P.guia = 0; aprendeu('palpite'); } dizer(`Rodada ${P.r + 1}`); P.revela = true;
  const a = acertouEm(chutes(0), palavra(0)), b = acertouEm(chutes(1), palavra(1)); grades.forEach(q => q.caixa.classList.remove('espera')); if (!local()) chutes(1).forEach((k, i) => pintarFila(1, i, true));
  const antes = vidasAgora(); P.placar.push([a, b]); const v = vidasAgora(), por = () => mostrarVidas(antes, v);
  const golpe = v[0] < antes[0] !== v[1] < antes[1];                      // só um perdeu vida
  if (a && b && !golpe) Arena.choque(v[0] > antes[0] ? 0 : v[1] > antes[1] ? 1 : -1, por);
  else if (golpe) { const de = v[1] < antes[1] ? 0 : 1; const l = grades[de].linhas[chutes(de).indexOf(palavra(de))]; if (l) Efeitos.voar(l.cs, palavra(de), Arena.centro(de)); Arena.golpe(de, palavra(de), () => { por(); reagir(1 - de, 'apanhei'); }); }
  else Arena.castigo(por);
  depois(500, () => mostrarResultado(a, b, antes, v));
  const seguir = () => { if (pular !== seguir) return; pular = null; v[0] <= 0 || v[1] <= 0 ? terminar() : (P.r++, comecarRodada()); };
  pular = seguir; pularEm = agora() + 1500; depois(4300, seguir);
}
function mostrarResultado(a, b, antes, v) {
  const eu = voce(0), perde = i => voce(i) ? 'Você perde 1 vida.' : `${nome(i)} perde 1 vida.`; let t;
  if (a && b) { const i = a < b ? 0 : 1; t = a === b ? 'Os dois acertaram com o mesmo número de tentativas. Ninguém perde vida.' : `Os dois acertaram. ${voce(i) ? 'Você' : nome(i)} usou menos tentativas. ${v[i] > antes[i] ? (voce(i) ? 'Você ganha 1 vida.' : `${nome(i)} ganha 1 vida.`) : perde(1 - i)}`; }
  else if (a || b) { const i = a ? 0 : 1; t = `${voce(i) ? 'Você acertou' : nome(i) + ' acertou'}. ${perde(1 - i)}`; } else t = v[0] === antes[0] ? 'Ninguém acertou. Vocês jogam mais uma rodada para desempatar.' : 'Ninguém acertou. Os dois perdem 1 vida.';
  const pecas = i => { const q = el('div', { className:'palavra' }); [...exibir(palavra(i))].forEach((c, k) => { const x = el('b', { textContent:c }); x.style.setProperty('--i', k); q.append(x); }); return q; };
  if (local()) abrirPainel(el('div', { className:'par' }, ...[0, 1].map(i => el('div', {}, el('span', { textContent:nome(i) }), pecas(i)))), el('p', { textContent:t }));
  else abrirPainel(el('span', { textContent:'A palavra era' }), pecas(0), el('p', { textContent:t }));
  $('painel').append(el('small', { className:'segue' }, P.modo === 'online' ? 'A partida continua em instantes' : 'Enter ou clique para continuar', el('i')));
  $('vivo').textContent = `${local() ? `As palavras eram ${exibir(palavra(0))} e ${exibir(palavra(1))}` : `A palavra era ${exibir(palavra(0))}`}. ${t}`;
}
function abrirPainel(...f) { const p = $('painel'); p.className = ''; p.replaceChildren(...f); p.hidden = false; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }

const faltam = n => n > 1 ? `Faltam ${n} vitórias` : 'Falta 1 vitória';
/* Peça nova vestida no personagem de quem joga. O mascote aparece sozinho. */
function amostra([k, i]) {
  const id = CAMPOS[k][0]; if (id === 'mascote') { const c = novaTela(22, 27); c.getContext('2d').drawImage(spriteMascote(i), 1, 6); return c; } if (id === 'tecl') return iconeTecla(i);
  const a = lerAvatar(meuAvatar()); a[k] = i; return desenho(sprite(escreverAvatar(a), 'viva1'));
}
/* Peças novas são botões: um clique veste, outro devolve o que estava antes. */
function pecasNovas(novas) {
  const antes = lerAvatar(meuAvatar()), botoes = novas.map(([k, i], n) => { const b = opcao('', false, () => { const a = lerAvatar(meuAvatar()); a[k] = a[k] === i ? antes[k] : i; const cod = perfil.slots[perfil.ativo] = escreverAvatar(a); if (P) P.j[0].a = cod; if (a[k] === i) { if (CAMPOS[k][0] === 'tecl') Som.ouvir(i); else if (CAMPOS[k][0] === 'mascote') Som.mascote(i); } Arena.lutador(0, cod); botoes.forEach((x, m) => x.setAttribute('aria-pressed', a[novas[m][0]] === novas[m][1])); salvar(); }); b.append(amostra([k, i]), CAMPOS[k][2][i].n); b.style.setProperty('--i', n); return b; });
  return el('div', { className:'novas', role:'group', 'aria-label':'Peças novas' }, ...botoes);
}
/* A vitória entra na barra do nível; quando ela enche, aparece o nível seguinte. v já conta a vitória. */
function barraDeNivel(v) {
  const n = nivelCom(v - 1), sobe = nivelCom(v) > n, b = el('span', { className:'marcas' }); for (let i = vitoriasPara(n); i < vitoriasPara(n + 1); i++) b.append(el('i', { className:i < v - 1 ? 'cheia' : i < v ? 'cheia nova' : '' }));
  return el('div', { className:'subida' + (sobe ? ' sobe' : '') }, el('b', { textContent:`Nível ${n}` }), b, ...(sobe ? [el('strong', { textContent:`Nível ${n + 1}` })] : []));
}
function terminar(saiu) {
  if (P.fase === 'fim') return; P.fase = 'fim'; clearInterval(relogioId); $('emojis').hidden = true; $('sair').style.visibility = 'hidden'; dizer(''); $('relogio').textContent = ''; $('tempo').classList.add('parou'); $('nomeA').classList.remove('vez'); $('nomeB').classList.remove('vez'); Arena.vez(-1);
  const [a, b] = vidasAgora(), res = saiu || a > b ? 0 : 1, conta = res === 0 && !local(), copa = P.copa ? perfil.copa : null, fase = copa?.f, novas = []; let subiu = 0, titulo = false;
  if (conta) { const n = nivelCom(perfil.v++); if (nivelCom(perfil.v) > n) { subiu = n + 1; novas.push(...pecasDe(LIBERA, subiu)); } }
  if (copa && res === 0 && fase === 2) { titulo = true; perfil.tt++; perfil.copa = null; novas.unshift(...pecasDe(TITULOS, perfil.tt)); } else if (copa && res === 0) copa.f++; else if (copa && res === 1) perfil.copa = null;
  const camp = P.camp >= 0 ? P.camp : -1, inedita = camp >= 0 && !res && !venceuNo(camp, P.jogo); if (inedita) perfil.camp = perfil.camp.slice(0, camp) + (+perfil.camp[camp] | 1 << EM_ORDEM.indexOf(P.jogo)) + perfil.camp.slice(camp + 1);
  if (!local()) { somarPartida(perfil.e, P, res === 0, Date.now()); salvar(); }
  Arena.festa(res); if (!saiu) Arena.derrota(1 - res); if (res === 0 || local()) Efeitos.confete();
  if (P.modo === 'maquina') Arena.emoji(1, res ? 5 : 2, false);
  setTimeout(res === 1 && P.modo !== 'local' ? Som.derrota : Som.vitoria, 450); if (res === 0 || local()) setTimeout(Som.confete, 250);
  const f = [el('h2', { textContent:titulo ? 'O título é seu' : local() ? `${nome(res)} venceu` : res ? 'Você perdeu' : 'Você venceu' })], T = P.placar.length;
  if (saiu) f.push(el('p', { textContent:`${nome(1)} saiu da partida.` }));
  const n = i => turno() ? P.placar.filter((ok, t) => ok && quemJoga(P.comeca, t) === i).length : P.placar.filter(x => x[i]).length;
  if (T) f.push(el('p', { textContent:`${nome(0)} ${n(0)} × ${n(1)} ${nome(1)}` }), el('span', { textContent:turno() ? `palavras achadas em ${T} ${T > 1 ? 'turnos' : 'turno'}` : `palavras certas em ${T} ${T > 1 ? 'rodadas' : 'rodada'}` }));
  if (copa && res === 1) f.push(el('p', { textContent:`Você saiu do campeonato na fase: ${FASES[fase].toLowerCase()}.` }));
  if (inedita) f.push(el('p', { textContent:perfil.camp[camp] !== '7' ? `Campanha: ${vencidos(camp)} de 3 vitórias contra ${BOTS[camp].n}.` : feitos() === BOTS.length * 3 ? 'Campanha completa. Você venceu os sete adversários.' : `${BOTS[camp].n} fora do caminho. Próximo adversário: ${BOTS[camp + 1].n}.` }));
  if (conta) f.push(barraDeNivel(perfil.v)); if (subiu) setTimeout(Som.titulo, 1100);
  if (novas.length) f.push(el('p', { textContent:'Peças novas. Clique para usar:' }), pecasNovas(novas)); else if (conta && !subiu) { const m = nivelCom(perfil.v) + 1; f.push(el('p', { className:'menor', textContent:`${faltam(vitoriasPara(m) - perfil.v)} para o nível ${m}` })); }
  const de = P, segue = camp >= 0 && !res, texto = segue ? 'Continuar campanha' : camp >= 0 ? 'Tentar de novo' : !copa ? 'Revanche' : titulo || res === 1 ? 'Novo campeonato' : `Ir para a ${FASES[copa.f].toLowerCase()}`;
  const ok = el('button', { className:'forte', textContent:texto, onclick:() => { if (de.modo === 'online') desafiar(de.vs, de); else if (segue) { advers = inedita ? daVezNaCampanha() : camp; deixar('campanha'); } else if (copa) verChave(perfil.copa || novaCopa(de)); else comecar({ ...de.base, sem:semente(), base:de.base }); } });
  f.push(el('div', { className:'acoes' }, ...(saiu ? [] : [ok]), el('button', { textContent:camp >= 0 && res ? 'Voltar' : 'Início', onclick:() => deixar(camp >= 0 && res ? 'campanha' : 'inicio') }))); abrirPainel(...f); $('painel').className = local() || !res ? 'ganhou' : 'perdeu'; $('vivo').textContent = f[0].textContent; if (P.modo === 'online') Sala.publicar({ s:'livre' });
}
const sair = () => deixar(P?.camp >= 0 ? 'campanha' : 'inicio');
function deixar(t) { if (P?.modo === 'online') Sala.publicar({ m:null, s:'livre' }); cancelarConvite(); P = null; soltarRelogio(); clearInterval(relogioId); fecharJanela(); irPara(t); }
const semente = () => crypto.getRandomValues(new Uint32Array(1))[0];

const escolhas = () => ({ jogo:perfil.jogo, n:perfil.letras, v:perfil.vidas }), novaCopa = c => ({ s:semente(), f:0, jogo:c.jogo, n:c.n, v:c.v });
const contraMaquina = (i, cfg) => { const base = { modo:'maquina', bot:i, ...cfg, j:[{ n:perfil.n, a:meuAvatar() }, { n:BOTS[i].n, a:BOTS[i].a }] }; comecar({ ...base, base, sem:semente(), ...(conhece(cfg.jogo) ? {} : { guia:1, comeca:0 }) }); };
/* Antes de cada fase aparece a chave, com o próximo adversário no pedestal. */
function verChave(c) { perfil.contra = 'copa'; perfil.copa = c; salvar(); Som.titulo(); if (tela !== 'preparo') return deixar('preparo'); desenharPreparo(); mostrarRival(true); $('jogar').focus({ preventScroll:true }); }
function jogarCopa() { const c = perfil.copa; salvar(); contraMaquina(chave(c.s).rivais[c.f], { jogo:c.jogo, n:c.n, v:c.v, copa:true }); }
function jogar() {
  Som.abrir(); if (perfil.contra === 'copa') return perfil.copa ? jogarCopa() : verChave(novaCopa(escolhas()));
  if (perfil.contra === 'maquina') return contraMaquina(NIVEIS[perfil.nivel][1], escolhas());
  const base = { modo:'local', ...escolhas(), j:[{ n:perfil.n === 'Você' ? 'Jogador 1' : perfil.n, a:meuAvatar() }, { ...perfil.p2 }] }; comecar({ ...base, base, sem:semente() });
}

// ---------- emojis
let emojiEm = 0, contaEmoji = 0;
function abrirEmojis(v) { $('emojis').hidden = !v; $('abreEmojis').setAttribute('aria-expanded', v); }
function mandarEmoji(i) {
  if (!P || agora() - emojiEm < 900) return; emojiEm = agora(); abrirEmojis(false); Arena.emoji(ativo(), i); Som.emoji();
  if (P.modo === 'online') Sala.publicar({ e:{ n:++contaEmoji, i } });
  else if (P.modo === 'maquina' && Math.random() < .6) { const r = Object.values(TEMPERAMENTOS[lerAvatar(P.j[1].a)[CAMPO.jeito]].reage); depois(1100, () => Arena.emoji(1, r[Math.random() * r.length | 0][1])); }
}

// ---------- online
let convite = null, recusados = new Set(), chamada = null;
const nomePublico = () => perfil.n === 'Você' ? 'Visitante' : perfil.n;
function apresentar() { Sala.publicar({ n:nomePublico(), a:meuAvatar(), s:P ? 'duelo' : 'livre' }); }
function desafiar(para, { jogo, n, v } = escolhas()) { convite = { to:para, id:semente().toString(36) + semente().toString(36), sd:semente(), jogo, n, v }; Sala.publicar({ c:convite }); extraAtual = ''; desenharExtra(); if (P) dizer('Esperando resposta'); const c = convite; setTimeout(() => { if (convite === c) { cancelarConvite(); if (P?.fase === 'fim') dizer('Sem resposta'); } }, 30000); aoMudarSala(); }
function cancelarConvite() { if (!convite) return; convite = null; Sala.publicar({ c:null }); extraAtual = ''; desenharExtra(); }
/* c: convite aceito. Quem joga primeiro sai da semente e da ordem dos dois na sala. */
function duelar(p, c) {
  convite = null; fecharJanela(); contaRival = p.presence.e?.n ?? 0;
  const j = [{ n:perfil.n, a:meuAvatar() }, { n:limparNome(p.presence.n, 'Visitante'), a:escreverAvatar(lerAvatar(p.presence.a)) }];
  comecar({ modo:'online', vs:p.peer, id:c.id, sem:c.sd, jogo:c.jogo, n:c.n, v:c.v, comeca:(Sala.eu < p.peer) === !!(c.sd & 1) ? 0 : 1, j, viu:false, desde:agora() }); Sala.publicar({ c:null, s:'duelo' }); publicar();
}
/* Conta ao outro quantas letras já foram digitadas, no máximo quatro vezes por segundo. */
let esperaLetras = 0; const quantas = () => turno() ? digitadas.length : digitado.filter(Boolean).length;
function contarLetras() { if (!esperaLetras) esperaLetras = setTimeout(() => { esperaLetras = 0; if (P?.modo === 'online' && P.fase === 'joga') Sala.publicar({ k:quantas() }); }, 250); }
function publicar() { if (turno()) return Sala.publicar({ k:0, m:{ id:P.id, vs:P.vs, l:P.meus.join() } }); Sala.publicar({ k:quantas(), m:{ id:P.id, vs:P.vs, g:P.g[0].map(x => x.join('')), d:P.placar.map(() => '1').join('').padEnd(P.r, '1').slice(0, P.r) + (P.d[0] ? '1' : '0') } }); }
function lerConvite(p) {
  const c = p.presence.c; if (!c || c.to !== Sala.eu || typeof c.id !== 'string' || !Number.isInteger(c.sd) || c.sd < 0 || !VIDAS.includes(c.v) || !LETRAS.includes(c.n) || typeof c.jogo !== 'string' || !Object.hasOwn(JOGOS, c.jogo) || recusados.has(c.id)) return null; return c;
}
let contaRival = 0;
function aoMudarSala() {
  if (Sala.estado === 'dentro' && Sala.eu && !aoMudarSala.oi) { aoMudarSala.oi = true; apresentar(); }
  if (tela === 'preparo') { desenharExtra(); if (perfil.contra === 'online') { desenharQuem(); mostrarRival(false); } }
  const livre = !P || P.fase === 'fim';
  if (livre && convite) {
    const p = Sala.par(convite.to);
    if (p?.presence.m?.id === convite.id) return duelar(p, convite);
    if (p?.presence.x === convite.id) { cancelarConvite(); if (P) dizer('Convite recusado'); else avisarInicio('Convite recusado.'); }
    else { const c = p && lerConvite(p); if (c && Sala.eu > p.peer) return duelar(p, c); }   // os dois se desafiaram ao mesmo tempo
  }
  if (livre) { const p = Sala.outros().find(q => lerConvite(q)); if (p && !(convite?.to === p.peer)) chamar(p, lerConvite(p)); else if (!p && chamada) fecharJanela(); }
  if (P?.modo === 'online') { turno() ? lerTurnoRival() : lerRival(); if (!P) return; const e = Sala.par(P.vs)?.presence.e; if (e && Number.isInteger(e.n) && e.n !== contaRival) { contaRival = e.n; if (EMOJIS[e.i]) { Arena.emoji(1, e.i); Som.emoji(); } } }
}
function avisarInicio(t) { ($('extra').querySelector('.presentes') || $('extra')).prepend(el('p', { textContent:t })); }
function chamar(p, c) {
  if (chamada === c.id || tela === 'atelie') return; chamada = c.id; const n = limparNome(p.presence.n, 'Visitante'); Som.alerta();
  abrirJanela(`${n} desafiou você`, [desenho(sprite(escreverAvatar(lerAvatar(p.presence.a)), 'provocaA')), el('p', { textContent:`${descrever(c)}.` }), el('div', { className:'acoes' },
    el('button', { className:'forte', textContent:'Aceitar', onclick:() => { const q = Sala.par(p.peer); if (q && lerConvite(q)?.id === c.id) duelar(q, c); else fecharJanela(); } }),
    el('button', { textContent:'Recusar', onclick:() => { recusados.add(c.id); Sala.publicar({ x:c.id }); fecharJanela(); } }))]);
}
/* Lê o estado público do oponente. Nada do que chega é confiável: tudo é conferido e recalculado aqui. */
function lerRival() {
  if (P.fase === 'fim') return; const m = Sala.par(P.vs)?.presence.m; if (!m || m.id !== P.id) return; P.viu = true; P.sumiu = 0;
  if (P.fase !== 'joga' || P.d[1]) return;
  const txt = Array.isArray(m.g) ? m.g[P.r] : '', n = tentativas(P.r), g = chutes(1), w = palavra(1);
  if (typeof txt === 'string' && /^[a-z]*$/.test(txt) && txt.length % P.n === 0) for (let i = g.length; i < Math.min(n, txt.length / P.n); i++) { const k = txt.substr(i * P.n, P.n); g.push(k); pintarFila(1, i); Arena.palpite(1); if (k === w) { depois(200, () => acertar(1)); break; } }
  const k = Sala.par(P.vs)?.presence.k; pintarRascunho(Number.isInteger(k) ? Math.max(0, Math.min(P.n, k)) : 0);
  if (g.includes(w) || g.length >= n || (typeof m.d === 'string' && m.d[P.r] === '1')) finalizar(1);
}
function vigiarRival(t) {
  if (!Sala.conectado()) { P.sumiu = 0; return; }
  const p = Sala.par(P.vs), aqui = p && p.presence.m?.id === P.id;
  if (aqui) { P.sumiu = 0; if (!P.d[1] && t > P.prazo[1] + 45000) terminar(true); return; }
  if (P.viu && p && !p.presence.m) return terminar(true);
  P.sumiu ||= t; if (t - P.sumiu > (P.viu ? 10000 : 20000)) terminar(true);
}

// ---------- janela
function abrirJanela(titulo, conteudo, tipo = '') { const j = $('janela'); j.className = tipo; j.replaceChildren(el('h2', { id:'janelaTitulo', textContent:titulo }), ...conteudo, el('button', { className:'x', textContent:'×', title:'Fechar (Esc)', 'aria-label':'Fechar', onclick:fecharJanela })); if (!j.open) j.showModal(); j.querySelector('.forte,button').focus(); j.scrollTop = 0; }
function fecharJanela() { chamada = null; if ($('janela').open) $('janela').close(); }
/* O que apaga alguma coisa pergunta antes, e o botão diz o que faz. */
function confirmar(titulo, texto, fazer, acao) { abrirJanela(titulo, [el('p', { textContent:texto }), el('div', { className:'acoes' }, el('button', { textContent:'Voltar', onclick:fecharJanela }), el('button', { className:'forte', textContent:fazer, onclick:() => { fecharJanela(); acao(); } }))]); }

/* Pausa. O tabuleiro some para ninguém estudar a grade com o relógio parado. Online, o tempo do outro não espera: só o menu abre. */
function soltarRelogio() { if (parouEm) { perdido += Date.now() - parouEm; parouEm = 0; } $('luta').classList.remove('pausada'); for (const f of naFila.splice(0)) f(); }
function pausar() {
  if (!P || P.fase === 'fim') return; const online = P.modo === 'online'; abrirEmojis(false); if (!online && !parouEm) parouEm = Date.now(); if (arrasto) { arrasto = null; tracar([]); } $('luta').classList.toggle('pausada', !online);
  const som = el('button', { onclick:() => trocarSom(som) }); mostrarSom(som);
  abrirJanela(online ? 'Partida online' : 'Pausa', [...(online ? [el('p', { textContent:'O relógio continua correndo.' })] : []), el('button', { className:'forte', onclick:fecharJanela }, icone('jogar'), 'Continuar'), el('button', { onclick:() => regras(P.jogo, pausar) }, icone('livro'), 'Regras'), som,
    el('button', { onclick:sair }, icone('volta'), 'Sair da partida'), el('p', { className:'menor', textContent:online ? 'Quem sai perde a partida.' : P.copa ? 'Se sair, você volta ao começo desta fase.' : 'Se sair, esta partida não conta.' })], 'pausa');
}
/* Ao voltar, um instante para achar o teclado antes de o relógio andar. */
function retomar() { if (!parouEm) return; const m = P, a = $('aviso').textContent; dizer('Prepare-se'); setTimeout(() => { if (P !== m || !P || $('janela').open) return; soltarRelogio(); if ($('aviso').textContent === 'Prepare-se') P.guia && P.fase === 'joga' && GUIA[P.jogo][P.guia - 1] ? guiar(P.guia) : dizer(a); }, 800); }

/* Regras em abas: abre no jogo escolhido, e cada aba cabe na tela sem rolar. */
const REGRAS = () => {
  const li = (c, l, t) => el('li', {}, el('b', { className:c, textContent:l }), el('span', { textContent:t })), ps = (...t) => t.map(x => el('p', { textContent:x })), roubo = `Com ${SEQUENCIA} acertos seguidos, você rouba 1 vida do oponente.`;
  return {
    palpite:['Palpite', () => [...ps('Descubra a palavra antes do oponente. Cada um tem a sua grade.'), el('ul', {}, li('c2', 'A', 'Letra no lugar certo.'), li('c1', 'B', 'Existe, em outro lugar.'), li('c0', 'C', 'Não existe na palavra.')), ...ps('Só um acertou: o outro perde 1 vida. Ninguém acertou: os dois perdem 1.', 'Os dois acertaram: quem usou menos tentativas ganha 1 vida. Se já estiver com todas, o outro perde 1.', `A rodada dura até 2 minutos. Depois do primeiro acerto, o outro tem ${PRESSAO} segundos. As tentativas começam em 6 e diminuem até 3.`)]],
    caca:['Caça-palavras', () => ps(`Um de cada vez. Você tem ${JOGOS.caca.seg} segundos para achar uma palavra da lista. Se não achar, perde 1 vida.`, 'Arraste sobre a palavra ou clique na primeira e na última letra. As setas e o Enter também marcam.', 'As palavras vão em todas as direções, até de trás para a frente. O tabuleiro é o mesmo até todas serem achadas.', roubo)],
    cruz:['Cruzadas', () => ps(`Um de cada vez. Você tem ${JOGOS.cruz.seg} segundos para completar a palavra da pista. Se não completar, perde 1 vida.`, 'Pode digitar a palavra inteira ou só as letras que faltam. Ela vale assim que fica completa.', roubo)],
    geral:['Níveis', () => ps('Vitórias contra a máquina, no campeonato e online sobem o seu nível. Cada nível, até o 15, libera um mascote, roupas e, em alguns, um som de teclado.', 'Campeonato: quartas, semifinal e final contra a máquina, cada vez mais difícil. Perdeu, saiu. Os títulos liberam peças próprias.')],
    teclas:['Teclado', () => [el('dl', {}, ...[['Setas', 'andam pelo menu'], ['Enter', 'começa a partida, envia e continua'], ['Esc', 'pausa'], ['1 a 9', 'enviam emojis']].map(([k, t]) => el('div', {}, el('dt', { textContent:k }), el('dd', { textContent:t }))))]],
  };
};
function regras(aba, voltar = fecharJanela) {
  const R = REGRAS(), abas = el('div', { className:'trilho', role:'group', 'aria-label':'Assuntos' }), corpo = el('div', { className:'corpo' });
  const abrir = k => { marcar(abas, Object.keys(R).indexOf(k)); corpo.replaceChildren(...R[k][1]()); };
  for (const k in R) abas.append(opcao(R[k][0], false, () => { abrir(k); Som.escolhe(); })); abrir(aba);
  abrirJanela('Regras', [abas, corpo, el('button', { className:'forte', textContent:voltar === fecharJanela ? 'Fechar' : 'Voltar', onclick:voltar })], 'regras'); abas.querySelector('[aria-pressed=true]').focus();
}

// ---------- personalização
const GRUPOS = [['Físico', ['corpo', 'pele']], ['Rosto', ['olhos', 'boca', 'rosto']], ['Cabelo', ['corCabelo', 'cabelo']], ['Tronco', ['corTopo', 'topo']], ['Pernas', ['corBaixo', 'baixo', 'corPes', 'pes']], ['Cabeça', ['corChapeu', 'chapeu']], ['Costas', ['corCostas', 'costas']], ['Mascote', ['mascote']], ['Golpe', ['golpe', 'festa']], ['Temperamento', ['jeito']], ['Voz', ['voz']], ['Teclado', ['tecl']], ['Cor', ['cor']]];
const SECOES = [['Corpo', [0, 1, 2], 'rosto'], ['Roupa', [3, 4, 5, 6], 'camisa'], ['Mascote', [7], 'pata'], ['Jeito', [8, 9, 10, 11, 12], 'balao']];
let alvo = 'eu', grupo = 0, miniaturas = [];
const lido = () => alvo === 'p2' ? perfil.p2.a : meuAvatar();
/* Guarda de onde se veio, para o Desfazer. */
let passado = [];
function trocar(cod, volta) { if (!volta && cod !== lido()) { passado.push(lido()); if (passado.length > 40) passado.shift(); } $('desfazer').disabled = !passado.length; if (alvo === 'p2') perfil.p2.a = cod; else perfil.slots[perfil.ativo] = cod; Arena.lutador(0, cod); }
function abrirAtelie(quem) {
  alvo = quem; passado = []; $('desfazer').disabled = true; irPara('atelie'); Arena.lutador(0, lido(), true); $('campoNome').value = quem === 'p2' ? perfil.p2.n : perfil.n; $('guardados').hidden = quem === 'p2';
  const abas = $('abas'); if (!abas.children.length) SECOES.forEach(([n, g, i]) => { const b = opcao(n, false, () => abrirParte(g[0])); b.prepend(icone(i)); abas.append(b); });
  marcarParte(); desenharGuardados(); desenharPecas();
}
/* Quatro assuntos em cima; embaixo, as partes do assunto aberto. */
function abrirParte(i) { grupo = i; marcarParte(); desenharPecas(); Som.escolhe(); }
function marcarParte() {
  const s = SECOES.findIndex(x => x[1].includes(grupo)), g = SECOES[s][1], q = $('partes'); marcar($('abas'), s);
  if (q.dataset.s !== String(s)) { q.dataset.s = s; q.replaceChildren(...(g.length > 1 ? g.map(i => opcao(GRUPOS[i][0], false, () => abrirParte(i))) : [])); } marcar(q, g.indexOf(grupo));
}
/* Meio corpo, com a cabeça sempre na mesma altura. */
const busto = cod => { const c = novaTela(SW, 30); c.getContext('2d').drawImage(sprite(cod), 0, 2 - topoDe(cod)); return c; };
function desenharGuardados() {
  const g = $('guardados'); if (!g.children.length) for (let i = 0; i < 4; i++) g.append(opcao('', false, () => { perfil.ativo = i; passado = []; $('desfazer').disabled = true; Arena.lutador(0, lido(), true); desenharGuardados(); desenharPecas(); salvar(); }, { 'aria-label':`Personagem ${i + 1}` }));
  [...g.children].forEach((b, i) => { b.replaceChildren(busto(perfil.slots[i])); b.setAttribute('aria-pressed', i === perfil.ativo); });
}
function desenharPecas() {
  const p = $('pecas'); p.replaceChildren(); p.scrollTop = 0; miniaturas = [];
  for (const id of GRUPOS[grupo][1]) {
    const k = CAMPO[id], [, titulo, L, cor] = CAMPOS[k], atual = lerAvatar(lido())[k], caixa = el('div', { className:cor ? 'cores' : id === 'jeito' || id === 'voz' ? 'lista' : 'grade', role:'group', 'aria-label':titulo });
    L.forEach((o, i) => {
      const fechada = !liberada(perfil, k, i), b = opcao('', i === atual, () => { const a = lerAvatar(lido()); a[k] = i; trocar(escreverAvatar(a)); marcar(caixa, i); renovar(); demonstrar(id, i); Som.escolhe(); salvar(); }, { disabled:fechada });
      if (cor) { b.style.setProperty('--c', o[0]); b.style.setProperty('--d', o[1]); b.setAttribute('aria-label', `${titulo} ${i + 1}`); b.append(icone('tique')); }
      else if (id === 'jeito') b.append(o.n, el('small', { textContent:o.d })); else if (id === 'voz') b.append(o.n, el('small', { textContent:o.d }));
      else { const bicho = id === 'mascote', alto = !!FOCO[id], c = bicho ? novaTela(22, 24) : novaTela(SW, alto ? SH * 1.2 : SH); if (bicho) c.className = 'bicho'; if (alto) c.className = 'alto'; b.append(c, fechada ? o.tt ? `${o.tt} ${o.tt > 1 ? 'títulos' : 'título'}` : `Nível ${o.nv}` : o.n); miniaturas.push([c, k, i, id]); }
      /* Passar o mouse ou o foco por uma peça veste o personagem grande, sem escolher; sair devolve o que estava. */
      if (!fechada && PROVA.has(id)) { b.addEventListener('pointerenter', () => provar(k, i)); b.addEventListener('focus', () => provar(k, i)); b.addEventListener('pointerleave', desprovar); b.addEventListener('blur', desprovar); }
      caixa.append(b);
    });
    p.append(el('h3', { textContent:titulo }), caixa);
  }
  renovar();
}
/* Experimentar: só o que se vê no corpo. Golpe, comemoração, temperamento, voz e teclado precisam de clique para mostrar. */
const PROVA = new Set(['pele', 'olhos', 'boca', 'rosto', 'cabelo', 'corCabelo', 'topo', 'corTopo', 'baixo', 'corBaixo', 'pes', 'corPes', 'chapeu', 'corChapeu', 'costas', 'corCostas', 'mascote', 'corpo', 'cor']);
let provando = '';
function provar(k, i) { const a = lerAvatar(lido()); if (a[k] === i) return desprovar(); a[k] = i; provando = escreverAvatar(a); Arena.lutador(0, provando); }
function desprovar() { if (!provando) return; provando = ''; if (tela === 'atelie') Arena.lutador(0, lido()); }
/* O que vai na cabeça é mostrado de perto, com a cabeça inteira; roupa, calça e calçado aparecem no corpo inteiro, porque um recorte
   cortaria o rosto no meio; o que vai nas costas aparece de costas. */
const FOCO = { olhos:'cabeca', boca:'cabeca', rosto:'cabeca', cabelo:'cabeca', chapeu:'cabeca' };
/* Redesenha só as miniaturas visíveis na aba, no mesmo canvas, sem recriar botões. */
function renovar() {
  const base = lerAvatar(lido());
  for (const [c, k, i, id] of miniaturas) {
    const g = c.getContext('2d'); g.clearRect(0, 0, SW, SH);
    if (id === 'mascote') { const m = spriteMascote(i); if (m) g.drawImage(m, 1, 4); }
    else if (id === 'tecl') g.drawImage(iconeTecla(i), 0, 0);
    else if (id === 'golpe') { const m = Arena.icone(i), z = Math.min(2, SW / m.width | 0) || 1; g.imageSmoothingEnabled = false; g.drawImage(m, SW - m.width * z >> 1, SH - m.height * z >> 1, m.width * z, m.height * z); }
    else { const a = base.slice(); a[k] = i; miniatura(a, id === 'festa' ? ['noAr', 'costas', 'dancaE', 'bola', 'luaA', 'forca1'][i] : id === 'costas' ? 'deCostas' : 'neutro', c, FOCO[id]); }
  }
  if (alvo === 'eu') { const b = $('guardados').children[perfil.ativo]; if (b) b.replaceChildren(busto(meuAvatar())); }
}
function demonstrar(id, i) { if (id === 'tecl') Som.ouvir(i); else if (id === 'festa') Arena.demonstrar(true); else if (id === 'jeito') { const r = TEMPERAMENTOS[i].reage.acertei; Arena.emoji(0, r[1], false); Arena.movimento(0, r[0]); } else if (id === 'golpe') Arena.demonstrar(false); else Arena.mostrarPeca(id); }
function fecharAtelie() { const n = $('campoNome').value; if (alvo === 'p2') perfil.p2.n = limparNome(n, 'Jogador 2'); else perfil.n = limparNome(n, 'Você'); salvar(); apresentar(); extraAtual = ''; irPara(alvo === 'p2' ? 'preparo' : 'inicio'); }

// ---------- ligações
$('jogar').onclick = jogar; $('personalizar').onclick = () => abrirAtelie('eu'); $('ajuda').onclick = () => regras(perfil.jogo); $('comoJoga').onclick = () => regras($('qual').dataset.jogo); $('volta').onclick = $('voltaCamp').onclick = () => irPara('inicio'); $('continua').onclick = () => { perfil.contra = 'copa'; salvar(); irPara('preparo'); }; $('verNumeros').onclick = abrirNumeros; $('voltar').onclick = fecharNumeros; $('pronto').onclick = $('fechaAtelie').onclick = fecharAtelie;
$('som').onclick = () => trocarSom($('som'));
$('desfazer').onclick = () => { if (!passado.length) return; trocar(passado.pop(), true); $('desfazer').disabled = !passado.length; desenharPecas(); Som.apaga(); salvar(); };
$('sortear').onclick = () => { trocar(avatarAoAcaso((k, i) => liberada(perfil, k, i))); Arena.mostrarPeca('tudo'); desenharPecas(); Som.titulo(); salvar(); };
$('emojis').addEventListener('pointerdown', e => e.stopPropagation());
$('abreEmojis').onclick = e => { abrirEmojis($('emojis').hidden); if (e.detail) e.currentTarget.blur(); };   // com o mouse, devolve o Enter às letras
$('painel').onclick = adiantar;
addEventListener('pointerdown', Som.abrir, { once:true, capture:true }); addEventListener('keydown', Som.abrir, { once:true, capture:true });
addEventListener('click', e => { const b = e.target.closest?.('nav button,.x,.grande,.porta,#campanha header button:not(.op),#ficha header button,#painel button,#voltar,#sair,#pronto,dialog button'); if (b && b.id !== 'som') Som.botao(); });
$('sair').onclick = e => { if (e.detail) $('sair').blur(); pausar(); };
/* Saiu da aba no meio da partida: pausa sozinho, menos no online. */
document.addEventListener('visibilitychange', () => { if (document.hidden && P && P.fase !== 'fim' && P.modo !== 'online' && !parouEm) pausar(); });
$('janela').addEventListener('close', () => { if (chamada) { recusados.add(chamada); Sala.publicar({ x:chamada }); chamada = null; } retomar(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('janela').open) return;
  const livre = !document.activeElement || document.activeElement === document.body;
  if (noMenu(tela)) {
    if (e.key === 'Enter' && e.repeat) e.preventDefault();   // segurar o Enter não atravessa as telas
    else if (/^Arrow/.test(e.key) && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); andarNoMenu(e.key); }
    else if (e.key === 'Escape' && tela !== 'inicio') irPara('inicio');
    else if (e.key === 'Enter' && tela === 'inicio' && livre) { e.preventDefault(); apontada === 'campanha' ? abrirCampanha() : preparar(apontada); }
    else if (e.key === 'Enter' && tela === 'campanha' && livre) { e.preventDefault(); jogarCampanha(apontada); }
    else if (e.key === 'Enter' && tela === 'preparo' && (livre || document.activeElement.classList.contains('op')) && !$('jogar').hidden) { e.preventDefault(); jogar(); }   // numa opção, o Enter também joga
    return;
  }
  if (tela === 'atelie') { if (e.key === 'Escape') fecharAtelie(); return; }
  if (tela === 'numeros') { if (e.key === 'Escape') fecharNumeros(); return; }
  if (e.key === 'Escape') { e.preventDefault(); return !$('emojis').hidden ? abrirEmojis(false) : P?.fase === 'fim' ? sair() : pausar(); }
  if (parouEm) return;
  if (e.key === 'Enter' && P?.fase === 'fim' && livre && !e.repeat) { e.preventDefault(); return $('painel').querySelector('.acoes .forte, .acoes button')?.click(); }
  if (e.key >= '1' && e.key <= '9') return mandarEmoji(+e.key - 1);
  const b = document.activeElement; if (e.key === 'Enter' && b && b.tagName === 'BUTTON' && b.id !== 'jogar' && b.offsetParent) return;
  const k = e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'apaga' : e.key === 'ArrowLeft' ? 'esq' : e.key === 'ArrowRight' ? 'dir' : e.key === 'ArrowUp' ? 'cima' : e.key === 'ArrowDown' ? 'baixo' : limpar(e.key); if (k.length > 3 && /^(enter|apaga|cima|baixo)$/.test(k) || k === 'esq' || k === 'dir' || /^[a-z]$/.test(k)) { e.preventDefault(); Som.abrir(); tecla(k === 'enter' && P?.jogo === 'cruz' && P.fase === 'joga' ? 'confere' : k); }   // nas cruzadas, o Enter do teclado nunca apaga o que foi escrito
});

function iniciar(salvo) {
  Som.nivel = perfil.som; Titulo.montar($('titulo')); for (const [id, n] of [['personalizar', 'camisa'], ['verNumeros', 'barras'], ['ajuda', 'livro'], ['voltaCamp', 'volta'], ['jogar', 'jogar'], ['sair', 'pausa'], ['sortear', 'dado'], ['desfazer', 'desfazer'], ['pronto', 'tique']]) $(id).prepend(icone(n)); Arena.iniciar($('arena'));
  if (!salvo?.P) try { salvo = JSON.parse(sessionStorage.getItem(GUARDADA)); sessionStorage.removeItem(GUARDADA); } catch {}
  const s = salvo?.P;
  if (s && s.jogo && s.modo !== 'online' && s.fase !== 'fim') {
    P = s; if (salvo.t) { perdido = Date.now() - salvo.t; parouEm = Date.now(); }   // o relógio volta de onde estava, parado
    Arena.zerarVidas(P.v); entrarNaLuta(); const v = vidasAgora(); Arena.vidas(v[0], v[1], P.v); Arena.lutador(0, P.j[0].a); Arena.lutador(1, P.j[1].a);
    if (v.includes(0)) { soltarRelogio(); return terminar(), ligarFora(); } if (turno()) anunciarVez();
    else if (P.fase === 'joga' && !(P.d[0] && P.d[1])) { montarGrades(); pintarTeclas(); dizer(`Rodada ${P.r + 1}`); } else { P.placar.length > P.r && P.r++; comecarRodada(); }
    if (parouEm) pausar();
  }
  else { irPara('inicio'); Arena.lutador(0, meuAvatar(), true); mostrarRival(true); }   // na abertura, os dois entram em cena
  ligarFora();
}
/* A partida é montada de antemão, mas só depois que a abertura termina de se mexer. Quem clicar antes não espera: ela é montada na hora. */
function ligarFora() { setTimeout(adiantarMontagem, 1600); Sala.ligar(aoMudarSala); ligarConta(); }
/* Recarregar a página no meio de uma partida não a perde: ela volta em pausa. Fechar a aba encerra. */
const GUARDADA = CHAVE + '-partida', emAndamento = () => P && P.modo !== 'online' && P.fase !== 'fim' ? { P, t:agora() } : null;
addEventListener('pagehide', () => { try { const s = emAndamento(); s ? sessionStorage.setItem(GUARDADA, JSON.stringify(s)) : sessionStorage.removeItem(GUARDADA); } catch {} });
const quente = window.claude?.hot; quente?.snapshot?.(() => emAndamento() || { P:null });
let comecou = false; const abrirJogo = d => { if (!comecou) { comecou = true; $('app').classList.remove('cedo'); iniciar(d ?? quente?.data); } };
if (quente?.ready) { quente.ready(abrirJogo); setTimeout(abrirJogo, 1500); } else abrirJogo();
