// ===== PERSONAGEM: MENINO DO TIME (2D/SVG) — ficha v1 =====
// Um modelo, 3 variações fixas (v = 0, 1, 2) para formar o time de 12.
// Personagem genérico: não reproduz nenhum dos meninos reais.
const MENINO = {
  versao: 1,
  cores: { camisa: COR.brasa_funda, numero: COR.legenda, emblema: COR.creme, short: COR.pedra_escura, meia: COR.creme, tenis: COR.couro_escuro, cabelo: COR.cabelo },
  peles: [COR.pele_2, COR.pele_3, COR.pele_1], // variação 0, 1, 2
  medidas: { troncoH: 0.9, troncoW: 0.78, quadrilW: 0.7, coxa: 0.38, canela: 0.47, pe: 0.15, pernaW: 0.17, braco: 0.45, antebraco: 0.42, bracoW: 0.15, mao: 0.21, ombroW: 0.9 },
  expressoes: ['neutro', 'feliz', 'espanto', 'medo', 'cansado', 'rindo'],
  poses: {
    em_pe:      { oE: 12, oD: 12, cE: -4, cD: -4, xE: 4, xD: 4 },
    andando:    { oE: 10, oD: 10, xE: 4, xD: 4 },
    sentado:    { y: 0.86, xE: 78, xD: 78, jE: -152, jD: -152, oE: 24, oD: 24, cE: -40, cD: -40 },
    comemorando:{ oE: 155, oD: 155, cE: 15, cD: 15, xE: 8, xD: 8 },
    carregado:  { giro: -90, oE: 170, oD: 170, xE: 2, xD: 2, semSombra: true }, // levado pelo mergulhador
  },
};

// o: { v (0-2), numero, pose, expressao, t, fala, mascara (bool), espelhar }
function desenharMenino(x, y, C, o = {}) {
  const P = MENINO, K = P.cores, M = P.medidas, L = (k) => k * C;
  const v = (o.v || 0) % 3, corPele = P.peles[v];
  const nomeExpr = o.expressao || 'neutro';
  if (!P.expressoes.includes(nomeExpr)) throw new Error('Menino: expressão fora da ficha: ' + nomeExpr);
  const pose = typeof o.pose === 'object' ? o.pose : P.poses[o.pose || 'em_pe'];
  if (!pose) throw new Error('Menino: pose fora da ficha: ' + o.pose);
  const t = o.t || 0, sem = 20 + (o.numero || v) * 3.7;
  const respira = { ...pose, tronco: (pose.tronco || 0) + Math.sin(t * 2.6 + sem) * 1.4 };
  const cabelos = [
    // 0: tigela
    () => forma(`M${f(-L(0.54))} ${f(-L(0.02))} Q${f(-L(0.56))} ${f(-L(0.56))} 0 ${f(-L(0.56))} Q${f(L(0.56))} ${f(-L(0.56))} ${f(L(0.54))} ${f(-L(0.02))} L${f(L(0.44))} ${f(-L(0.16))} L${f(-L(0.44))} ${f(-L(0.16))}Z`, K.cabelo, L(0.03)),
    // 1: espetado
    () => forma(`M${f(-L(0.5))} ${f(-L(0.1))} L${f(-L(0.46))} ${f(-L(0.56))} L${f(-L(0.28))} ${f(-L(0.46))} L${f(-L(0.14))} ${f(-L(0.66))} L${f(0)} ${f(-L(0.5))} L${f(L(0.16))} ${f(-L(0.66))} L${f(L(0.28))} ${f(-L(0.46))} L${f(L(0.46))} ${f(-L(0.56))} L${f(L(0.5))} ${f(-L(0.1))} Q0 ${f(-L(0.32))} ${f(-L(0.5))} ${f(-L(0.1))}Z`, K.cabelo, L(0.03)),
    // 2: curto com franja de lado
    () => forma(`M${f(-L(0.52))} ${f(-L(0.04))} Q${f(-L(0.54))} ${f(-L(0.54))} ${f(L(0.04))} ${f(-L(0.54))} Q${f(L(0.54))} ${f(-L(0.5))} ${f(L(0.52))} ${f(-L(0.06))} Q${f(L(0.2))} ${f(-L(0.36))} ${f(-L(0.2))} ${f(-L(0.18))} Q${f(-L(0.36))} ${f(-L(0.24))} ${f(-L(0.52))} ${f(-L(0.04))}Z`, K.cabelo, L(0.03)),
  ];
  const pele = {
    coxa: () => membro(L(M.coxa), L(M.pernaW), corPele),
    canela: () => membro(L(M.canela), L(M.pernaW), corPele) + ret(-L(0.1), L(M.canela * 0.45), L(0.2), L(M.canela * 0.58), L(0.05), K.meia),
    pe: () => ret(-L(0.14), -L(0.04), L(0.28), L(0.18), L(0.08), K.tenis),
    quadril: () => ret(-L(M.quadrilW / 2), -L(0.05), L(M.quadrilW), L(0.36), L(0.07), K.short),
    tronco: () => {
      const w = L(M.troncoW), h = L(M.troncoH);
      return ret(-w / 2, -h, w, h + L(0.06), L(0.12), K.camisa) +
        // emblema do javali (traço marcante): cabeça redonda com 2 orelhas e presas
        g(`translate(${f(-L(0.17))} ${f(-h + L(0.3))})`,
          chapado(`M${f(-L(0.1))} ${f(-L(0.05))} L${f(-L(0.07))} ${f(-L(0.13))} L${f(-L(0.03))} ${f(-L(0.07))} L${f(L(0.03))} ${f(-L(0.07))} L${f(L(0.07))} ${f(-L(0.13))} L${f(L(0.1))} ${f(-L(0.05))} Q${f(L(0.1))} ${f(L(0.08))} 0 ${f(L(0.09))} Q${f(-L(0.1))} ${f(L(0.08))} ${f(-L(0.1))} ${f(-L(0.05))}Z`, K.emblema) +
          `<circle cx="${f(-L(0.03))}" cy="0" r="${f(L(0.013))}" fill="${COR.olho}"/><circle cx="${f(L(0.03))}" cy="0" r="${f(L(0.013))}" fill="${COR.olho}"/>` +
          `<ellipse cx="0" cy="${f(L(0.045))}" rx="${f(L(0.035))}" ry="${f(L(0.022))}" fill="${COR.brasa}"/>`) +
        txt(L(0.18), -h + L(0.58), String(o.numero ?? (v + 1)), f(L(0.34)), K.numero, 900, `stroke="${contorno(K.camisa)}" stroke-width="${f(L(0.025))}" paint-order="stroke"`);
    },
    braco: () => membro(L(M.braco), L(M.bracoW), corPele) + ret(-L(0.11), -L(0.1), L(0.22), L(0.26), L(0.07), K.camisa),
    antebraco: () => membro(L(M.antebraco), L(M.bracoW), corPele),
    mao: () => elip(0, L(0.03), L(M.mao / 2), L(M.mao / 2), corPele),
    cabeca: () => {
      const fala = o.fala ? bocaFala(t, sem) : null;
      let s = elip(0, 0, L(0.52), L(0.5), corPele) + cabelos[v]() +
        rosto(C, nomeExpr, { olho: 1.15, piscar: piscada(t, sem), fala, semBoca: !!o.mascara });
      if (o.mascara) { // máscara de mergulho usada só na travessia
        s += ret(-L(0.36), -L(0.06), L(0.72), L(0.26), L(0.1), COR.metal, L(0.03)).replace(/fill="[^"]+"/, `fill="${COR.luar}" fill-opacity="0.35"`) +
          elip(0, L(0.3), L(0.12), L(0.1), COR.metal_claro, L(0.025));
      }
      return s;
    },
  };
  const esp = o.espelhar ? -1 : 1;
  return g(`translate(${f(x)} ${f(y)}) scale(${esp} 1)`, humanoide(C, M, respira, pele));
}
