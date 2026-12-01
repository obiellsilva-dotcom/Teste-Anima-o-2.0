// ===== MOTOR 2D EM SVG (para short.html de arquivo único) =====
// Script comum (sem import/export): é colado pelo montador dentro do HTML.
// Cores: SÓ as da paleta oficial (motor/paleta.js). Tons de luz/sombra/contorno são
// derivados delas por mistura (toon de 3 faixas, contorno tom-sobre-tom).

const COR = {
  vazio: '#0b0e14', pedra_escura: '#1a1e27', pedra: '#2c323e', pedra_clara: '#414858',
  junta: '#08090d', brasa_nucleo: '#ffe08a', brasa: '#ff8526', brasa_funda: '#d9431a',
  ambiente_frio: '#34506e', folha_escura: '#1e3a2c', folha: '#2e5a3a', folha_clara: '#4b8048',
  grama: '#3a6234', terra: '#5e4330', ceu_noite: '#0f1a2c', ceu_alto: '#1d3354',
  ceu_horizonte: '#f2a66a', sol: '#ffb867', lampada: '#ffc27a', luar: '#8fb4ff',
  pele_1: '#f1c493', pele_2: '#d8975f', pele_3: '#a8693f', cabelo: '#2a1c17', olho: '#110f16',
  couro_escuro: '#3e2a20', tecido_azul: '#3f5d7d', tecido_vinho: '#6c2e36', creme: '#e3d5b3',
  metal: '#5a606d', metal_claro: '#9aa1ae', ouro: '#d9a53a',
  petroleo: '#0f4652', petroleo_borda: '#082a33', grade: '#1e6672', grade_fina: '#145561',
  bokeh: '#3a8c99', seta: '#ff9b33', painel: '#1a1414', moldura: '#f2a444',
  legenda: '#ffffff', destaque: '#f5b83d', legenda_sombra: '#000000',
};

// ---------- números ----------
const f = (n) => Math.round(n * 10) / 10;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const faixa = (t, a, b) => suave((t - a) / (b - a)); // 0 antes de a, 1 depois de b
// "aleatório" determinístico: mesmo n -> mesmo valor, sempre
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- cores derivadas ----------
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, k) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
}
const contorno = (c) => mix(c, COR.junta, 0.62);     // tom-sobre-tom escuro
const sombraDe = (c) => mix(mix(c, COR.junta, 0.22), COR.ambiente_frio, 0.2); // sombra fria
const luzDe = (c) => mix(c, COR.brasa_nucleo, 0.3);   // luz quente

// ---------- toon de 3 faixas (gradiente de paradas duras) ----------
const DEFS = new Map();
function toon(c) {
  const id = 't' + c.slice(1);
  if (!DEFS.has(id)) {
    const L = luzDe(c), S = sombraDe(c);
    DEFS.set(id, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.3">` +
      `<stop offset="0" stop-color="${L}"/><stop offset="0.22" stop-color="${L}"/>` +
      `<stop offset="0.22" stop-color="${c}"/><stop offset="0.66" stop-color="${c}"/>` +
      `<stop offset="0.66" stop-color="${S}"/><stop offset="1" stop-color="${S}"/></linearGradient>`);
  }
  return `url(#${id})`;
}
function brilho(id, c) { // halo radial para luzes
  const k = 'b' + id;
  if (!DEFS.has(k)) DEFS.set(k, `<radialGradient id="${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.85"/>` +
    `<stop offset="0.35" stop-color="${c}" stop-opacity="0.35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
  return `url(#${k})`;
}
function feixe(id, c) { // facho de lanterna (some na ponta)
  const k = 'f' + id;
  if (!DEFS.has(k)) DEFS.set(k, `<linearGradient id="${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0.55"/>` +
    `<stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`);
  return `url(#${k})`;
}
const defsSvg = () => '<defs>' + [...DEFS.values()].join('') + '</defs>';

// ---------- formas ----------
const LW = 7; // contorno grosso
function ret(x, y, w, h, r, c, lw = LW) {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${toon(c)}" stroke="${contorno(c)}" stroke-width="${lw}" stroke-linejoin="round"/>`;
}
function elip(cx, cy, rx, ry, c, lw = LW) {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${toon(c)}" stroke="${contorno(c)}" stroke-width="${lw}"/>`;
}
function forma(d, c, lw = LW) {
  return `<path d="${d}" fill="${toon(c)}" stroke="${contorno(c)}" stroke-width="${lw}" stroke-linejoin="round"/>`;
}
function chapado(d, c, op = 1) { return `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${f(op * 100) / 100}"` : ''}/>`; }
function traco(d, c, w, op = 1) {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
}
const g = (tr, inner, extra = '') => `<g transform="${tr}"${extra}>${inner}</g>`;
const rot = (x, y, a) => `translate(${f(x)} ${f(y)}) rotate(${f(a)})`;
const txt = (x, y, s, size, c, peso = 900, extra = '') =>
  `<text x="${f(x)}" y="${f(y)}" font-family="'Arial Black', Impact, sans-serif" font-weight="${peso}" font-size="${size}" fill="${c}" text-anchor="middle" ${extra}>${s}</text>`;

// ---------- rosto (guia, seção 4) ----------
// Valores: sa = ângulo sobrancelha (+ = ponta de dentro sobe), sh = altura extra (C),
// oe = escala do olho, oh = altura do olho, boca = forma.
const EXPRESSOES = {
  neutro:      { sa: 0, sh: 0, oe: 1, oh: 1, boca: 'traco' },
  feliz:       { sa: 8, sh: 0.02, oe: 1, oh: 0.9, boca: 'sorriso' },
  espanto:     { sa: 0, sh: 0.06, oe: 1.35, oh: 1.35, boca: 'o' },
  medo:        { sa: 28, sh: 0.04, oe: 1.2, oh: 1.2, boca: 'tensa' },
  raiva:       { sa: -26, sh: -0.035, oe: 1, oh: 0.75, boca: 'triste' },
  determinado: { sa: -12, sh: -0.02, oe: 1, oh: 0.85, boca: 'traco_largo' },
  cansado:     { sa: 12, sh: -0.035, oe: 1, oh: 0.38, boca: 'triste_raso' },
  rindo:       { sa: 12, sh: 0.04, oe: 1, oh: 'arco', boca: 'D' },
  // exceção da ficha do técnico:
  meditando:   { sa: 4, sh: 0, oe: 1, oh: 'fechado', boca: 'sorriso_leve' },
};

// Piscar: a cada 3,0–3,9 s (semente fixa por personagem), 4 quadros.
function piscada(t, semente) {
  let base = hash(semente) * 3;
  for (let i = 0; i < 60 && base <= t; i++) {
    if (t - base < 4 / 30) { const q = Math.floor((t - base) * 30); return [1, 0.1, 0.1, 1][q]; }
    base += 3 + hash(semente * 7 + i) * 0.9;
  }
  return 1;
}
// Fala: alterna fechada/meia/aberta a cada ~3,5 quadros.
function bocaFala(t, semente) {
  const q = Math.floor(t * 30 / 3.5 + semente);
  return ['meia', 'aberta', 'meia', 'fechada', 'aberta', 'meia'][((q % 6) + 6) % 6];
}

// Desenha o rosto centrado no centro da cabeça; C = altura da cabeça em px.
function rosto(C, nome, o = {}) {
  const e = EXPRESSOES[nome];
  if (!e) throw new Error('Expressão fora da ficha: ' + nome);
  const k = o.olho || 1, pis = o.piscar ?? 1;
  const oy = 0.05 * C, dx = 0.17 * C, ow = 0.07 * C * k * e.oe, ohB = 0.11 * C * k * e.oe;
  let s = '';
  for (const lado of [-1, 1]) {
    const x = lado * dx;
    if (e.oh === 'arco') s += traco(`M${f(x - ow * 0.9)} ${f(oy + ohB * 0.15)} Q${f(x)} ${f(oy - ohB * 0.6)} ${f(x + ow * 0.9)} ${f(oy + ohB * 0.15)}`, COR.olho, 0.03 * C);
    else if (e.oh === 'fechado' || pis < 0.2) s += traco(`M${f(x - ow * 0.9)} ${f(oy)} Q${f(x)} ${f(oy + ohB * 0.35)} ${f(x + ow * 0.9)} ${f(oy)}`, COR.olho, 0.028 * C);
    else {
      const h = ohB * e.oh * pis;
      s += `<rect x="${f(x - ow / 2)}" y="${f(oy - h / 2)}" width="${f(ow)}" height="${f(h)}" rx="${f(Math.min(ow, h) / 2)}" fill="${COR.olho}"/>`;
      s += `<circle cx="${f(x + ow * 0.18)}" cy="${f(oy - h * 0.22)}" r="${f(ow * 0.2)}" fill="${COR.legenda}" opacity="0.9"/>`;
    }
    // sobrancelha
    const by = oy - 0.1 * C - 0.04 * C - e.sh * C;
    const a = lado * e.sa;
    s += g(rot(x, by, a), `<rect x="${f(-0.1 * C)}" y="${f(-0.0225 * C)}" width="${f(0.2 * C)}" height="${f(0.045 * C)}" rx="${f(0.0225 * C)}" fill="${o.corSobrancelha || COR.cabelo}"/>`);
  }
  if (o.semBoca) return s;
  const my = 0.26 * C, w = 0.026 * C;
  const forma = o.fala && o.fala !== 'fechada' ? o.fala : (o.fala === 'fechada' ? 'traco' : e.boca);
  const B = {
    traco: () => traco(`M${f(-0.065 * C)} ${f(my)} L${f(0.065 * C)} ${f(my)}`, COR.olho, w),
    traco_largo: () => traco(`M${f(-0.075 * C)} ${f(my)} L${f(0.075 * C)} ${f(my)}`, COR.olho, w),
    sorriso: () => traco(`M${f(-0.085 * C)} ${f(my - 0.02 * C)} Q0 ${f(my + 0.065 * C)} ${f(0.085 * C)} ${f(my - 0.02 * C)}`, COR.olho, w),
    sorriso_leve: () => traco(`M${f(-0.06 * C)} ${f(my)} Q0 ${f(my + 0.03 * C)} ${f(0.06 * C)} ${f(my)}`, COR.olho, w),
    o: () => `<ellipse cx="0" cy="${f(my + 0.01 * C)}" rx="${f(0.045 * C)}" ry="${f(0.06 * C)}" fill="${COR.olho}"/>`,
    tensa: () => `<ellipse cx="0" cy="${f(my)}" rx="${f(0.07 * C)}" ry="${f(0.025 * C)}" fill="${COR.olho}"/>`,
    triste: () => traco(`M${f(-0.07 * C)} ${f(my + 0.03 * C)} Q0 ${f(my - 0.035 * C)} ${f(0.07 * C)} ${f(my + 0.03 * C)}`, COR.olho, w),
    triste_raso: () => traco(`M${f(-0.065 * C)} ${f(my + 0.015 * C)} Q0 ${f(my - 0.015 * C)} ${f(0.065 * C)} ${f(my + 0.015 * C)}`, COR.olho, w),
    D: () => `<path d="M${f(-0.09 * C)} ${f(my - 0.015 * C)} L${f(0.09 * C)} ${f(my - 0.015 * C)} Q${f(0.09 * C)} ${f(my + 0.1 * C)} 0 ${f(my + 0.1 * C)} Q${f(-0.09 * C)} ${f(my + 0.1 * C)} ${f(-0.09 * C)} ${f(my - 0.015 * C)}Z" fill="${COR.olho}"/>` +
      `<rect x="${f(-0.075 * C)} " y="${f(my - 0.01 * C)}" width="${f(0.15 * C)}" height="${f(0.025 * C)}" fill="${COR.creme}"/>`,
    meia: () => `<ellipse cx="0" cy="${f(my)}" rx="${f(0.05 * C)}" ry="${f(0.02 * C)}" fill="${COR.olho}"/>`,
    aberta: () => `<ellipse cx="0" cy="${f(my + 0.01 * C)}" rx="${f(0.055 * C)}" ry="${f(0.04 * C)}" fill="${COR.olho}"/>`,
  };
  return s + B[forma]();
}

// ---------- esqueleto humanoide (guia, seção 3.4) ----------
// raiz(chão) > quadril > tronco > cabeca / ombro>cotovelo>mao ; coxa>joelho>pe
// Lado E = esquerdo do personagem = direita da tela. Ângulos das poses: positivo abre para fora.
// M em unidades de C. pele = funções que desenham cada peça (personagem decide o visual).
function humanoide(C, M, pose, pele) {
  const L = (k) => k * C;
  const pernaTot = M.coxa + M.canela + M.pe;
  const hipY = -L(pernaTot) + L(pose.y || 0);
  const perna = (lado) => {
    const s = lado === 'E' ? -1 : 1, ax = (lado === 'E' ? 1 : -1) * L(M.quadrilW * 0.28);
    return g(rot(ax, 0, s * (pose['x' + lado] || 0)),
      pele.coxa(lado) + g(rot(0, L(M.coxa), s * (pose['j' + lado] || 0)),
        pele.canela(lado) + g(`translate(0 ${f(L(M.canela))})`, pele.pe(lado))));
  };
  const braco = (lado) => {
    const s = lado === 'E' ? -1 : 1, ax = (lado === 'E' ? 1 : -1) * L(M.ombroW / 2 - M.bracoW / 2);
    return g(rot(ax, -L(M.troncoH - 0.1), s * (pose['o' + lado] || 0)),
      pele.braco(lado) + g(rot(0, L(M.braco), s * (pose['c' + lado] || 0)),
        pele.antebraco(lado) + g(`translate(0 ${f(L(M.antebraco))})`, pele.mao(lado))));
  };
  const cabeca = g(rot(0, -L(M.troncoH + 0.03), pose.cabeca || 0),
    g(`translate(0 ${f(-L(0.5))})`, pele.cabeca()));
  const tronco = g(rot(0, 0, pose.tronco || 0),
    (pele.atras ? pele.atras() : '') + pele.tronco() + cabeca + braco('E') + braco('D'));
  const quadril = g(`translate(0 ${f(hipY)})`, perna('E') + perna('D') + pele.quadril() + tronco);
  const sombra = pose.semSombra ? '' : `<ellipse cx="0" cy="0" rx="${f(L(0.75))}" ry="${f(L(0.12))}" fill="${COR.junta}" opacity="0.45"/>`;
  return sombra + g(`rotate(${f(pose.giro || 0)} 0 ${f(hipY + L(0.5))})`, quadril);
}

// Membro arredondado que pende do pivô (topo em y=0).
const membro = (comp, larg, c) => ret(-larg / 2, -larg / 2, larg, comp + larg / 2, larg / 2, c);

// Mistura duas poses (k de 0 a 1).
function misturarPoses(a, b, k) {
  const r = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[n] ?? 0, vb = b[n] ?? 0;
    r[n] = typeof va === 'number' ? lerp(va, vb, k) : (k < 0.5 ? va : vb);
  }
  return r;
}
// Ciclo de caminhada aplicado sobre uma pose base (fase em ciclos).
function andar(base, fase, amp = 1) {
  const s = Math.sin(fase * Math.PI * 2);
  return {
    ...base,
    xE: (base.xE || 0) + 0, xD: (base.xD || 0),
    jE: (base.jE || 0) - Math.max(0, s) * 24 * amp, jD: (base.jD || 0) - Math.max(0, -s) * 24 * amp,
    oE: (base.oE || 0) + s * 14 * amp, oD: (base.oD || 0) - s * 14 * amp,
    y: (base.y || 0) + Math.abs(Math.cos(fase * Math.PI * 2)) * 0.05 * amp,
    tronco: (base.tronco || 0) + s * 2 * amp,
  };
}
