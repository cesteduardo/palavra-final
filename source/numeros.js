/* Estatísticas de quem joga: o personagem à esquerda, os números à direita. */
const FMT = new Intl.NumberFormat('pt-BR'), DEC = new Intl.NumberFormat('pt-BR', { minimumFractionDigits:1, maximumFractionDigits:1 }), plural = (n, um, varios) => `${FMT.format(n)} ${n === 1 ? um : varios}`;
const linhaNum = (rotulo, valor) => el('div', {}, el('dt', { textContent:rotulo }), el('dd', { textContent:valor }));
/* Bloco de número grande. O valor sobe até o fim em meio segundo; com movimento reduzido já aparece pronto. */
function bloco(rotulo, valor, resto = '', sufixo = '') {
  const b = el('strong', { textContent:valor === null ? '–' : FMT.format(valor) + sufixo }); if (valor && !calmo.matches) { let i = 0; b.textContent = '0' + sufixo; const id = setInterval(() => { b.textContent = FMT.format(Math.round(valor * Math.min(1, ++i / 12))) + sufixo; if (i >= 12 || !b.isConnected) clearInterval(id); }, 40); }
  return el('div', { className:'bloco', title:({ Sequência:'Vitórias seguidas', Peças:'Roupas e mascotes liberados por nível e títulos' })[rotulo] || '' }, el('span', { textContent:rotulo }), b, ...(resto ? [el('small', { textContent:resto })] : []));
}
/* Em quantas tentativas as palavras saíram: seis barras de uma cor só, com o número ao lado. */
function barras(d) {
  const topo = Math.max(1, ...d), q = el('div', { className:'barras', role:'img', 'aria-label':'Palavras certas por tentativa: ' + d.map((n, i) => `${i + 1}ª, ${n}`).join('; ') },
    ...d.map((n, i) => { const b = el('i', { className:n ? '' : 'nada' }); b.style.setProperty('--v', n / topo); b.style.setProperty('--i', i); return el('div', { title:`${plural(n, 'palavra', 'palavras')} na ${i + 1}ª tentativa` }, el('span', { textContent:i + 1 }), el('div', {}, b), el('b', { textContent:FMT.format(n) })); })); q.style.setProperty('--n', FMT.format(topo).length); return q;
}
function cartaoJogo(k) {
  const o = perfil.e.j[k], c = el('section', { className:'cartao' }, el('h3', {}, figura(k), JOGOS[k].n)); if (!o.p) { c.append(el('p', { textContent:'Nenhuma partida ainda.' })); return c; }
  const l = el('dl', {}, linhaNum('Vitórias', `${FMT.format(o.v)} de ${FMT.format(o.p)}`)); c.append(l);
  if (k === 'palpite') { l.append(linhaNum('Palavras certas', `${FMT.format(o.a)} de ${FMT.format(o.r)}`)); if (o.a) { l.append(linhaNum('Média de tentativas', DEC.format(o.t / o.a))); c.append(el('h4', { textContent:'Tentativa em que acertou' }), barras(o.d)); } }
  else { l.append(linhaNum('Palavras achadas', `${FMT.format(o.a)} de ${FMT.format(o.r)}`)); if (o.a) l.append(linhaNum('Tempo médio', `${DEC.format(o.t / o.a / 10)} s`)); l.append(linhaNum('Vidas roubadas', FMT.format(o.b))); }
  return c;
}
function desenharNumeros() {
  const e = perfil.e, n = nivelCom(perfil.v), [tem, ha] = colecao(perfil), antes = perfil.v - e.v, u = [...e.u].map(Number), v = u.filter(Boolean).length;
  $('quem').textContent = perfil.n; $('progresso').replaceChildren(...marcasDeNivel(), el('span', { textContent:`${faltam(vitoriasPara(n + 1) - perfil.v)} para o nível ${n + 1}` }));
  $('blocos').replaceChildren(bloco('Partidas', e.p), bloco('Vitórias', e.v), bloco('Aproveitamento', e.p ? parteDe(e.v, e.p) : null, '', '%'), bloco('Sequência', e.s, `melhor: ${FMT.format(e.m)}`), bloco('Títulos', perfil.tt), bloco('Peças', tem, `de ${ha}`));
  $('ultimas').hidden = !u.length; $('ultimas').replaceChildren(el('span', { textContent:'Últimas partidas' }), el('div', { role:'img', 'aria-label':`${plural(v, 'vitória', 'vitórias')} e ${plural(u.length - v, 'derrota', 'derrotas')} nas últimas ${u.length}` }, ...u.map((x, i) => { const b = el('b', { className:x ? 'v' : 'd', textContent:x ? 'V' : 'D' }); b.style.setProperty('--i', i); return b; })));
  $('jogos').className = e.j.palpite.a ? '' : 'curto'; $('jogos').replaceChildren(...Object.keys(JOGOS).map(cartaoJogo));
  const dia = e.desde ? new Date(e.desde).toLocaleDateString('pt-BR') : '';
  $('notaNum').textContent = (!e.p ? 'Termine uma partida para começar a contar. ' : '') + (antes > 0 ? dia ? `Contagem desde ${dia}. ${antes > 1 ? `As ${FMT.format(antes)} vitórias anteriores valem` : 'A vitória anterior vale'} para o nível. ` : `${antes > 1 ? `As ${FMT.format(antes)} vitórias que você já tinha valem` : 'A vitória que você já tinha vale'} para o nível. ` : '') + 'Partidas abandonadas e partidas em Dois aqui não entram na conta.';
}
function abrirNumeros() { irPara('numeros'); Arena.lutador(0, meuAvatar(), true); desenharNumeros(); $('numeros').scrollTop = 0; }
const fecharNumeros = () => irPara('inicio');
