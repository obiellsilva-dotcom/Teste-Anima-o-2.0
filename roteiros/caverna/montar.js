// Monta o arquivo único prontos/caverna/short.html colando as partes:
// motor 2D -> elenco (fichas aprovadas) -> cenários -> cenas -> player.
// Uso: node roteiros/caverna/montar.js
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
const partes = [
  'motor/svg2d.js',
  'personagens/tecnico/tecnico.js',
  'personagens/menino/menino.js',
  'personagens/mergulhador/mergulhador.js',
  'cenarios/caverna2d/cenarios.js',
  'roteiros/caverna/cenas.js',
  'motor/player2d.js',
];
const js = partes.map((p) => `// ---------- ${p} ----------\n` + fs.readFileSync(path.join(RAIZ, p), 'utf8')).join('\n');
const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Treze na Caverna</title>
<style>
  html, body { margin: 0; height: 100%; background: #000; overflow: hidden; }
  #moldura { position: relative; width: 100%; }
  #palco { position: absolute; left: 50%; top: 0; width: 1080px; height: 1920px; transform-origin: 50% 0; overflow: hidden; background: #0b0e14; }
  #svg { display: block; width: 1080px; height: 1920px; }
  #dica { color: #9aa1ae; font: 14px/1.5 sans-serif; text-align: center; padding: 6px 8px; transition: opacity .3s; }
  #tempo { color: #e3d5b3; font-weight: 700; margin-left: 10px; }
  body.tocando #dica { opacity: 0; }
  body.tocando #palco { cursor: none; }
</style>
</head>
<body>
<div id="moldura"><div id="palco"><svg id="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"></svg></div></div>
<div id="dica">Espaço: play/pausa · R: início · ← →: 1 s · 1–9: cenas · C: capa <span id="tempo"></span></div>
<script>
${js}
</script>
</body>
</html>
`;
const saida = path.join(RAIZ, 'prontos', 'caverna', 'short.html');
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.writeFileSync(saida, html);
console.log('montado:', path.relative(RAIZ, saida), html.split('\n').length, 'linhas');
