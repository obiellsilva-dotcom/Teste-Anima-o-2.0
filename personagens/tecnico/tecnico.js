// ===== PERSONAGEM: TÉCNICO EK (2D/SVG) — ficha v1 =====
// Única fonte do personagem. Ficha: personagens/tecnico/ficha.md e ficha.png.
// Personagem genérico (não reproduz o rosto da pessoa real).
const TECNICO = {
  versao: 1,
  cores: { pele: COR.pele_2, cabelo: COR.cabelo, camisa: COR.tecido_azul, short: COR.pedra_escura, tenis: COR.couro_escuro, apito: COR.ouro },
  medidas: { troncoH: 1.2, troncoW: 0.9, quadrilW: 0.8, coxa: 0.6, canela: 0.7, pe: 0.25, pernaW: 0.2, braco: 0.62, antebraco: 0.58, bracoW: 0.17, mao: 0.24, ombroW: 1.05 },
  expressoes: ['neutro', 'feliz', 'medo', 'cansado', 'determinado', 'meditando'],
  poses: {
    em_pe:     { oE: 12, oD: 12, cE: -4, cD: -4, xE: 4, xD: 4 },
    andando:   { oE: 10, oD: 10, xE: 4, xD: 4 }, // usar com andar(pose, fase)
    sentado:   { y: 1.3, xE: 78, xD: 78, jE: -152, jD: -152, oE: 26, oD: 26, cE: -40, cD: -40 }, // pernas cruzadas
    acenando:  { oE: 150, cE: 25, oD: 12, cD: -4, xE: 4, xD: 4 },
    apontando: { oE: 95, cE: 0, oD: 12, xE: 4, xD: 4, cabeca: -6 },
  },
};

// x, y = pés no chão; C = altura da cabeça em px.
// o: { pose, expressao, t, fala (bool), escala, espelhar }
function desenharTecnico(x, y, C, o = {}) {
  const P = TECNICO, K = P.cores, M = P.medidas, L = (k) => k * C;
  const nomeExpr = o.expressao || 'neutro';
  if (!P.expressoes.includes(nomeExpr)) throw new Error('Técnico: expressão fora da ficha: ' + nomeExpr);
  const pose = typeof o.pose === 'object' ? o.pose : P.poses[o.pose || 'em_pe'];
  if (!pose) throw new Error('Técnico: pose fora da ficha: ' + o.pose);
  const t = o.t || 0;
  const respira = { ...pose, tronco: (pose.tronco || 0) + Math.sin(t * 2.1) * 1.2 };
  const pele = {
    coxa: () => membro(L(M.coxa), L(M.pernaW), K.pele),
    canela: () => membro(L(M.canela), L(M.pernaW), K.pele),
    pe: () => ret(-L(0.16), -L(0.05), L(0.32), L(0.25), L(0.1), K.tenis),
    quadril: () => ret(-L(M.quadrilW / 2), -L(0.06), L(M.quadrilW), L(0.5), L(0.08), K.short),
    tronco: () => {
      const w = L(M.troncoW), h = L(M.troncoH);
      return forma(`M${f(-w / 2)} ${f(-h + L(0.08))} Q${f(-w / 2)} ${f(-h)} ${f(-w / 2 + L(0.1))} ${f(-h)} L${f(w / 2 - L(0.1))} ${f(-h)} Q${f(w / 2)} ${f(-h)} ${f(w / 2)} ${f(-h + L(0.08))} L${f(w * 0.44)} ${f(L(0.04))} L${f(-w * 0.44)} ${f(L(0.04))}Z`, K.camisa) +
        // gola em V
        traco(`M${f(-L(0.14))} ${f(-h + L(0.02))} L0 ${f(-h + L(0.2))} L${f(L(0.14))} ${f(-h + L(0.02))}`, contorno(K.camisa), L(0.035)) +
        // apito no cordão (traço marcante)
        traco(`M${f(-L(0.12))} ${f(-h + L(0.04))} Q${f(-L(0.05))} ${f(-h + L(0.5))} 0 ${f(-h + L(0.55))} Q${f(L(0.05))} ${f(-h + L(0.5))} ${f(L(0.12))} ${f(-h + L(0.04))}`, COR.creme, L(0.025)) +
        ret(-L(0.07), -h + L(0.53), L(0.18), L(0.1), L(0.04), K.apito, L(0.03));
    },
    braco: () => membro(L(M.braco), L(M.bracoW), K.pele) + ret(-L(0.13), -L(0.12), L(0.26), L(0.36), L(0.08), K.camisa),
    antebraco: () => membro(L(M.antebraco), L(M.bracoW), K.pele),
    mao: () => elip(0, L(0.04), L(M.mao / 2), L(M.mao / 2), K.pele),
    cabeca: () => {
      const fala = o.fala ? bocaFala(t, 1) : null;
      return elip(0, 0, L(0.52), L(0.5), K.pele) +
        // cabelo bem curto, colado
        forma(`M${f(-L(0.5))} ${f(-L(0.06))} Q${f(-L(0.52))} ${f(-L(0.5))} 0 ${f(-L(0.52))} Q${f(L(0.52))} ${f(-L(0.5))} ${f(L(0.5))} ${f(-L(0.06))} Q${f(L(0.36))} ${f(-L(0.3))} 0 ${f(-L(0.3))} Q${f(-L(0.36))} ${f(-L(0.3))} ${f(-L(0.5))} ${f(-L(0.06))}Z`, K.cabelo, L(0.03)) +
        rosto(C, nomeExpr, { piscar: piscada(t, 11), fala });
    },
  };
  const esp = o.espelhar ? -1 : 1;
  return g(`translate(${f(x)} ${f(y)}) scale(${esp} 1)`, humanoide(C, M, respira, pele));
}
