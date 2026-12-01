// ===== FOLHA DE FICHA 2D (1080x1920) — usada por motor/gerar_ficha2d.js =====
const FICHAS2D = {
  tecnico: { titulo: 'TÉCNICO EK', sub: '25 anos · herói 4 C · genérico', P: () => TECNICO,
    des: (x, y, C, o) => desenharTecnico(x, y, C, o), variantes: [{}],
    marca: 'Apito dourado no cordão creme, sempre no peito', excecao: 'Expressão extra "meditando" (olhos fechados, sorriso leve)' },
  menino: { titulo: 'MENINO DO TIME', sub: '11–16 anos · criança 3 C · genérico', P: () => MENINO,
    des: (x, y, C, o) => desenharMenino(x, y, C, o), variantes: [{ v: 0, numero: 4 }, { v: 1, numero: 7 }, { v: 2, numero: 11 }],
    marca: 'Camisa vermelha com javali creme e número branco', excecao: 'Olhos 15% maiores (criança). Máscara só na travessia' },
  mergulhador: { titulo: 'MERGULHADOR', sub: 'adulto · herói 4 C · genérico', P: () => MERGULHADOR,
    des: (x, y, C, o) => desenharMergulhador(x, y, C, o), variantes: [{ tipo: 'britanico' }, { tipo: 'saman' }, { tipo: 'medico' }],
    marca: 'Lâmpada acesa no capacete', excecao: 'Máscara cobre a boca: não mexe a boca na fala' },
};

function desenharFicha(nome) {
  const F = FICHAS2D[nome], P = F.P();
  let s = `<rect width="1080" height="1920" fill="${COR.petroleo}"/>`;
  for (let x = 0; x <= 1080; x += 60) s += `<rect x="${x}" y="0" width="2" height="1920" fill="${COR.grade_fina}"/>`;
  for (let y = 0; y <= 1920; y += 60) s += `<rect x="0" y="${y}" width="1080" height="2" fill="${COR.grade_fina}"/>`;
  s += txt(540, 92, F.titulo + ` · ficha v${P.versao}`, 64, COR.legenda);
  s += txt(540, 140, F.sub, 34, COR.moldura, 700);
  // vistas / variações
  const n = F.variantes.length, C = n > 1 ? 100 : 110;
  F.variantes.forEach((va, i) => {
    const x = 1080 * (i + 0.5) / n;
    s += F.des(x, 690, C, { ...va, expressao: P.expressoes[0] === 'neutro' ? 'neutro' : P.expressoes[0], pose: 'em_pe' });
    s += txt(x, 735, va.tipo || (va.v !== undefined ? 'variação ' + va.v : 'frente'), 30, COR.legenda, 700);
  });
  // expressões (close)
  s += txt(540, 800, 'EXPRESSÕES', 40, COR.destaque);
  P.expressoes.forEach((e, i) => {
    const col = i % 3, lin = Math.floor(i / 3), x = 200 + col * 340, y = 900 + lin * 250;
    const o = { ...F.variantes[0], expressao: e, pose: 'em_pe' };
    s += `<g clip-path="url(#cl${i})">` + F.des(x, y + 25 + (P.medidas.coxa + P.medidas.canela + P.medidas.pe + P.medidas.troncoH + 0.53) * 150, 150, o) + '</g>';
    DEFS.set('cl' + i, `<clipPath id="cl${i}"><rect x="${x - 150}" y="${y - 90}" width="300" height="200" rx="20"/></clipPath>`);
    s += `<rect x="${x - 150}" y="${y - 90}" width="300" height="200" rx="20" fill="none" stroke="${COR.moldura}" stroke-width="4"/>`;
    s += txt(x, y + 140, e, 30, COR.legenda, 700);
  });
  // poses
  const poses = Object.keys(P.poses), yP = 900 + Math.ceil(P.expressoes.length / 3) * 250 - 20;
  s += txt(540, yP, 'POSES', 40, COR.destaque);
  poses.forEach((p, i) => {
    const x = 1080 * (i + 0.5) / poses.length;
    const pose = P.poses[p];
    const yy = yP + (pose.giro ? 110 : 195);
    s += F.des(pose.giro ? x + 30 : x, yy, 42, { ...F.variantes[0], pose: p, expressao: P.expressoes[0] });
    s += txt(x, yP + 232, p, 26, COR.legenda, 700);
  });
  // cores
  const cores = Object.entries(P.cores).concat(P.peles ? P.peles.map((c, i) => ['pele v' + i, c]) : []).concat(P.faixas ? Object.entries(P.faixas).map(([k, c]) => ['faixa ' + k, c]) : []);
  const yC = 1722;
  cores.forEach(([k, c], i) => {
    const per = Math.ceil(cores.length / 2), col = i % per, lin = Math.floor(i / per), w = 1000 / per;
    const x = 40 + col * w, y = yC + lin * 80;
    s += `<rect x="${x}" y="${y}" width="44" height="44" rx="8" fill="${c}" stroke="${COR.legenda}" stroke-width="3"/>`;
    s += `<text x="${x + 52}" y="${y + 20}" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="${COR.legenda}">${k}</text>`;
    s += `<text x="${x + 52}" y="${y + 42}" font-family="Arial, sans-serif" font-size="17" fill="${COR.creme}">${c}</text>`;
  });
  s += txt(540, 1652, 'Marca: ' + F.marca, 26, COR.creme, 700);
  s += txt(540, 1688, 'Exceção: ' + F.excecao, 24, COR.creme, 700);
  return s;
}
