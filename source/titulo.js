/* O título joga uma partida: "Palavra" cai letra por letra, "FAROL" é a primeira tentativa,
   as cores mostram o que falta, e a segunda acerta FINAL. Depois, a cada poucos segundos, ele
   tenta outra palavra ou passa uma onda. Só transform e opacity, e nada roda fora da tela
   inicial, com a aba oculta ou com movimento reduzido.                                   */
const Titulo = (() => {
  const CERTA = 'final', TENTATIVAS = ['fatal', 'sinal', 'funil', 'linha', 'canal', 'feira', 'filha', 'local', 'lapis'], quieto = matchMedia('(prefers-reduced-motion:reduce)');
  let letras = [], casas = [], leva = 0, relogio = 0, ultima = -1, aberto = false;
  const mover = (e, q, ms, atraso = 0) => e.animate(q.map(k => ({ easing:'ease-in-out', ...k })), { duration:ms, delay:atraso, fill:'backwards' });
  const pulo = (e, atraso, alto = 22) => mover(e, [{ transform:'none' }, { transform:'scale(1.12,.8)', offset:.18 }, { transform:`translateY(-${alto}%) scale(.92,1.12)`, offset:.48 }, { transform:'scale(1.1,.86)', offset:.8 }, { transform:'none' }], 420, atraso);
  const espera = (ms, n) => new Promise(r => setTimeout(() => n === leva && r(), ms));
  const vestir = (b, l, v) => { b.textContent = l; b.className = v < 0 ? 'vazia' : 'r' + v; };
  /* Vira a casa: fecha, troca letra e cor no meio, abre. */
  function virar(b, l, v, atraso) { const n = leva; mover(b, [{ transform:'none' }, { transform:'scaleY(.05)', offset:.46 }, { transform:'scaleY(.05)', offset:.54 }, { transform:'scaleY(1.14)', offset:.82 }, { transform:'none' }], 320, atraso); setTimeout(() => { if (n === leva) vestir(b, l, v); }, atraso + 160); }
  const mostrar = (w, atraso = 80) => { const v = avaliar(w, CERTA); casas.forEach((b, i) => virar(b, w[i], v[i], i * atraso)); };
  const digitar = async (w, n) => { for (let i = 0; i < 5; i++) { vestir(casas[i], w[i], -1); mover(casas[i], [{ transform:'scale(.7)' }, { transform:'scale(1.14,1.08)', offset:.5 }, { transform:'none' }], 150); await espera(55, n); } };
  async function acertar(n) { mostrar(CERTA, 70); await espera(620, n); casas.forEach((b, i) => pulo(b, i * 55, 26)); Efeitos.faiscas(casas, .055, .12, 0); }
  const pronto = () => casas.forEach((b, i) => vestir(b, CERTA[i], 2));

  async function abertura(n) {
    casas.forEach(b => vestir(b, '', -1));
    letras.forEach((e, i) => mover(e, [{ transform:'translateY(-170%) scale(.9,1.2)', opacity:0, easing:'ease-in' }, { transform:'translateY(-110%) scale(.9,1.2)', opacity:1, offset:.14, easing:'ease-in' }, { transform:'none', offset:.52, easing:'ease-out' }, { transform:'scale(1.2,.66)', offset:.64, easing:'ease-in-out' }, { transform:'translateY(-10%) scale(.95,1.08)', offset:.82, easing:'ease-in-out' }, { transform:'none' }], 480, i * 42));
    casas.forEach((b, i) => mover(b, [{ transform:'scale(0)' }, { transform:'scale(1.12)', offset:.7 }, { transform:'none' }], 220, 380 + i * 40));
    await espera(720, n); await digitar('farol', n); await espera(90, n); mostrar('farol', 60); await espera(820, n); await acertar(n);
  }
  async function brincar(n) {
    if (Math.random() < .35) { [...letras, ...casas].forEach((e, i) => pulo(e, i * 45, 16)); return; }
    let i; do i = Math.random() * TENTATIVAS.length | 0; while (i === ultima); ultima = i; mostrar(TENTATIVAS[i]); await espera(1700, n); await acertar(n);
  }
  function agendar(ms) { const n = leva; clearTimeout(relogio); relogio = setTimeout(async () => { if (n !== leva) return; if (!document.hidden) await brincar(n); if (n === leva) agendar(6000 + Math.random() * 4000); }, ms); }
  return {
    montar(h) {
      const p = el('span', { className:'palavra' }, ...[...'Palavra'].map(l => el('i', { textContent:l, 'data-l':l }))), f = el('span', { className:'final' }, ...[...CERTA].map(() => el('b'))); for (const s of [p, f]) s.setAttribute('aria-hidden', 'true'); h.replaceChildren(p, f); letras = [...p.children]; casas = [...f.children]; pronto();
      h.addEventListener('pointerover', e => { if (/^[IB]$/.test(e.target.tagName) && !quieto.matches && !e.target.getAnimations().length) pulo(e.target, 0, 18); });
    },
    /* Na primeira vez, a abertura inteira; ao voltar de uma partida, só a onda. */
    entrar() { const n = ++leva; clearTimeout(relogio); pronto(); if (quieto.matches) return; if (!aberto) { aberto = true; abertura(n).then(() => agendar(6500)); } else { [...letras, ...casas].forEach((e, i) => pulo(e, i * 35, 16)); agendar(6000); } },
    sair() { leva++; clearTimeout(relogio); for (const e of [...letras, ...casas]) e.getAnimations().forEach(a => a.cancel()); pronto(); },
    get texto() { return casas.map(b => b.textContent).join(''); },
  };
})();
