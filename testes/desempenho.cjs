// node testes/desempenho.cjs [palpite|caca|cruz|titulo] [arquivo]   — mede o laço de desenho durante uma partida em 1366×768, com golpes e emojis sem parar.
// Cada jogo é medido duas vezes: em velocidade normal e com o processador 4× mais lento.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const puro = fs.readFileSync(process.argv[3] || path.join(__dirname, '../index.html'), 'utf8'), html = puro.replace("const quente = window.claude?.hot;", "window.__t = { Arena, Efeitos: typeof Efeitos === 'object' ? Efeitos : null };\nconst quente = window.claude?.hot;");
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(html); }).listen(0); await new Promise(r => srv.on('listening', r));
  const nav = await chromium.launch({ args: ['--enable-precise-memory-info'] }), url = `http://localhost:${srv.address().port}/`;
  for (const [jogo, lento] of ['palpite', 'caca', 'cruz'].flatMap(j => [[j, 1], [j, 4]])) {
    const nome = `${jogo}${lento > 1 ? `, ${lento}× mais lento` : ''}`, viewport = { width: 1366, height: 768 }; if (process.argv[2] && jogo !== process.argv[2]) continue;
    const p = await (await nav.newContext({ viewport, deviceScaleFactor: 1 })).newPage(), cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: lento });
    await p.addInitScript(j => { localStorage['palavra-final'] = JSON.stringify({ jogo: j, letras: 8, vidas: 10, contra: 'maquina', tem: [], viu: 'palpite caca cruz ', t: 1 }); }, jogo); await p.goto(url); await p.waitForSelector('#portas .esta'); const carga = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], f = performance.getEntriesByName('first-contentful-paint')[0]; return [Math.round(n.domContentLoadedEventEnd), Math.round(f?.startTime ?? 0)]; });
    await p.click(`#portas [data-jogo=${jogo}]`); await p.click('#jogar'); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => {
      const A = __t.Arena, m = A.medir(500, true); let i = 0; const id = setInterval(() => { i++; A.golpe(i % 2, 'praia', null); A.emoji(i % 2, i % 12, false); }, 1300);
      const mem0 = performance.memory.usedJSHeapSize; while (m.n < 500) await new Promise(r => setTimeout(r, 250)); clearInterval(id);
      const cpu = [...m.cpu].sort((a, b) => a - b), d = []; for (let k = 1; k < m.n; k++) d.push(m.em[k] - m.em[k - 1]); d.sort((a, b) => a - b); const q = (v, p) => v[Math.min(v.length - 1, v.length * p | 0)];
      return { cpuMedia: cpu.reduce((a, b) => a + b) / cpu.length, cpuP99: q(cpu, .99), cpuPior: cpu.at(-1), entreMedia: d.reduce((a, b) => a + b) / d.length, entreP99: q(d, .99), entrePior: d.at(-1), perdidos: d.filter(x => x > 25).length, memKB: (performance.memory.usedJSHeapSize - mem0) / 1024 };
    });
    console.log(nome, '\n  carga: DOM pronto em', carga[0], 'ms, primeira pintura em', carga[1], 'ms\n ', JSON.stringify(r, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v));
  }
  /* Tela de título: raios, personagens, logotipo e os efeitos por cima, um depois do outro, por seis segundos. */
  if (!process.argv[2] || process.argv[2] === 'titulo') for (const lento of [1, 4]) {
    const p = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage(), cdp = await p.context().newCDPSession(p); await p.goto(url); await p.waitForSelector('#portas .esta'); await p.waitForTimeout(400); await cdp.send('Emulation.setCPUThrottlingRate', { rate: lento });
    const r = await p.evaluate(async () => {
      const E = __t.Efeitos, casas = [...document.querySelectorAll('#titulo b')], d = [], longas = [], m = __t.Arena.medir(2000, true); new PerformanceObserver(l => l.getEntries().forEach(e => longas.push(e.duration))).observe({ entryTypes: ['longtask'] }); let i = 0, antes = 0;
      const id = setInterval(() => [() => E.trocar(), () => E.confete(), () => E.voar(casas, 'final', [150, 600]), () => E.faiscas(casas, .05)][i++ % 4](), 500), t0 = performance.now(); await new Promise(fim => { const q = t => { if (antes) d.push(t - antes); antes = t; performance.now() - t0 < 6000 ? requestAnimationFrame(q) : fim(); }; requestAnimationFrame(q); }); clearInterval(id);
      d.sort((a, b) => a - b); const cpu = [...m.cpu.slice(0, m.n)].sort((a, b) => a - b); return { arenaMedia: cpu.reduce((a, b) => a + b) / cpu.length, arenaP99: cpu[cpu.length * .99 | 0], quadros: d.length, entreMedia: d.reduce((a, b) => a + b) / d.length, entreP99: d[d.length * .99 | 0], entrePior: d.at(-1), perdidos: d.filter(x => x > 25).length, tarefasLongas: longas.length };
    });
    console.log(`tela de título com efeitos${lento > 1 ? `, ${lento}× mais lento` : ''}`, '\n ', JSON.stringify(r, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v));
  }
  console.log('tamanho:', puro.length, 'caracteres,', Buffer.byteLength(puro), 'bytes, gzip', zlib.gzipSync(puro, { level: 9 }).length); await nav.close(); srv.close();
})();
