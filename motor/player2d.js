// ===== PLAYER: relógio, legenda, etiquetas, controles =====
// render(t) desenha o quadro inteiro só a partir de t (segundos).

// ---------- legenda ----------
// Monta os blocos de cada cena distribuindo o tempo pelo tamanho do texto.
const LEGENDAS = (() => {
  const out = [];
  for (const c of CENAS) {
    const blocos = c.narr.split('|');
    const a = c.ini + 0.15, b = c.fim - 0.25;
    const pesos = blocos.map((s) => s.replace(/\*/g, '').length + 4);
    const tot = pesos.reduce((x, y) => x + y, 0);
    let t = a;
    blocos.forEach((s, i) => { const d = (b - a) * pesos[i] / tot; out.push({ ini: t, fim: t + d, texto: s }); t += d; });
  }
  return out;
})();
const LEG_Y = 1240;          // centro em 64,6% da altura (zona 55%–72%)
const LEG_MAX = 1080 - 180;  // 90 px de cada lado
function tamanhoLegenda(s) { // Arial Black maiúscula ≈ 0,74 em por letra
  return clamp(Math.floor(LEG_MAX / (s.length * 0.74)), 80, 92);
}
function desenharLegenda(t) {
  const L = LEGENDAS.find((l) => t >= l.ini && t < l.fim);
  if (!L) return '';
  const limpo = L.texto.replace(/\*/g, '').toUpperCase();
  const size = tamanhoLegenda(limpo);
  const pop = clamp((t - L.ini) * 30 / 4);
  const esc = pop < 0.5 ? lerp(0.86, 1.05, pop * 2) : lerp(1.05, 1, (pop - 0.5) * 2);
  const partes = L.texto.toUpperCase().split(/(\*[^*]+\*)/).filter(Boolean).map((p) =>
    p.startsWith('*') ? `<tspan fill="${COR.destaque}">${p.slice(1, -1)}</tspan>` : `<tspan>${p}</tspan>`).join('');
  return g(`translate(540 ${LEG_Y}) scale(${f(esc * 100) / 100})`,
    `<text class="leg" x="0" y="${f(size * 0.36)}" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="${size}" fill="${COR.legenda}" text-anchor="middle" stroke="${COR.legenda_sombra}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">${partes}</text>`,
    ` opacity="${f(clamp(pop * 2) * 100) / 100}"`);
}

// ---------- etiquetas (ano, valor, idade) ----------
function etiqueta(texto, k, y = 440) {
  const pop = clamp(k * 30 / 5);
  const esc = pop < 0.6 ? lerp(0.5, 1.12, pop / 0.6) : lerp(1.12, 1, (pop - 0.6) / 0.4);
  const size = texto.length > 8 ? 112 : 170;
  const w = Math.min(980, texto.length * size * 0.74 + 110), h = size * 1.3;
  return g(`translate(540 ${y}) scale(${f(esc * 100) / 100}) rotate(-3)`,
    `<rect x="${f(-w / 2 + 12)}" y="${f(-h / 2 + 14)}" width="${f(w)}" height="${f(h)}" rx="28" fill="${COR.legenda_sombra}" opacity="0.45"/>` +
    `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="28" fill="${COR.painel}" stroke="${COR.moldura}" stroke-width="10"/>` +
    txt(0, size * 0.36, texto, size, COR.destaque));
}
function desenharEtiquetas(t, cena) {
  let s = '';
  for (const [a, b, texto] of cena.etiquetas || []) if (t >= a && t < b) s += etiqueta(texto, t - a);
  if (cena.contador) {
    const [a, b, fim] = cena.contador;
    if (t >= a && t < fim) s += etiqueta(String(Math.round(13 * faixa(t, a, b))), Math.min(t - a, 1), 440);
  }
  return s;
}

// ---------- render ----------
let SVG = null;
function cenaEm(t) { return CENAS.find((c) => t >= c.ini && t < c.fim) || CENAS[CENAS.length - 1]; }
function render(t) {
  t = clamp(t, 0, DURACAO);
  const tc = Math.min(t, CENAS[CENAS.length - 1].fim - 1 / 30); // último segundo: quadro final parado
  const c = cenaEm(tc);
  const mundo = `<g id="mundo">${c.desenhar(tc, tc - c.ini)}</g>`;
  const hud = desenharEtiquetas(tc, c) + desenharLegenda(tc);
  SVG.innerHTML = defsSvg() + mundo + hud;
}
function renderCapa() { const corpo = desenharCapa(); SVG.innerHTML = defsSvg() + corpo; }

// ---------- player ----------
const estado = { t: 0, tocando: false, inicio: 0, capa: false };
function ajustarPalco() {
  const palco = document.getElementById('palco');
  const dica = document.getElementById('dica');
  const livreH = window.innerHeight - dica.offsetHeight - 8;
  const k = Math.min(window.innerWidth / 1080, livreH / 1920);
  palco.style.transform = `translate(-50%, 0) scale(${k})`;
  palco.parentElement.style.height = (1920 * k) + 'px';
}
function mostrar() {
  document.body.classList.toggle('tocando', estado.tocando);
  if (estado.capa) renderCapa(); else render(estado.t);
  document.getElementById('tempo').textContent = estado.capa ? 'CAPA' : estado.t.toFixed(2) + ' / ' + DURACAO + ' s';
}
function quadro(agora) {
  if (!estado.tocando) return;
  estado.t = (agora - estado.inicio) / 1000;
  if (estado.t >= DURACAO) { estado.t = DURACAO; estado.tocando = false; }
  mostrar();
  if (estado.tocando) requestAnimationFrame(quadro);
}
function tocar() { estado.capa = false; if (estado.t >= DURACAO) estado.t = 0; estado.inicio = performance.now() - estado.t * 1000; estado.tocando = true; requestAnimationFrame(quadro); mostrar(); }
function pausar() { estado.tocando = false; mostrar(); }
function irPara(t) { estado.capa = false; estado.t = clamp(t, 0, DURACAO); estado.inicio = performance.now() - estado.t * 1000; mostrar(); }
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); estado.tocando ? pausar() : tocar(); }
  else if (e.key === 'r' || e.key === 'R') { estado.tocando = false; irPara(0); }
  else if (e.key === 'ArrowRight') irPara(estado.t + 1);
  else if (e.key === 'ArrowLeft') irPara(estado.t - 1);
  else if (/^[1-9]$/.test(e.key)) { const c = CENAS[+e.key - 1]; if (c) irPara(c.ini); }
  else if (e.key === 'c' || e.key === 'C') { estado.tocando = false; estado.capa = !estado.capa; mostrar(); }
});
window.addEventListener('resize', ajustarPalco);
window.addEventListener('load', () => {
  SVG = document.getElementById('svg');
  ajustarPalco();
  // ?t=12.5 abre nesse segundo; ?capa abre a capa (usado na conferência de quadros)
  const q = new URLSearchParams(location.search);
  if (q.has('capa')) estado.capa = true;
  if (q.has('t')) estado.t = clamp(parseFloat(q.get('t')) || 0, 0, DURACAO);
  mostrar();
  window.PRONTO = true;
});
