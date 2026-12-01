// ===== PERSONAGEM: MERGULHADOR (2D/SVG) — ficha v1 =====
// Um modelo para os mergulhadores da história. Variações fixas (só a cor da faixa e a maleta):
//   'britanico' (faixa laranja), 'saman' (faixa vinho), 'medico' (faixa creme + maleta).
// Personagem genérico: não reproduz o rosto de ninguém.
const MERGULHADOR = {
  versao: 1,
  cores: { roupa: COR.pedra, detalhe: COR.pedra_escura, cilindro: COR.metal_claro, capacete: COR.metal_claro, lampada: COR.brasa_nucleo, mascara: COR.metal, pele: COR.pele_1 },
  faixas: { britanico: COR.seta, saman: COR.tecido_vinho, medico: COR.creme },
  medidas: { troncoH: 1.2, troncoW: 0.95, quadrilW: 0.8, coxa: 0.6, canela: 0.6, pe: 0.35, pernaW: 0.21, braco: 0.62, antebraco: 0.58, bracoW: 0.18, mao: 0.24, ombroW: 1.1 },
  expressoes: ['neutro', 'determinado', 'cansado', 'espanto'],
  poses: {
    em_pe:      { oE: 14, oD: 14, cE: -4, cD: -4, xE: 4, xD: 4 },
    nadando:    { giro: -90, oE: 168, oD: 168, cE: 5, cD: 5, xE: 4, xD: 4, semSombra: true }, // usar com bater(pose, fase)
    carregando: { giro: -90, oE: 40, oD: 40, cE: 70, cD: 70, xE: 4, xD: 4, semSombra: true },
    apontando:  { oE: 95, cE: 0, oD: 14, xE: 4, xD: 4 },
  },
};
// Batida de pé-de-pato para nadar.
function bater(pose, fase) { const s = Math.sin(fase * Math.PI * 2); return { ...pose, xE: (pose.xE || 0) + s * 12, xD: (pose.xD || 0) - s * 12 }; }

// o: { tipo, pose, expressao, t, luz (0-1), facho (px), espelhar }
function desenharMergulhador(x, y, C, o = {}) {
  const P = MERGULHADOR, K = P.cores, M = P.medidas, L = (k) => k * C;
  const tipo = o.tipo || 'britanico', faixaCor = P.faixas[tipo];
  if (!faixaCor) throw new Error('Mergulhador: variação fora da ficha: ' + tipo);
  const nomeExpr = o.expressao || 'determinado';
  if (!P.expressoes.includes(nomeExpr)) throw new Error('Mergulhador: expressão fora da ficha: ' + nomeExpr);
  const pose = typeof o.pose === 'object' ? o.pose : P.poses[o.pose || 'em_pe'];
  if (!pose) throw new Error('Mergulhador: pose fora da ficha: ' + o.pose);
  const t = o.t || 0, sem = { britanico: 41, saman: 53, medico: 67 }[tipo] + (o.semente || 0);
  const luz = o.luz ?? 1;
  const faixa = (w, yy) => ret(-w / 2 - L(0.01), yy, w + L(0.02), L(0.07), L(0.03), faixaCor, L(0.025));
  const pele = {
    atras: () => ret(-L(0.62), -L(1.32), L(0.3), L(1.0), L(0.14), K.cilindro) + ret(L(0.32), -L(1.32), L(0.3), L(1.0), L(0.14), K.cilindro) +
      ret(-L(0.63), -L(0.86), L(0.32), L(0.07), L(0.03), faixaCor, L(0.025)) +
      ret(L(0.31), -L(0.86), L(0.32), L(0.07), L(0.03), faixaCor, L(0.025)),
    coxa: () => membro(L(M.coxa), L(M.pernaW), K.roupa),
    canela: () => membro(L(M.canela), L(M.pernaW), K.roupa) + faixa(L(M.pernaW), L(M.canela * 0.4)),
    pe: () => forma(`M${f(-L(0.13))} ${f(-L(0.04))} L${f(L(0.13))} ${f(-L(0.04))} L${f(L(0.22))} ${f(L(0.34))} Q0 ${f(L(0.4))} ${f(-L(0.22))} ${f(L(0.34))}Z`, K.detalhe),
    quadril: () => ret(-L(M.quadrilW / 2), -L(0.06), L(M.quadrilW), L(0.3), L(0.08), K.detalhe),
    tronco: () => {
      const w = L(M.troncoW), h = L(M.troncoH);
      return ret(-w / 2, -h, w, h + L(0.06), L(0.16), K.roupa) +
        ret(-L(0.4), -h + L(0.35), L(0.8), L(0.16), L(0.06), K.detalhe, L(0.03)) + // colete
        traco(`M${f(L(0.3))} ${f(-h + L(0.1))} Q${f(L(0.5))} ${f(-h + L(0.6))} ${f(L(0.18))} ${f(-h + L(0.55))}`, COR.olho, L(0.045)) + // mangueira
        faixa(w * 0.98, -h + L(0.75));
    },
    braco: () => membro(L(M.braco), L(M.bracoW), K.roupa) + faixa(L(M.bracoW), L(M.braco * 0.5)),
    antebraco: (lado) => membro(L(M.antebraco), L(M.bracoW), K.roupa),
    mao: (lado) => elip(0, L(0.04), L(M.mao / 2), L(M.mao / 2), K.detalhe) +
      (tipo === 'medico' && lado === 'E' && !o.semMaleta ? g(`translate(0 ${f(L(0.12))})`, ret(-L(0.24), 0, L(0.48), L(0.34), L(0.05), COR.brasa_funda) +
        `<rect x="${f(-L(0.03))}" y="${f(L(0.07))}" width="${f(L(0.06))}" height="${f(L(0.2))}" fill="${COR.creme}"/><rect x="${f(-L(0.1))}" y="${f(L(0.14))}" width="${f(L(0.2))}" height="${f(L(0.06))}" fill="${COR.creme}"/>`) : ''),
    cabeca: () => {
      let s = elip(0, 0, L(0.52), L(0.5), K.pele) +
        // capacete
        forma(`M${f(-L(0.56))} ${f(-L(0.02))} Q${f(-L(0.58))} ${f(-L(0.6))} 0 ${f(-L(0.6))} Q${f(L(0.58))} ${f(-L(0.6))} ${f(L(0.56))} ${f(-L(0.02))} L${f(L(0.44))} ${f(-L(0.14))} L${f(-L(0.44))} ${f(-L(0.14))}Z`, K.capacete, L(0.035)) +
        ret(-L(0.5), -L(0.2), L(1.0), L(0.08), L(0.04), faixaCor, L(0.025)) +
        rosto(C, nomeExpr, { piscar: piscada(t, sem), semBoca: true });
      // máscara (vidro) + regulador cobrindo a boca
      s += `<rect x="${f(-L(0.38))}" y="${f(-L(0.1))}" width="${f(L(0.76))}" height="${f(L(0.3))}" rx="${f(L(0.11))}" fill="${COR.luar}" fill-opacity="0.28" stroke="${contorno(K.mascara)}" stroke-width="${f(L(0.035))}"/>`;
      s += elip(0, L(0.31), L(0.13), L(0.1), K.mascara, L(0.03));
      // lâmpada do capacete (traço marcante) + facho
      const lx = 0, ly = -L(0.5);
      if (o.facho && luz > 0) s = `<path d="M${f(lx - L(0.12))} ${f(ly)} L${f(lx - L(0.9))} ${f(ly - o.facho)} L${f(lx + L(0.9))} ${f(ly - o.facho)} L${f(lx + L(0.12))} ${f(ly)}Z" fill="${feixe('lamp', K.lampada)}" opacity="${f(luz * 100) / 100}"/>` + s;
      s += elip(lx, ly, L(0.11), L(0.09), COR.metal, L(0.025));
      s += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="${f(L(0.07))}" ry="${f(L(0.055))}" fill="${luz > 0.05 ? K.lampada : COR.pedra}"/>`;
      if (luz > 0.05) s += `<circle cx="${f(lx)}" cy="${f(ly)}" r="${f(L(0.45))}" fill="${brilho('lamp', K.lampada)}" opacity="${f(luz * 100) / 100}"/>`;
      return s;
    },
  };
  const esp = o.espelhar ? -1 : 1;
  return g(`translate(${f(x)} ${f(y)}) scale(${esp} 1)`, humanoide(C, M, pose, pele));
}
