/* Caça-palavras e cruzadas: um tabuleiro só e um turno de cada vez. Quem não acha a palavra
   no tempo perde uma vida. Em P (a partida): placar = [1, 0...] por turno, tab = número do
   tabuleiro, feitas = palavras já resolvidas nele. O tabuleiro sempre pode ser refeito a
   partir da semente e disso.                                                             */
/* O próximo tabuleiro é montado com folga, durante o turno anterior, para a troca não pesar. */
const fabrica = { chave:'', tab:null, fazer(n) { const c = [P.sem, P.jogo, n].join(); if (this.chave !== c) { abrirPistas(PISTAS); this.tab = (P.jogo === 'caca' ? montarCaca : montarCruz)(P.sem, n); this.chave = c; } return this.tab; } };
let tab = null, casas = [], cheias = new Set(), digitadas = [], recomeca = false;
let ancora = -1, foco = -1, arrasto = null, tracada = [];
const minhaVez = () => local() || P.vezDe === 0, daVez = () => tab.pal[P.feitas.length];   // daVez só nas cruzadas
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
const textoVez = () => voce(P.vezDe) ? 'Sua vez' : `Vez de ${nome(P.vezDe)}`;

function montarTabuleiro() {
  const caca = P.jogo === 'caca', q = $('casas'); tab = fabrica.fazer(P.tab); cheias = new Set(); foco = -1;
  q.style.setProperty('--c', tab.larg); q.style.setProperty('--l', tab.alt); q.className = P.jogo;
  casas = tab.g.map((L, c) => { const b = el(L ? 'b' : 'i', { textContent:caca ? L : '' }); return b; }); q.replaceChildren(...casas); Efeitos.revelar(q);
  $('lista').replaceChildren(...tab.pal.map(p => { if (caca) return el('li', { textContent:p.w }); const i = el('li', { className:'falta', 'aria-label':`${p.L.length} letras` }); i.style.setProperty('--n', p.L.length); return i; })); $('pista').textContent = ''; contarLista();
  for (const f of P.feitas) pintarFeita(f);
}
/* Palavra resolvida: ganha a cor de quem achou. Nas cruzadas, a que ninguém completou aparece apagada. */
function pintarFeita(f, nova) {
  const p = tab.pal[f.i], cs = f.cs || p.cs; cs.forEach((c, j) => { const b = casas[c]; if (P.jogo === 'cruz') { b.textContent = p.L[j]; cheias.add(c); } b.style.setProperty('--i', j); b.className = (f.ok ? 'q' + f.q : 'perdida') + (nova ? ' achada' : ''); });
  const li = $('lista').children[f.i]; if (li) { li.textContent = p.w; li.className = f.ok ? 'q' + f.q : 'perdida'; } contarLista();
}
/* O alto da lista diz quantas palavras já saíram deste tabuleiro. */
const contarLista = () => { $('lista').dataset.n = `Palavras: ${P.feitas.length} de ${tab.pal.length}`; };

/* Três marcas ao lado do nome: os acertos seguidos de cada um. A terceira rouba uma vida. */
function pintarSequencia(roubou = -1) {
  const { seq } = andamento(P.v, P.comeca, P.placar);
  ['nomeA', 'nomeB'].forEach((id, q) => { const n = q === roubou ? SEQUENCIA : seq[q]; $(id).querySelector('.seq')?.remove(); $(id).append(el('span', { className:'seq' + (n === SEQUENCIA ? ' toda' : ''), title:'Acertos seguidos. Com três, rouba uma vida.' }, ...Array.from({ length:SEQUENCIA }, (_, i) => el('i', { className:i < n ? 'cheia' : '' })))); });
}

/* Dica das cruzadas: seta no sentido da palavra, quantas letras e a pista em letra grande. Fica clara na vez de quem joga aqui. */
function mostrarDica(p) {
  const s = novaTela(9, 9), g = s.getContext('2d'); if (p.h) { g.translate(0, 9); g.rotate(-Math.PI / 2); }
  for (const [x, y, w, h] of [[3, 0, 3, 5], [0, 4, 9, 2], [1, 6, 7, 1], [2, 7, 5, 1], [3, 8, 3, 1]]) ret(g, minhaVez() ? '#ffe27a' : '#1a1424', x, y, w, h);
  const q = $('pista'); q.classList.toggle('minha', minhaVez()); q.replaceChildren(el('span', {}, s, `${p.L.length} letras`), el('strong', { textContent:maiuscula(p.d) })); q.style.animation = 'none'; void q.offsetWidth; q.style.animation = '';
}

/* Mostra de quem é a vez, dá um respiro e só então solta o relógio. */
function anunciarVez() {
  let novo = !tab; if (novo) montarTabuleiro(); if (P.feitas.length >= tab.pal.length) { P.tab++; P.feitas = []; novo = true; montarTabuleiro(); }   // o tabuleiro só muda quando todas as palavras já saíram
  P.fase = 'conta'; P.r = P.placar.length; P.vezDe = quemJoga(P.comeca, P.r); digitadas = []; recomeca = false; ancora = -1; tracar([]);
  $('nomeA').classList.toggle('vez', P.vezDe === 0); $('nomeB').classList.toggle('vez', P.vezDe === 1); Arena.vez(P.vezDe); Som.vez(minhaVez()); $('tempo').className = 'q' + P.vezDe; $('relogio').textContent = ''; dizer(textoVez()); pintarSequencia();
  if (P.jogo === 'cruz') { const p = daVez(); mostrarDica(p); $('lista').children[P.feitas.length]?.classList.add('agora'); $('vivo').textContent = `${textoVez()}. ${p.L.length} letras: ${p.d}`; pintarVez(); }
  if (P.guia === 2 && minhaVez()) { P.guia = 0; dizer(`Sua vez. Agora valem ${JOGOS[P.jogo].seg} segundos`); }
  depois(!novo ? 700 : P.guia ? 900 : P.jogo === 'caca' ? 3000 : 2000, comecarTurno);
}
function comecarTurno() {
  const s = JOGOS[P.jogo].seg, b = BOTS[P.bot]; P.fase = 'joga'; P.d = [false, false]; P.prazo[0] = P.prazo[1] = agora() + s * 1000; P.avisou = [false, false];
  $('tempo').style.setProperty('--s', s + 's'); if (P.guia === 1 && minhaVez()) ensinar(); else $('tempo').classList.add('corre');
  if (P.modo === 'maquina' && P.vezDe === 1) { const ok = Math.random() < (P.jogo === 'cruz' ? .5 + .3 * b.foco : (.34 + .46 * b.foco) * (.65 + .35 * (1 - P.feitas.length / tab.pal.length))), x = Math.random() * (1.2 - .5 * b.foco); P.plano = { ok, de:agora(), em:agora() + (P.jogo === 'caca' ? ok ? 4000 + x * 12000 : 8000 + x * 7000 : ok ? 3000 + x * 7000 : 5000 + x * 3000) }; }   // no caça-palavras a máquina acha entre 4 e 18 s, ou desiste entre 8 e 16 s
  $('casas').classList.toggle('livre', minhaVez()); if (P.jogo === 'cruz') pintarVez(); depois(300, () => turno() && fabrica.fazer(P.tab + 1)); tique();
}
/* Primeiro turno guiado. No caça-palavras, uma palavra fácil de ler tem as pontas marcadas. */
function ensinar() {
  P.guiaDe = agora();
  if (P.jogo === 'caca') { const r = p => p.cs[1] - p.cs[0], i = tab.pal.findIndex(p => r(p) === 1), j = i < 0 ? tab.pal.findIndex(p => r(p) === tab.larg) : i; P.alvo = Math.max(0, j); const cs = tab.pal[P.alvo].cs; for (const c of [cs[0], cs.at(-1)]) casas[c].classList.add('ponta'); $('lista').children[P.alvo].classList.add('alvo'); }
  guiar(1);
}
function soltarGuia() { P.guia = 0; aprendeu(P.jogo); dizer('Ela vale assim que fica completa'); P.prazo[0] = P.prazo[1] = agora() + JOGOS[P.jogo].seg * 1000; $('tempo').classList.add('corre'); }
/* f: a palavra achada, ou nada se o tempo acabou. */
function fecharTurno(f) {
  if (P.fase !== 'joga') return; P.fase = 'mostra'; const q = P.vezDe, cruz = P.jogo === 'cruz', p = cruz ? daVez() : f && tab.pal[f.i], antes = vidasAgora(), seg = JOGOS[P.jogo].seg; P.placar.push(f ? 1 : 0); const v = vidasAgora();
  if (P.modo === 'online' && q === 0) { P.meus.push(!f ? 'x' : cruz ? p.L : f.cs[0] + '-' + f.cs.at(-1)); publicar(); }
  if (f && q === 0) P.seg = (P.seg || 0) + (P.guia === 1 ? Math.min(seg * 10, (agora() - P.guiaDe) / 100) : seg * 10 - Math.max(0, P.prazo[0] - agora()) / 100);
  if (P.guia === 1) { P.guia = 2; aprendeu(P.jogo); }
  $('tempo').classList.add('parou'); $('casas').classList.remove('livre'); tracar([]); casas.forEach(b => b.classList.remove('vez', 'cursor', 'ancora', 'oculta', 'ponta'));
  if (cruz) P.feitas.push({ i:P.feitas.length, q, ok:f ? 1 : 0 }); else if (f) P.feitas.push({ i:f.i, q, ok:1, cs:f.cs });
  if (cruz || f) pintarFeita(P.feitas.at(-1), true); if (f) { const cs = (f.cs || p.cs).map(c => casas[c]); Efeitos.faiscas(cs, .055, .05, q ? 6 : 4); }
  /* No fim da partida, o caça-palavras mostra onde estavam as que sobraram. */
  if (!cruz && v.includes(0)) tab.pal.forEach((p, i) => { if (!P.feitas.some(f => f.i === i)) for (const c of p.cs) if (!/q\d/.test(casas[c].className)) casas[c].className = 'perdida'; });
  const roubou = f && v[1 - q] < antes[1 - q]; pintarSequencia(roubou ? q : -1);
  if (roubou) { dizer('Três seguidas: roubou 1 vida'); Som.acerto(); Efeitos.voar((f.cs || p.cs).map(c => casas[c]), p.L, Arena.centro(q)); Arena.golpe(q, p.L, () => { mostrarVidas(antes, v); reagir(1 - q, 'apanhei'); }); }
  else if (f) { dizer(maiuscula(p.w)); Som.acerto(); reagir(q, 'acertei'); }
  else { dizer(cruz ? `Era ${p.w}` : 'Acabou o tempo'); Som.tempo(); Arena.golpe(1 - q, p ? p.L : 'tempo', () => { mostrarVidas(antes, v); reagir(q, 'apanhei'); }); }
  $('vivo').textContent = f ? `${nome(q)} achou ${p.w}${roubou ? ` e roubou 1 vida de ${nome(1 - q)}` : ''}` : `${cruz ? `A palavra era ${p.w}. ` : ''}${nome(q)} perde 1 vida`;
  depois(f && !roubou ? 1000 : 2000, () => v.includes(0) ? terminar() : anunciarVez());
}
function tiqueTurno(t) {
  if (P.guia === 1 && minhaVez()) P.prazo[0] = P.prazo[1] = t + JOGOS[P.jogo].seg * 1000;
  if (P.modo === 'online') { lerTurnoRival(); if (P?.fase !== 'joga') return; vigiarRival(t); if (P?.fase !== 'joga') return; }
  if (P.modo === 'maquina' && P.vezDe === 1) {
    if (t >= P.plano.em) { const i = P.jogo === 'cruz' ? 0 : sorteioLivre(); return fecharTurno(P.plano.ok ? { i, cs:tab.pal[i].cs } : null); }
    if (P.jogo === 'cruz') marcarOcultas((t - P.plano.de) / (P.plano.em - P.plano.de) * (P.plano.ok ? 1 : .6));
  }
  if (t >= P.prazo[0] && (minhaVez() || P.modo === 'maquina')) return fecharTurno(null);
  const s = Math.max(0, Math.ceil((P.prazo[0] - t) / 1000)), R = $('relogio'); if (R.textContent === String(s)) return;
  R.textContent = s; R.classList.toggle('pressa', s <= 5); $('tempo').classList.toggle('pouco', s > 0 && s <= 5); if (minhaVez() && s > 0 && s <= 5) Som.tique(s);
  if (P.jogo === 'cruz' && s === 6 && !P.avisou[P.vezDe]) { P.avisou[P.vezDe] = true; reagir(P.vezDe, 'tempo'); }
}
const sorteioLivre = () => { const l = tab.pal.map((_, i) => i).filter(i => !P.feitas.some(f => f.i === i)); return l[Math.random() * l.length | 0]; };

// ---------- caça-palavras: arrastar, tocar na primeira e na última letra, ou setas e Enter
function tracar(cs) { if (cs.join() === tracada.join()) return; for (const c of tracada) casas[c]?.classList.remove('traco'); tracada = cs; for (const c of cs) casas[c].classList.add('traco'); }
function marcarAncora(c) { casas[ancora]?.classList.remove('ancora'); ancora = c; casas[c]?.classList.add('ancora'); }
function marcarFoco(c) { casas[foco]?.classList.remove('cursor'); foco = c; casas[c]?.classList.add('cursor'); }
function conferirTraco(cs) {
  const i = palavraEm(tab, cs, P.feitas); marcarAncora(-1); tracar([]); if (i >= 0) return fecharTurno({ i, cs }); if (cs.length < 2) return;
  Som.erro(); Arena.nao(ativo()); for (const c of cs) { const b = casas[c]; b.classList.remove('errou'); void b.offsetWidth; b.classList.add('errou'); }
}
const podeTracar = () => P?.fase === 'joga' && !parouEm && P.jogo === 'caca' && minhaVez();
function ligarCaca() {
  const q = $('casas'), lugar = (e, r) => [e.clientX - r.left, e.clientY - r.top].map((v, i) => Math.max(0, Math.min(tab.larg - 1, v / (i ? r.height : r.width) * tab.larg | 0))), seguir = (a, x, y) => reta(a, x, y, tab.larg);
  q.addEventListener('pointerdown', e => { if (!podeTracar() || e.button > 0) return; e.preventDefault(); Som.abrir(); marcarFoco(-1); const r = q.getBoundingClientRect(), [x, y] = lugar(e, r); arrasto = { c:y * tab.larg + x, r, id:e.pointerId }; try { q.setPointerCapture(e.pointerId); } catch {} tracar([arrasto.c]); });
  q.addEventListener('pointermove', e => { if (arrasto?.id === e.pointerId && podeTracar()) tracar(seguir(arrasto.c, ...lugar(e, arrasto.r))); });
  q.addEventListener('pointerup', e => {
    if (arrasto?.id !== e.pointerId) return; const a = arrasto; arrasto = null; if (!podeTracar()) return tracar([]); const [x, y] = lugar(e, a.r), fim = y * tab.larg + x;
    if (fim !== a.c) return conferirTraco(seguir(a.c, x, y)); tracar([]);
    if (ancora < 0) { marcarAncora(fim); Som.tecla(); } else if (ancora === fim) marcarAncora(-1); else conferirTraco(seguir(ancora, x, y));
  });
  q.addEventListener('pointercancel', () => { arrasto = null; tracar([]); });
}

// ---------- cruzadas: vale digitar a palavra inteira ou só o que falta
const dadasDe = p => p.cs.map((c, i) => cheias.has(c) ? p.L[i] : '');
function pintarVez(nova) {
  const p = daVez(), meu = minhaVez(), e = encaixar(dadasDe(p), digitadas);
  p.cs.forEach((c, i) => { const b = casas[c]; if (!cheias.has(c)) b.textContent = meu ? e.casas[i] : ''; b.classList.add('vez'); b.classList.toggle('cursor', meu && i === e.cursor); b.classList.toggle('nova', !!nova && i === e.cursor - 1); });
}
function marcarOcultas(parte) { const livres = daVez().cs.filter(c => !cheias.has(c)), n = Math.min(livres.length, Math.floor(parte * (livres.length + 1))); livres.forEach((c, i) => casas[c].classList.toggle('oculta', i < n)); }
function digitarCruz(k) {
  if (k === 'apaga') { if (!digitadas.length) return; digitadas.pop(); recomeca = false; Som.apaga(tecladoDe(ativo())); return pintarVez(); }
  if (k === 'confere') { dizer(recomeca ? 'Não é essa' : 'Faltam letras', true); return Som.erro(); }
  if (k === 'enter') { digitadas = []; recomeca = false; Som.apaga(tecladoDe(ativo())); return pintarVez(); }
  if (k.length > 1) return; if (P.guia === 1) soltarGuia(); if (recomeca) { digitadas = []; recomeca = false; }
  const p = daVez(), dadas = dadasDe(p); digitadas.push(k); Som.tecla(digitadas.length - 1, k, tecladoDe(ativo())); Arena.toque(ativo()); if (completou(dadas, digitadas, p.L)) return fecharTurno({});
  pintarVez(true); if (encaixar(dadas, digitadas).cheia) { recomeca = true; Som.erro(); Arena.nao(ativo()); dizer('Não é essa', true); for (const c of p.cs) { const b = casas[c]; b.classList.remove('errou'); void b.offsetWidth; b.classList.add('errou'); } }
}

function teclaTurno(k) {
  if (P.fase !== 'joga' || !minhaVez()) return; if (P.jogo === 'cruz') { digitarCruz(k); if (P?.modo === 'online' && P.fase === 'joga') contarLetras(); return; }
  const n = tab.larg, col = foco % n, lin = foco / n | 0; if (k === 'enter') { if (foco < 0) return marcarFoco(0); if (ancora < 0) { marcarAncora(foco); return Som.tecla(); } return ancora === foco ? marcarAncora(-1) : conferirTraco(reta(ancora, col, lin, n)); }
  const m = { esq:[-1, 0], dir:[1, 0], cima:[0, -1], baixo:[0, 1] }[k]; if (!m) return; if (foco < 0) return marcarFoco(0);
  const x = Math.max(0, Math.min(n - 1, col + m[0])), y = Math.max(0, Math.min(n - 1, lin + m[1])); marcarFoco(y * n + x); tracar(ancora < 0 ? [] : reta(ancora, x, y, n));
}

/* Online: cada um manda o que achou, e o outro aparelho confere no próprio tabuleiro. */
function lerTurnoRival() {
  const s = Sala.par(P.vs)?.presence, m = s?.m; if (!m || m.id !== P.id) return; P.viu = true; P.sumiu = 0; if (P.fase !== 'joga' || P.vezDe !== 1) return;
  const feitos = P.placar.filter((_, t) => quemJoga(P.comeca, t) === 1).length, j = typeof m.l === 'string' ? m.l.split(',')[feitos] : '';
  if (!j) { if (P.jogo === 'cruz' && Number.isInteger(s.k)) { const n = daVez().cs.filter(c => !cheias.has(c)).length; marcarOcultas(Math.min(n, Math.max(0, s.k)) / (n + 1) + .001); } return; }
  if (P.jogo === 'cruz') return fecharTurno(j === daVez().L ? {} : null);
  const x = /^(\d{1,3})-(\d{1,3})$/.exec(j), n = tab.larg, a = x ? +x[1] : 999, b = x ? +x[2] : 999; if (a >= n * n || b >= n * n) return fecharTurno(null);
  const cs = reta(a, b % n, b / n | 0, n), i = cs.at(-1) === b ? palavraEm(tab, cs, P.feitas) : -1; fecharTurno(i >= 0 ? { i, cs } : null);
}
