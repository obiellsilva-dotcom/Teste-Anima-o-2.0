// Grava prontos/caverna/short.html em MP4 (1080x1920, 30 fps, sem áudio).
// O motor/gravar.js lê <canvas>; este short é SVG, então capturamos o palco quadro a quadro.
// Uso: node roteiros/caverna/gravar.js [saida.mp4]
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const saida = process.argv[2] || 'prontos/caverna/treze_na_caverna.mp4';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const erros = []; p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('file://' + path.resolve('prontos/caverna/short.html'));
  await p.waitForFunction('window.PRONTO');
  // palco em escala 1, sem a dica, para capturar 1080x1920 exatos
  await p.addStyleTag({ content: '#dica{display:none} #palco{transform:none!important;left:0!important}' });
  const dur = await p.evaluate('DURACAO'), n = Math.round(dur * 30);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const svg = p.locator('#svg');
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => render(t), i / 30);
    const img = await svg.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`quadro ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
  console.log(erros.length ? 'ERROS: ' + erros.join(' | ') : 'sem erros', '->', saida);
})();
