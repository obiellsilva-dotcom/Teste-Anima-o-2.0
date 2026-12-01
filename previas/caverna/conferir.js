// Confere o short: erros, legendas no palco, e grava quadros de amostra.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const url = 'file://' + path.resolve('prontos/caverna/short.html');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 1000 } });
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await p.goto(url); await p.waitForFunction('window.PRONTO');
  const r = await p.evaluate(() => {
    const ruins = [];
    for (const L of LEGENDAS) {
      const t = (L.ini + L.fim) / 2; render(t);
      const bb = document.querySelector('text.leg').getBBox(); // sem o pop (escala 1 no meio)
      const sz = +document.querySelector('text.leg').getAttribute('font-size');
      const x0 = 540 + bb.x - 10, x1 = 540 + bb.x + bb.width + 10;
      if (x0 < 90 || x1 > 990 || sz < 80 || sz > 96) ruins.push([L.texto, Math.round(x0), Math.round(x1), sz]);
    }
    const palavras = CENAS.map((c) => c.narr.replace(/\*/g, '').split('|').join(' ').split(/\s+/).filter(Boolean).length);
    const soma = CENAS.reduce((s, c, i) => s + (c.fim - c.ini) + (i && c.ini !== CENAS[i - 1].fim ? 999 : 0), 0);
    return { ruins, palavras, total: palavras.reduce((a, b) => a + b), soma, DURACAO, blocos: LEGENDAS.length };
  });
  console.log(JSON.stringify(r));
  const q = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  q.on('pageerror', (e) => erros.push(e.message));
  const tempos = (process.argv[2] || '0,3,8,12,18,26,31,35,40,46,50,54,57,62,65,70,74.5').split(',');
  for (const t of tempos) {
    await q.goto(url + '?t=' + t); await q.waitForFunction('window.PRONTO');
    await q.locator('#svg').screenshot({ path: `previas/caverna/q_${t}.png` });
  }
  await q.goto(url + '?capa'); await q.waitForFunction('window.PRONTO');
  await q.locator('#svg').screenshot({ path: 'previas/caverna/capa.png' });
  console.log('erros:', erros.length ? erros : 'nenhum');
  await b.close();
})();
