// Gera a ficha de um personagem 2D (SVG): personagens/<nome>/ficha.png + ficha.json
// Uso: node motor/gerar_ficha2d.js <nome>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RAIZ = path.join(__dirname, '..');
const nome = process.argv[2];
if (!nome) { console.error('uso: node motor/gerar_ficha2d.js <nome>'); process.exit(1); }
const ler = (p) => fs.readFileSync(path.join(RAIZ, p), 'utf8');

const js = [ler('motor/svg2d.js'), ler('personagens/tecnico/tecnico.js'), ler('personagens/menino/menino.js'),
  ler('personagens/mergulhador/mergulhador.js'), ler('motor/ficha2d.js')].join('\n');
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000">
<svg id="s" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>
<script>${js}
const corpo = desenharFicha(${JSON.stringify(nome)});
document.getElementById('s').innerHTML = defsSvg() + corpo;
window.PRONTO = true;</script>`;

(async () => {
  const dir = path.join(RAIZ, 'personagens', nome);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  await p.setContent(html);
  await p.waitForFunction('window.PRONTO === true', null, { timeout: 5000 }).catch(() => {});
  if (erros.length) { console.error('ERROS:', erros); await b.close(); process.exit(1); }
  await p.screenshot({ path: path.join(dir, 'ficha.png') });
  await b.close();
  const P = { tecnico: 'TECNICO', menino: 'MENINO', mergulhador: 'MERGULHADOR' }[nome];
  const dados = await (async () => { // lê versão/expressões/poses do próprio modelo
    const vm = require('vm'); const ctx = {}; vm.createContext(ctx);
    vm.runInContext(js + `;this.R = {versao:${P}.versao, expressoes:${P}.expressoes, poses:Object.keys(${P}.poses), cores:${P}.cores};`, ctx);
    return ctx.R;
  })();
  fs.writeFileSync(path.join(dir, 'ficha.json'), JSON.stringify({ nome, modo: '2d-svg', ...dados }, null, 2));
  console.log('ficha gerada:', path.join('personagens', nome, 'ficha.png'));
})();
