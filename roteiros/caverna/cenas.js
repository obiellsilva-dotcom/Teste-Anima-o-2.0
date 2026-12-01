// ===== ROTEIRO "TREZE NA CAVERNA" — 10 cenas, 74 s + 1 s parado =====
// narr: blocos de legenda separados por "|"; *palavra* = destaque amarelo.
// etiquetas: [início, fim, texto] em segundos absolutos.
// Cada cena desenha o mundo só a partir de t (sem estado entre quadros).

const TIME = [ // os 12 meninos: variação fixa e número da camisa
  { v: 0, numero: 4 }, { v: 1, numero: 7 }, { v: 2, numero: 11 }, { v: 1, numero: 2 }, { v: 0, numero: 9 }, { v: 2, numero: 5 },
  { v: 2, numero: 3 }, { v: 0, numero: 8 }, { v: 1, numero: 10 }, { v: 0, numero: 6 }, { v: 2, numero: 12 }, { v: 1, numero: 1 },
];

const CENAS = [
  { // 1 — gancho
    ini: 0, fim: 6,
    narr: '*treze* pessoas|presas numa|caverna|*inundada*,|a quatro|*quilômetros*|da saída.|e ninguém|sabia se|estavam *vivos*.',
    etiquetas: [[0.4, 3.0, '13'], [3.2, 5.8, '4 KM']],
    desenhar(t, lt) {
      const cam = camEntre({ x: 0, y: 0, z: 1 }, { x: 0, y: 160, z: 1.75 }, lt / 6);
      return cenarioEntrada(t, cam, { chuva: lerp(0.3, 1, faixa(lt, 0, 1.2)), capacete: 1 - faixa(lt, 0, 1) });
    },
  },
  { // 2 — quem e quando
    ini: 6, fim: 15,
    narr: '*tailândia*,|23 de junho|de *2018*.|doze *meninos*|de um time|de *futebol*,|de *11*|a 16 anos,|entram na|caverna|*tham luang*|com o *técnico*.',
    etiquetas: [[6.6, 10.6, '2018'], [11.0, 14.6, '11–16 ANOS']],
    desenhar(t, lt) {
      const cam = camEntre({ x: -620, y: 120, z: 1.2 }, { x: 80, y: 120, z: 1.2 }, lt / 9);
      let ch = bicicleta(-120, 1555, 0.9) + bicicleta(60, 1560, 0.85) + bicicleta(-330, 1550, 0.9);
      const lista = [];
      TIME.forEach((m, i) => lista.push({ x: -1700 + i * 140 + lt * 170, m, i }));
      lista.push({ x: -1700 - 200 + lt * 170, tec: true });
      for (const it of lista.reverse()) {
        const dentro = faixa(it.x, 380, 560); if (dentro >= 1) continue;
        const fase = t * 1.6 + (it.i || 0) * 0.37;
        const corpo = it.tec
          ? desenharTecnico(it.x, 1600, 64, { pose: andar(TECNICO.poses.andando, fase), expressao: 'feliz', t })
          : desenharMenino(it.x, 1600, 66, { ...it.m, pose: andar(MENINO.poses.andando, fase), expressao: it.i % 3 ? 'feliz' : 'rindo', t });
        ch += `<g opacity="${f((1 - dentro) * 100) / 100}">${corpo}</g>`;
      }
      return cenarioEntrada(t, cam, { ceu: 'dia', chuva: 0, extraMeio: ch });
    },
  },
  { // 3 — a água sobe
    ini: 15, fim: 22,
    narr: 'lá fora,|a *chuva* cai.|a água *sobe*|pelos túneis|e *fecha*|o caminho|de volta.',
    etiquetas: [],
    desenhar(t, lt) {
      const cam = camEntre({ x: -480, y: 680, z: 1.25 }, { x: 800, y: 950, z: 0.5 }, lt / 7);
      return cenarioMapa(t, cam, { chuva: 0.8, agua: lerp(0.05, 0.86, faixa(lt, 1, 6.5)), grupo: lerp(0.55, 0.97, faixa(lt, 0, 4)) });
    },
  },
  { // 4 — o técnico
    ini: 22, fim: 30,
    narr: 'lá dentro,|no *escuro*,|o técnico *ek*,|de *25* anos,|*ex-monge*,|ensina|os meninos|a *meditar*,|ficar *parados*|e poupar|o *ar*.',
    etiquetas: [[25.0, 29.4, '25 ANOS']],
    falaTecnico: true,
    desenhar(t, lt) {
      const cam = respiroCam(camEntre({ x: 0, y: 120, z: 1 }, { x: 20, y: 220, z: 1.45 }, lt / 8), t);
      const pos = [[180, 1660, 3], [330, 1610, 0], [760, 1610, 1], [900, 1670, 2], [60, 1720, 4]];
      let fr = '';
      pos.forEach(([x, y, i]) => { fr += desenharMenino(x, y, 64, { ...TIME[i], pose: 'sentado', expressao: lt > 4.5 && i % 2 ? 'neutro' : 'cansado', t: t + i }); });
      fr += desenharTecnico(540, 1640, 80, { pose: 'sentado', expressao: 'meditando', t, fala: true });
      return cenarioCamara(t, cam, { luz: 0.8 + Math.sin(t * 5) * 0.05, escuro: 0.6, extraFrente: fr });
    },
  },
  { // 5 — encontrados
    ini: 30, fim: 37,
    narr: '*nove* dias|depois,|dois|*mergulhadores*|britânicos|chegam até|uma saliência|de *lama*.|contam|as cabeças:|*treze*.|todos *vivos*.',
    etiquetas: [[30.3, 33.6, '9 DIAS'], [34.2, 36.8, '13']],
    desenhar(t, lt) {
      const cam = camEntre({ x: -700, y: 180, z: 1.3 }, { x: 140, y: 160, z: 1.25 }, faixa(lt, 1.2, 6.5));
      const sobe = faixa(lt, 0, 2.2);
      const mergulhadores = desenharMergulhador(-150, lerp(1950, 1640, sobe), 72, { tipo: 'britanico', pose: 'apontando', expressao: lt > 4 ? 'espanto' : 'determinado', t }) +
        desenharMergulhador(-380, lerp(2000, 1690, faixa(lt, 0.8, 3)), 66, { tipo: 'britanico', pose: 'em_pe', expressao: 'determinado', t, semente: 3 }) +
        `<rect x="-1500" y="1580" width="1450" height="900" fill="${COR.ambiente_frio}" opacity="0.85"/>` + traco(`M-1500 1580 L-50 1580`, COR.luar, 6, 0.7);
      const alegre = lt > 4.3;
      let fr = '';
      [[160, 1650, 0], [300, 1600, 1], [760, 1600, 2], [900, 1660, 5], [1060, 1620, 7]].forEach(([x, y, i], n) => {
        fr += desenharMenino(x, y, 62, { ...TIME[i], pose: alegre && n % 2 ? 'comemorando' : 'sentado', expressao: alegre ? (n % 2 ? 'rindo' : 'feliz') : (lt > 2 ? 'espanto' : 'medo'), t: t + n });
      });
      fr += desenharTecnico(540, 1630, 78, { pose: alegre ? 'acenando' : 'sentado', expressao: alegre ? 'feliz' : 'determinado', t });
      return cenarioCamara(t, cam, { luz: 0.25 + faixa(lt, 0.5, 3) * 0.55, escuro: lerp(0.85, 0.5, faixa(lt, 0, 3)), extraMeio: mergulhadores, extraFrente: fr });
    },
  },
  { // 6 — o caminho de volta
    ini: 37, fim: 43,
    narr: 'mas sair|é outra|*história*:|quilômetros|de túneis|*alagados*,|escuros|e *apertados*.',
    etiquetas: [[38.4, 42.6, '4 KM']],
    desenhar(t, lt) {
      const k = faixa(lt, 0.4, 5.6);
      const [px] = pontoTrajeto(1 - k);
      const cam = { x: (px - 540) / 0.8, y: 470, z: lerp(1.5, 1.2, k) };
      return cenarioMapa(t, cam, { agua: 1, rota: k, grupo: 1 });
    },
  },
  { // 7 — Saman Kunan
    ini: 43, fim: 51,
    narr: 'no dia 6|de *julho*,|o mergulhador|voluntário|*saman kunan*,|ex-seal|tailandês,|fica sem|*oxigênio*|levando|cilindros|para dentro.|ele *morre*.',
    etiquetas: [[43.3, 46.1, '6 DE JULHO'], [46.4, 49.6, '38 ANOS']],
    desenhar(t, lt) {
      const x = 200 + lt * 120, luz = 1 - faixa(lt, 4.8, 6.8);
      const cam = camEntre({ x: x - 640, y: 0, z: 1.05 }, { x: x - 540, y: 0, z: 1.45 }, lt / 8);
      const pose = bater(MERGULHADOR.poses.nadando, t * 0.9 * luz);
      const cil = (dx, dy) => ret(x + dx, 1000 + dy, 240, 70, 32, COR.metal_claro, 6) + ret(x + dx + 100, 1000 + dy, 28, 70, 6, COR.tecido_vinho, 4);
      const s = cil(-260, 130) + desenharMergulhador(x, 1000 + Math.sin(t * 1.4) * 14, 100, { espelhar: true, tipo: 'saman', pose, expressao: lt > 4 ? 'cansado' : 'determinado', t, luz }) + cil(-200, 190);
      return cenarioTunel(t, cam, { extraMeio: s, escuro: lerp(0.55, 0.95, faixa(lt, 4.5, 7.2)), luzAgua: luz }) + escurecer(faixa(lt, 6.4, 8) * 0.8);
    },
  },
  { // 8 — o plano do médico
    ini: 51, fim: 59,
    narr: 'a *saída*|vem de|um *médico*|mergulhador|australiano:|*sedar*|os meninos|e levá-los,|um por um,|*debaixo*|d\'água.',
    etiquetas: [],
    desenhar(t, lt) {
      const cam = camEntre({ x: -200, y: 0, z: 1.2 }, { x: 1500, y: 0, z: 1.05 }, lt / 8);
      let s = desenharMergulhador(lt * 90 + 150, 900 + Math.sin(t * 1.3) * 12, 96, { espelhar: true, tipo: 'medico', pose: bater(MERGULHADOR.poses.nadando, t), expressao: 'determinado', t });
      for (let i = 0; i < 3; i++) {
        const x = 1000 + i * 620 + lt * 80, y = 1060 + (i % 2) * 200 + Math.sin(t * 1.2 + i) * 14;
        s += desenharMenino(x - 40, y + 150, 62, { espelhar: true, ...TIME[i + 3], pose: 'carregado', expressao: 'cansado', mascara: true, t: t + i });
        s += desenharMergulhador(x, y, 76, { espelhar: true, tipo: 'britanico', pose: bater(MERGULHADOR.poses.nadando, t * 0.8 + i * 0.3), expressao: 'determinado', t, semente: i });
      }
      return cenarioTunel(t, cam, { extraMeio: s, escuro: lerp(0.8, 0.55, faixa(lt, 0, 1.2)) }) + escurecer((1 - faixa(lt, 0, 0.8)) * 0.8);
    },
  },
  { // 9 — todos saem
    ini: 59, fim: 67,
    narr: 'de 8 a 10|de *julho*,|um por um,|os treze|saem *vivos*.|*milhares*|de pessoas|trabalharam|no resgate.',
    etiquetas: [[59.3, 61.0, '8–10 DE JULHO']],
    contador: [61.2, 66.0, 66.8], // sobe de 0 a 13
    desenhar(t, lt) {
      const cam = camEntre({ x: 200, y: 250, z: 1.4 }, { x: 0, y: 60, z: 1.0 }, lt / 8);
      let fr = '';
      for (let i = 0; i < 4; i++) {
        const x = -500 + i * 560 + lt * 110, y = 1720;
        fr += ret(x - 190, y - 30, 380, 40, 14, COR.creme, 6) + traco(`M${x - 150} ${y + 10} L${x - 150} ${y + 90} M${x + 150} ${y + 10} L${x + 150} ${y + 90}`, COR.metal, 10) +
          `<circle cx="${x - 150}" cy="${y + 100}" r="18" fill="${COR.pedra_escura}"/><circle cx="${x + 150}" cy="${y + 100}" r="18" fill="${COR.pedra_escura}"/>`;
        fr += desenharMenino(x + 165, y - 50, 62, { ...TIME[(i * 3) % 12], pose: 'carregado', expressao: i % 2 ? 'feliz' : 'cansado', t: t + i });
      }
      fr += desenharTecnico(820 - lt * 20, 1700, 74, { pose: lt > 3 ? 'acenando' : 'em_pe', expressao: 'feliz', t });
      return cenarioSaida(t, cam, { extraFrente: fr });
    },
  },
  { // 10 — fecho, emenda com a cena 1
    ini: 67, fim: 74,
    narr: '*treze*|entraram|na caverna.|*treze*|saíram.|e um *herói*|ficou|pelo caminho.',
    etiquetas: [],
    desenhar(t, lt) {
      const cam = camEntre({ x: 0, y: 160, z: 1.6 }, { x: 0, y: 0, z: 1 }, faixa(lt, 0, 6.5));
      return cenarioEntrada(t, cam, { chuva: lerp(0.6, 0.3, faixa(lt, 0, 6)), capacete: faixa(lt, 3.5, 5) });
    },
  },
];
const PARADO_NO_FIM = 1;
const DURACAO = CENAS[CENAS.length - 1].fim + PARADO_NO_FIM; // 75 s

// Capa (tecla C): técnico em close, expressão mais forte, 4 palavras no terço de cima.
function desenharCapa() {
  const t = 0.5;
  const fr = desenharTecnico(540, 2420, 330, { pose: 'em_pe', expressao: 'medo', t });
  return cenarioCamara(t, { x: 0, y: 0, z: 1 }, { luz: 1, escuro: 0.5, extraFrente: fr }) +
    txt(540, 360, '13 PRESOS', 150, COR.legenda, 900, `stroke="${COR.legenda_sombra}" stroke-width="24" paint-order="stroke"`) +
    txt(540, 540, 'NO ESCURO', 150, COR.destaque, 900, `stroke="${COR.legenda_sombra}" stroke-width="24" paint-order="stroke"`);
}
