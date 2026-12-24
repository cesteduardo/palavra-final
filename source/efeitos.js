/* Efeitos por cima da tela: um canvas em baixa resolução, com o mesmo tamanho de pixel dos
   personagens. Só existe na tela enquanto há algo em movimento, e nunca segura o jogo: a
   lógica anda sozinha, e aqui apenas se desenha.                                        */
const Efeitos = (() => {
  const COR = ['#f2b632', '#d8432e', '#f6ecd2', '#6ec6f0', '#3fa34d', '#ef8a3c', '#ff9fc0'], N = 200, parado = matchMedia('(prefers-reduced-motion:reduce)');
  const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), t = new Float32Array(N), d = new Float32Array(N), gr = new Float32Array(N), cor = new Uint8Array(N), tam = new Uint8Array(N);
  let cv, g, k = 4, W = 0, H = 0, vez = 0, rodando = false, antes = 0, voos = [], cortina = 0, corCortina = '', CX = 0, CY = 0, CW2 = 0, CH2 = 0, bloco = 14;
  function abrir() {
    if (!cv) { cv = el('canvas', { id:'efeitos', 'aria-hidden':'true' }); $('app').append(cv); }
    if (rodando) return; cv.hidden = false; k = Math.max(2, Math.round(Math.min(innerWidth / 270, innerHeight / 150))); const w = Math.ceil(innerWidth / k), h = Math.ceil(innerHeight / k);
    if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; }
    rodando = true; antes = 0; requestAnimationFrame(quadro);
  }
  function solta(a, b, c, e, dur, peso, q, n) { x[vez] = a; y[vez] = b; vx[vez] = c; vy[vez] = e; t[vez] = 0; d[vez] = dur; gr[vez] = peso; cor[vez] = q; tam[vez] = n; vez = (vez + 1) % N; }
  function quadro(agora) {
    const dt = antes ? Math.min(.05, (agora - antes) / 1000) : .016; antes = agora; let vivo = false; g.clearRect(0, 0, W, H);
    /* Cortina de blocos: cobre a tela ou o tabuleiro novo e abre em diagonal, a partir do canto de cima. */
    if (cortina > 0) {
      cortina -= dt; const q = 1 - cortina / .36, L = bloco; g.fillStyle = corCortina;
      for (let j = 0; j * L < CH2; j++) for (let i = 0; i * L < CW2; i++) { const s = 1 - Math.max(0, Math.min(1, q * 2.1 - (i * L / CW2 + j * L / CH2) * .55)); if (s <= 0) continue; const n = Math.ceil(L * s), o = L - n >> 1; g.fillRect(CX + i * L + o, CY + j * L + o, n, n); } vivo = cortina > 0;
    }
    for (let i = 0; i < N; i++) {
      if (t[i] >= d[i]) continue; t[i] += dt; if (t[i] < 0) { vivo = true; continue; } vivo = true; vy[i] += gr[i] * dt; if (gr[i] < 100 && vy[i] > 34) vy[i] = 34; x[i] += vx[i] * dt; y[i] += vy[i] * dt; if (d[i] - t[i] < .25 && (t[i] * 24 | 0) & 1) continue;
      g.fillStyle = COR[cor[i]]; const n = tam[i], vira = gr[i] < 100 && ((t[i] * 7 + i) | 0) & 1; g.fillRect(x[i] | 0, y[i] | 0, n, vira ? 1 : n);
    }
    for (let i = voos.length - 1; i >= 0; i--) {
      const v = voos[i]; v.t += dt; if (v.t < 0) { vivo = true; g.drawImage(v.im, v.x0 - 6 | 0, v.y0 - 6 | 0); continue; } const q = Math.min(1, v.t / v.d), e = q * q * (3 - 2 * q), a = v.x0 + (v.x1 - v.x0) * e, b = v.y0 + (v.y1 - v.y0) * e - Math.sin(q * 3.14) * v.alto;
      if (q >= 1) { for (let n = 0; n < 3; n++) solta(v.x1, v.y1, Math.random() * 50 - 25, -Math.random() * 40, .3, 120, 0, 2); voos.splice(i, 1); vivo = true; continue; } vivo = true;
      const s = q < .8 ? 13 : Math.max(5, 13 - (q - .8) * 40 | 0); g.fillStyle = '#ffe27a'; g.fillRect(a - (v.x1 - v.x0) * .05 - 1 | 0, b - (v.y1 - v.y0) * .05 - 1 | 0, 3, 3); g.drawImage(v.im, a - s / 2 | 0, b - s / 2 | 0, s, s);
    }
    if (vivo && !document.hidden) requestAnimationFrame(quadro); else { rodando = false; cv.hidden = true; t.set(d); voos.length = 0; cortina = 0; }
  }
  const meio = r => [(r.left + r.width / 2) / k, (r.top + r.height / 2) / k];
  return {
    trocar(c = '#1c3788') { if (parado.matches) return; abrir(); t.set(d); voos.length = 0; corCortina = c; cortina = .36; CX = CY = 0; CW2 = W; CH2 = H; bloco = 14; },
    /* O mesmo, só sobre um elemento, na cor do fundo: o tabuleiro aparece bloco a bloco sem animar cada casa. */
    revelar(e) { if (parado.matches || cortina > 0) return; abrir(); const r = e.getBoundingClientRect(); corCortina = '#2547a8'; cortina = .36; CX = Math.floor(r.left / k) - 1; CY = Math.floor(r.top / k) - 1; CW2 = Math.ceil(r.width / k) + 3; CH2 = Math.ceil(r.height / k) + 3; bloco = 9; },
    /* Faíscas saindo da borda de cada elemento, no instante em que ele se revela. */
    faiscas(els, passo = 0, inicio = 0, q = 0) {
      if (parado.matches || !els.length) return; abrir(); const rs = els.map(e => e.getBoundingClientRect());
      rs.forEach((r, i) => { const [a, b] = meio(r), w = r.width / k / 2; for (let n = 0; n < 6; n++) { const o = (n + Math.random()) / 6 * 6.28; solta(a + Math.cos(o) * w, b + Math.sin(o) * w, Math.cos(o) * 34, Math.sin(o) * 34 - 12, .34 + Math.random() * .2, 130, n & 1 ? 2 : q, 2); t[(vez + N - 1) % N] = -inicio - i * passo; } });
    },
    confete() {
      if (parado.matches) return; abrir(); const m = document.getElementById('palco').getBoundingClientRect().right / k;
      for (let n = 0; n < 90; n++) { const lado = n & 1; solta(lado ? W : m, H * .72, (lado ? -1 : 1) * (30 + Math.random() * (W - m) * .8), -70 - Math.random() * H * .9, 1.6 + Math.random() * 1.1, 95, n % COR.length, 2 + (n & 1)); t[(vez + N - 1) % N] = -Math.random() * .25; }
    },
    /* As letras de uma palavra saem de onde estão e vão até um ponto da página. */
    voar(els, palavra, [ax, ay], dur = .34, passo = .03) { if (parado.matches || !els.length) return; abrir(); els.forEach((e, i) => { const [a, b] = meio(e.getBoundingClientRect()); voos.push({ im:Arena.letra(palavra[i]), x0:a, y0:b, x1:ax / k, y1:ay / k, alto:10 + (i & 1) * 8, t:-i * passo, d:dur }); }); },
    get ativo() { return rodando; },
  };
})();
