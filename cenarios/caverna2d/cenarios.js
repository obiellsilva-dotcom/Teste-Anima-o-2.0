// ===== CENÁRIOS 2D DA SÉRIE "CAVERNA" (3 camadas cada: fundo, meio, frente) =====
// Câmera: {x, y, z}. Cada camada anda com um fator diferente (paralaxe).

function camada(cam, fator, inner) {
  const z = 1 + (cam.z - 1) * fator;
  return `<g transform="translate(540 960) scale(${f(z * 1000) / 1000}) translate(${f(-540 - cam.x * fator)} ${f(-960 - cam.y * fator)})">${inner}</g>`;
}
// Câmera interpolada e suavizada entre dois enquadramentos.
function camEntre(a, b, k) { k = suave(k); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }; }
// Tremor leve e determinístico (câmera "na mão").
function respiroCam(c, t, amp = 6) { return { x: c.x + Math.sin(t * 0.9) * amp, y: c.y + Math.cos(t * 0.7) * amp * 0.6, z: c.z }; }

function chuva(t, forca) {
  if (forca <= 0.01) return '';
  let s = '';
  const n = Math.round(110 * forca);
  for (let i = 0; i < n; i++) {
    const y = ((hash(i) * 2300 + t * 1500) % 2300) - 150;
    const x = hash(i + 500) * 1300 - 120 + y * 0.12;
    s += `<path d="M${f(x)} ${f(y)} l${-7} ${-62}" stroke="${COR.luar}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`;
  }
  return s;
}
function vinheta(forca) {
  if (!DEFS.has('vin')) DEFS.set('vin', `<radialGradient id="vin" cx="0.5" cy="0.55" r="0.75"><stop offset="0.35" stop-color="${COR.vazio}" stop-opacity="0"/><stop offset="1" stop-color="${COR.vazio}" stop-opacity="1"/></radialGradient>`);
  return `<rect x="0" y="0" width="1080" height="1920" fill="url(#vin)" opacity="${f(forca * 100) / 100}"/>`;
}
function escurecer(k) { return k > 0 ? `<rect width="1080" height="1920" fill="${COR.vazio}" opacity="${f(k * 100) / 100}"/>` : ''; }
function folhagem(x, y, s, c, ang = 0) {
  return g(`translate(${f(x)} ${f(y)}) rotate(${ang}) scale(${s})`,
    forma('M0 0 Q-60 -120 0 -260 Q60 -120 0 0Z', c, 6) + forma('M0 0 Q-150 -60 -230 -170 Q-90 -130 0 0Z', c, 6) + forma('M0 0 Q150 -60 230 -170 Q90 -130 0 0Z', c, 6));
}
function bicicleta(x, y, s = 1) {
  const c = COR.metal_claro, k = contorno(c);
  return g(`translate(${f(x)} ${f(y)}) scale(${s})`,
    `<circle cx="-70" cy="-50" r="48" fill="none" stroke="${k}" stroke-width="16"/><circle cx="-70" cy="-50" r="48" fill="none" stroke="${COR.pedra_escura}" stroke-width="8"/>` +
    `<circle cx="70" cy="-50" r="48" fill="none" stroke="${k}" stroke-width="16"/><circle cx="70" cy="-50" r="48" fill="none" stroke="${COR.pedra_escura}" stroke-width="8"/>` +
    traco('M-70 -50 L-20 -120 L50 -120 L70 -50 M-20 -120 L0 -50 L50 -120 M-30 -140 L-5 -140 M50 -120 L45 -150 L65 -155', COR.brasa_funda, 11));
}
// Capacete com a lâmpada acesa (homenagem). Mesmo capacete/faixa da ficha do mergulhador (variação saman).
function capaceteHomenagem(x, y, t, luz = 1) {
  const pulso = 0.85 + Math.sin(t * 2.4) * 0.15;
  return `<circle cx="${f(x - 20)}" cy="${f(y - 70)}" r="${f(190 * pulso)}" fill="${brilho('lamp', COR.lampada)}" opacity="${f(luz * 100) / 100}"/>` +
    forma(`M${x - 85} ${y} Q${x - 88} ${y - 110} ${x} ${y - 112} Q${x + 88} ${y - 110} ${x + 85} ${y}Z`, COR.metal_claro, 6) +
    ret(x - 82, y - 34, 164, 16, 7, COR.tecido_vinho, 4) +
    elip(x - 20, y - 70, 20, 16, COR.metal, 4) + `<ellipse cx="${x - 20}" cy="${y - 70}" rx="13" ry="10" fill="${COR.lampada}" opacity="${f(luz * 100) / 100}"/>`;
}

// ---------- 1. ENTRADA DA CAVERNA NA SELVA ----------
// p: { chuva 0-1, ceu: 'noite'|'dia', capacete 0-1, extraMeio (svg no plano dos personagens) }
function cenarioEntrada(t, cam, p = {}) {
  const ceu = p.ceu === 'dia' ? [COR.ceu_alto, COR.ambiente_frio] : [COR.ceu_noite, COR.ceu_alto];
  let fundo = `<rect x="-1500" y="-1500" width="4100" height="4900" fill="${ceu[0]}"/><rect x="-1500" y="700" width="4100" height="900" fill="${ceu[1]}"/>`;
  for (let i = 0; i < 5; i++) { const x = -600 + i * 520 + Math.sin(t * 0.2 + i) * 20; fundo += `<ellipse cx="${x}" cy="${300 + (i % 2) * 90}" rx="260" ry="70" fill="${COR.pedra_clara}" opacity="0.5"/>`; }
  fundo += chapado('M-1500 1300 L-700 820 L-200 1080 L300 760 L900 1040 L1400 780 L2600 1300 L2600 2400 L-1500 2400Z', COR.pedra_escura);
  let meio = forma('M-900 1560 L-500 820 Q-100 560 300 620 Q700 520 1000 720 Q1500 900 2000 1560Z', COR.pedra, 9) +
    chapado('M200 700 Q420 640 520 760 M700 680 Q860 700 940 820', COR.pedra_clara, 0) +
    traco('M100 900 L180 1000 M820 860 L900 960 M-200 1200 L-120 1290 M1300 1150 L1360 1240', COR.pedra_clara, 10, 0.8) +
    // boca da caverna
    `<path d="M300 1560 Q300 980 540 960 Q780 980 790 1560Z" fill="${COR.vazio}" stroke="${contorno(COR.pedra)}" stroke-width="12"/>`;
  for (let i = 0; i < 9; i++) meio += folhagem(-700 + i * 330, 900 + (i % 3) * 120 - (i > 3 && i < 6 ? 260 : 0), 0.9, i % 2 ? COR.folha_escura : COR.folha, -20 + i * 9);
  meio += `<rect x="-1500" y="1540" width="4100" height="900" fill="${toon(COR.terra)}"/>` + traco('M-1500 1545 L2600 1545', contorno(COR.terra), 10);
  for (let i = 0; i < 6; i++) meio += `<ellipse cx="${-400 + i * 420}" cy="${1640 + (i % 2) * 80}" rx="120" ry="16" fill="${COR.ambiente_frio}" opacity="0.7"/>`;
  if (p.capacete > 0) meio += `<g opacity="${f(p.capacete * 100) / 100}">${capaceteHomenagem(560, 1548, t, 1)}</g>`;
  if (p.extraMeio) meio += p.extraMeio;
  let frente = '';
  frente += folhagem(-80, 2020, 1.9, COR.folha, 30) + folhagem(1180, 2050, 2.1, COR.folha_clara, -32) + folhagem(-150, 1700, 1.2, COR.folha_escura, 60) + folhagem(1250, 1650, 1.3, COR.folha, -64);
  return camada(cam, 0.25, fundo) + camada(cam, 0.7, meio) + camada(cam, 1.15, frente) + chuva(t, p.chuva ?? 0);
}

// ---------- 2. CÂMARA SECA E SALIÊNCIA DE LAMA ----------
// p: { luz 0-1 (lanterna), escuro 0-1, extraMeio, extraFrente }
function cenarioCamara(t, cam, p = {}) {
  let fundo = `<rect x="-1500" y="-1500" width="4100" height="4900" fill="${COR.vazio}"/>`;
  for (let i = 0; i < 7; i++) fundo += `<ellipse cx="${-300 + i * 300}" cy="${700 + (i % 3) * 200}" rx="200" ry="300" fill="${COR.pedra_escura}"/>`;
  let meio = forma('M-900 -200 L2000 -200 L2000 640 Q1700 760 1500 600 Q1300 820 1050 640 Q800 780 540 620 Q300 800 80 640 Q-200 780 -900 620Z', COR.pedra, 9);
  for (let i = 0; i < 12; i++) { const x = -500 + i * 230, h = 120 + hash(i + 40) * 180, y = 640 + (i % 2) * 40; meio += forma(`M${x - 40} ${y - 30} L${x} ${y + h} L${x + 40} ${y - 30}Z`, COR.pedra_clara, 6); }
  meio += forma('M-900 1900 L-900 1520 Q-500 1470 -200 1560 L-200 1900Z', COR.pedra, 8);
  // água parada à esquerda (de onde chega o mergulhador)
  meio += `<rect x="-1500" y="1500" width="1450" height="900" fill="${toon(COR.ambiente_frio)}"/>`;
  for (let i = 0; i < 4; i++) meio += traco(`M${-900 + i * 200 + Math.sin(t * 2 + i) * 20} ${1530 + i * 40} l120 0`, COR.luar, 6, 0.6);
  if (p.extraMeio) meio += p.extraMeio;
  let frente = forma('M-60 1920 L-60 1560 Q200 1500 540 1530 Q900 1490 1300 1560 L1300 1920Z', COR.terra, 9) +
    traco('M100 1640 q60 -14 120 0 M600 1700 q70 -16 140 0 M900 1620 q40 -10 80 0', contorno(COR.terra), 7, 0.8);
  const lx = 930, ly = 1525, luz = p.luz ?? 1;
  frente += ret(lx - 32, ly - 80, 64, 80, 12, COR.metal_claro, 5) + `<rect x="${lx - 22}" y="${ly - 70}" width="44" height="40" rx="8" fill="${luz > 0.05 ? COR.lampada : COR.pedra}"/>`;
  if (luz > 0.05) frente = `<circle cx="${lx}" cy="${ly - 50}" r="${f(520 + Math.sin(t * 7) * 8)}" fill="${brilho('lant', COR.lampada)}" opacity="${f(luz * 0.75 * 100) / 100}"/>` + frente;
  if (p.extraFrente) frente += p.extraFrente;
  return camada(cam, 0.3, fundo) + camada(cam, 0.75, meio) + camada(cam, 1, frente) + vinheta(p.escuro ?? 0.55);
}

// ---------- 3. TÚNEL ALAGADO ----------
// p: { extraMeio, escuro, luzAgua }
function cenarioTunel(t, cam, p = {}) {
  let fundo = `<rect x="-2000" y="-1500" width="9000" height="4900" fill="${COR.ceu_noite}"/>`;
  for (let i = 0; i < 9; i++) fundo += `<path d="M${-800 + i * 600} -200 L${-640 + i * 600} -200 L${-300 + i * 600} 2200 L${-520 + i * 600} 2200Z" fill="${COR.luar}" opacity="${f((p.luzAgua ?? 1) * 0.06 * 100) / 100}"/>`;
  let meio = '';
  for (let i = 0; i < 12; i++) {
    const x = -1400 + i * 650, a = hash(i + 7) * 160, b = hash(i + 19) * 160;
    meio += forma(`M${x - 20} -400 L${x + 670} -400 L${x + 670} ${560 + b} Q${x + 480} ${720 + a} ${x + 330} ${600 + b} Q${x + 160} ${760 + a} ${x - 20} ${560 + a}Z`, COR.pedra_clara, 8);
    meio += forma(`M${x - 20} 2400 L${x + 670} 2400 L${x + 670} ${1460 - b} Q${x + 450} ${1300 - a} ${x + 300} ${1420 - b} Q${x + 140} ${1280 - a} ${x - 20} ${1440 - a}Z`, COR.pedra, 8);
  }
  meio += `<rect x="-2000" y="-400" width="9000" height="2800" fill="${COR.ambiente_frio}" opacity="0.28"/>`;
  if (p.extraMeio) meio += p.extraMeio;
  let frente = '';
  for (let i = 0; i < 40; i++) {
    const x = -1200 + hash(i + 70) * 6400, y = 2100 - ((hash(i + 90) * 2400 + t * (110 + hash(i) * 120)) % 2400);
    const r = 6 + hash(i + 3) * 16;
    frente += `<circle cx="${f(x + Math.sin(t * 2 + i) * 14)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${COR.luar}" stroke-width="4" opacity="0.6"/>`;
  }
  for (let i = 0; i < 8; i++) { const x = -1300 + i * 900; frente += forma(`M${x} 2300 Q${x + 60} 1800 ${x + 260} 1760 Q${x + 420} 1820 ${x + 470} 2300Z`, COR.pedra_escura, 8); }
  return camada(cam, 0.25, fundo) + camada(cam, 0.75, meio) + camada(cam, 1.25, frente) + vinheta(p.escuro ?? 0.6);
}

// ---------- 4. PERFIL / MAPA DA CAVERNA (modo explicativo) ----------
// Trajeto da entrada (esq.) até a saliência (dir.). k em 0..1 ao longo dele.
const TRAJETO = [[120, 1330], [380, 1300], [560, 1380], [780, 1330], [980, 1420], [1200, 1360], [1420, 1440], [1640, 1380], [1860, 1420], [2080, 1360]];
function pontoTrajeto(k) {
  const seg = []; let tot = 0;
  for (let i = 1; i < TRAJETO.length; i++) { const d = Math.hypot(TRAJETO[i][0] - TRAJETO[i - 1][0], TRAJETO[i][1] - TRAJETO[i - 1][1]); seg.push(d); tot += d; }
  let alvo = clamp(k) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (alvo <= seg[i] || i === seg.length - 1) { const q = clamp(alvo / seg[i]); return [lerp(TRAJETO[i][0], TRAJETO[i + 1][0], q), lerp(TRAJETO[i][1], TRAJETO[i + 1][1], q)]; }
    alvo -= seg[i];
  }
}
// p: { agua 0-1 (enche da entrada para dentro), rota 0-1 (linha da saliência até a entrada), grupo k, chuva }
function cenarioMapa(t, cam, p = {}) {
  let fundo = `<rect x="-1500" y="-1500" width="5000" height="4900" fill="${COR.petroleo}"/>`;
  for (let x = -1500; x <= 3500; x += 80) fundo += `<rect x="${x}" y="-1500" width="3" height="4900" fill="${COR.grade_fina}"/>`;
  for (let y = -1500; y <= 3400; y += 80) fundo += `<rect x="-1500" y="${y}" width="5000" height="3" fill="${COR.grade_fina}"/>`;
  const pts = TRAJETO.map((q) => q.join(' ')).join(' L');
  let meio = forma('M-600 1700 L-100 1180 L150 1260 L600 720 Q900 560 1200 760 L1700 820 Q2000 700 2300 1100 L2800 1700Z', COR.pedra_clara, 10) +
    `<rect x="-1500" y="1690" width="5000" height="2500" fill="${COR.petroleo_borda}"/>` +
    `<path d="M${pts}" fill="none" stroke="${COR.vazio}" stroke-width="78" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M${pts}" fill="none" stroke="${COR.pedra_escura}" stroke-width="58" stroke-linejoin="round" stroke-linecap="round"/>`;
  if ((p.agua ?? 0) > 0) meio += `<path d="M${pts}" pathLength="1" stroke-dasharray="${f(p.agua * 1000) / 1000} 2" fill="none" stroke="${COR.bokeh}" stroke-width="54" stroke-linejoin="round" stroke-linecap="round"/>`;
  meio += `<circle cx="2080" cy="1360" r="70" fill="${COR.terra}" stroke="${contorno(COR.terra)}" stroke-width="8"/>`;
  meio += txt(120, 1230, 'ENTRADA', 52, COR.legenda, 900, `stroke="${COR.petroleo_borda}" stroke-width="12" paint-order="stroke"`);
  meio += txt(2080, 1520, 'SALIÊNCIA', 52, COR.legenda, 900, `stroke="${COR.petroleo_borda}" stroke-width="12" paint-order="stroke"`);
  let frente = '';
  if ((p.rota ?? 0) > 0) {
    const inv = TRAJETO.slice().reverse().map((q) => q.join(' ')).join(' L');
    frente += `<path d="M${inv}" pathLength="1" stroke-dasharray="${f(p.rota * 1000) / 1000} 2" fill="none" stroke="${COR.seta}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [x, y] = pontoTrajeto(1 - p.rota);
    frente += `<circle cx="${f(x)}" cy="${f(y)}" r="26" fill="${COR.seta}" stroke="${contorno(COR.seta)}" stroke-width="7"/>`;
  }
  if (p.grupo !== undefined) {
    const [gx, gy] = pontoTrajeto(p.grupo);
    for (let i = 0; i < 13; i++) {
      const a = i / 13 * Math.PI * 2, r = i === 12 ? 0 : 30;
      frente += `<circle cx="${f(gx + Math.cos(a) * r)}" cy="${f(gy + Math.sin(a) * r * 0.5)}" r="11" fill="${i === 12 ? COR.tecido_azul : COR.brasa_funda}" stroke="${COR.creme}" stroke-width="4"/>`;
    }
  }
  return camada(cam, 0.3, fundo) + camada(cam, 0.8, meio) + camada(cam, 0.8, frente) + chuva(t, p.chuva ?? 0);
}

// ---------- 5. SAÍDA: MULTIDÃO E MACAS ----------
// p: { extraFrente }
function cenarioSaida(t, cam, p = {}) {
  let fundo = `<rect x="-1500" y="-1500" width="4100" height="4900" fill="${COR.ceu_horizonte}"/>` +
    `<rect x="-1500" y="-1500" width="4100" height="1900" fill="${COR.sol}" opacity="0.5"/>` +
    chapado('M-1500 1250 L-600 700 L100 1000 L600 640 L1200 980 L1800 720 L2600 1250 L2600 2400 L-1500 2400Z', COR.pedra);
  let meio = '';
  const tendas = [[-300, COR.creme], [300, COR.tecido_azul], [900, COR.creme], [1450, COR.tecido_azul]];
  for (const [x, c] of tendas) meio += forma(`M${x - 230} 1380 L${x} 1130 L${x + 230} 1380Z`, c, 8) + forma(`M${x - 40} 1380 L${x} 1250 L${x + 40} 1380Z`, COR.pedra_escura, 5);
  for (let i = 0; i < 4; i++) { const x = -100 + i * 450; meio += traco(`M${x} 1380 L${x} 1060`, COR.metal, 10) + `<circle cx="${x}" cy="1050" r="140" fill="${brilho('refl', COR.lampada)}"/>` + `<circle cx="${x}" cy="1050" r="22" fill="${COR.lampada}"/>`; }
  for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 26; i++) {
    const x = -700 + i * 110 + fila * 55, y = 1450 + fila * 70 + Math.sin(t * 3 + i * 1.7) * 6;
    const c = fila ? COR.pedra_escura : COR.pedra;
    meio += elip(x, y - 70, 38, 40, c, 5) + forma(`M${x - 60} ${y + 120} Q${x - 60} ${y - 30} ${x} ${y - 30} Q${x + 60} ${y - 30} ${x + 60} ${y + 120}Z`, c, 5);
  }
  let frente = `<rect x="-1500" y="1600" width="4100" height="900" fill="${toon(COR.terra)}"/>` + traco('M-1500 1604 L2600 1604', contorno(COR.terra), 10);
  if (p.extraFrente) frente += p.extraFrente;
  return camada(cam, 0.25, fundo) + camada(cam, 0.65, meio) + camada(cam, 1, frente);
}
