import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import {
  Trotinete, LADOS, escala, entre, cil, caixa, barra, esfera, tubo, cabo, perfil, guardaLamas,
  criarDisco, mola, oval, punho, manete, acelerador, campainha, descanso
} from "./pecas.js";

// =====================================================================
//  AS SEIS TROTINETES
//  Medidas tiradas das fotos dos produtos. Nas que têm foto de perfil,
//  os pontos estão em pixels dessa foto e a função escala() passa-os a
//  metros; o diâmetro das rodas serve de referência.
//
//  O site procura estes nomes, não os mudar:
//   Mat_01_Quadro (peças que mudam de cor), Mat_06_Lanterna, Mat_07_Farol,
//   Plataforma_Corpo, Roda_Dianteira_Pneu, Roda_Traseira_Pneu e as
//   animações Avancar, Conduzir e Dobrar.
// =====================================================================
function materiais({ quadro, preto = "#242529", extra = {} }) {
  return {
    quadro: ["Mat_01_Quadro", quadro, 0.45, 0.35],
    preto: ["Mat_Preto_Fosco", preto, 0.65, 0.1],
    pneu: ["Mat_Pneu", "#161617", 0.92, 0],
    borracha: ["Mat_Borracha", "#232427", 0.95, 0],
    metal: ["Mat_Metal_Prata", "#c4c8cc", 0.28, 0.9],
    ecra: ["Mat_Ecra", "#050709", 0.12, 0.2],
    lanterna: ["Mat_06_Lanterna", "#c4121a", 0.25, 0],
    farol: ["Mat_07_Farol", "#fff7e0", 0.15, 0],
    ambar: ["Mat_Refletor_Ambar", "#f0a417", 0.3, 0],
    ...extra
  };
}

// Eixos comuns: rodas, direção (coluna + forquilha) e dobradiça
function criarEixos(t, { frente, tras, direcao, dobradica }) {
  t.grupo("Pivo_Roda_Traseira", tras);
  t.grupo("Pivo_Direcao", direcao);
  t.grupo("Pivo_Roda_Dianteira", frente, "Pivo_Direcao");
  t.grupo("Pivo_Dobrar", dobradica, "Pivo_Direcao");
}

const D = "Pivo_Direcao";
const C = "Pivo_Dobrar";
const QUADRO = "Chassis";
const RF = "Pivo_Roda_Dianteira";
const RT = "Pivo_Roda_Traseira";
const vetor = (a, b) => [b[0] - a[0], b[1] - a[1]];

// ---------------------------------------------------------------------
//  SEGWAY-NINEBOT E2 Pro (foto principal do produto)
// ---------------------------------------------------------------------
function segway() {
  const p = escala(1408, 1253, 598, -1);
  const t = new Trotinete("segway", materiais({ quadro: "#36373b", extra: { laranja: ["Mat_Cabo_Laranja", "#e2521d", 0.5, 0], jante: ["Mat_Jante", "#2a2b2e", 0.45, 0.4] } }));
  const frente = p(1152, 1178);
  const tras = p(1665, 1178);
  const dobradica = p(1198, 985);
  const base = p(1186, 1000);
  const eixo = [-0.17, 0.985];
  const sobe = (d, avanco = 0) => [dobradica[0] + eixo[0] * d + avanco, dobradica[1] + eixo[1] * d];
  criarEixos(t, { frente, tras, direcao: p(1178, 1060), dobradica });

  t.roda(RF, frente, { R: 0.127, Ri: 0.094, largura: 0.052, matAro: "jante", matCentro: "jante" });
  t.roda(RT, tras, { R: 0.127, Ri: 0.092, largura: 0.052, tipo: "motor", nervuras: 6 });

  // Corpo numa só peça, do pescoço até ao braço traseiro
  t.por(QUADRO, "quadro",
    perfil([p(1172, 1012, 0.01), p(1207, 1012, 0.02), p(1216, 1062, 0.03), p(1284, 1148, 0.06), p(1318, 1162, 0.03), p(1590, 1162, 0.02), p(1600, 1200, 0.02), p(1555, 1196, 0.02), p(1500, 1212, 0.03), p(1300, 1212, 0.06), p(1258, 1184, 0.06), p(1192, 1088, 0.02), p(1160, 1082, 0.01)], -0.034, 0.034, { bisel: 0.012 }),
    perfil([p(1262, 1130, 0.03), p(1318, 1161, 0.05), p(1596, 1161, 0.01), p(1600, 1196, 0.02), p(1555, 1195, 0.02), p(1500, 1210, 0.03), p(1305, 1210, 0.05), p(1256, 1170, 0.05)], -0.078, 0.078, { bisel: 0.014 }),
    ...LADOS.map((s) => perfil([p(1570, 1160, 0.01), p(1640, 1160, 0.02), p(1692, 1177, 0.008), p(1692, 1185, 0.008), p(1600, 1196, 0.02), p(1570, 1192, 0.01)], s * 0.056 - 0.011, s * 0.056 + 0.011, { bisel: 0.004 }))
  );
  t.por(QUADRO, "borracha",
    perfil([p(1258, 1112, 0.005), p(1290, 1148, 0.05), p(1322, 1158, 0.04), p(1580, 1158), p(1580, 1164), p(1318, 1164, 0.04), p(1284, 1153, 0.05), p(1254, 1118, 0.005)], -0.06, 0.06, { bisel: 0.001 })
  );
  t.letras(QUADRO, "ninebot", [...p(1450, 1156.6), 0], 0.034, { cor: "#6d7076", lado: "cima", direcao: [-1, 0] });
  t.por(QUADRO, "quadro", guardaLamas(tras, 0.146, 38, 178, 0.074, 0.034));
  t.por(QUADRO, "preto",
    perfil([p(1722, 1090, 0.01), p(1757, 1108, 0.006), p(1757, 1140, 0.006), p(1738, 1150, 0.01)], -0.03, 0.03),
    perfil([p(1742, 1140), p(1752, 1138), p(1764, 1184), p(1754, 1186)], -0.026, 0.026, { bisel: 0.001 }),
    cil([...p(1642, 1094), 0], [...p(1642, 1084), 0], 0.012, 0.014),
    cil([...tras, -0.064], [...tras, 0.064], 0.009, 0.009, 6),
    descanso(p(1345, 1210), p(1395, 1215), -0.07)
  );
  t.por(QUADRO, "lanterna", caixa([...p(1759, 1124), 0], [0.006, 0.042, 0.044], 0.003));

  // Forquilha maciça, com refletor
  t.por(D, "quadro",
    perfil([p(1168, 1085, 0.01), p(1203, 1085, 0.01), p(1196, 1130, 0.03), p(1168, 1192, 0.02), p(1140, 1196, 0.02), p(1138, 1150, 0.03), p(1150, 1112, 0.03)], -0.048, -0.033, { bisel: 0.005 }),
    perfil([p(1168, 1085, 0.01), p(1203, 1085, 0.01), p(1196, 1130, 0.03), p(1168, 1192, 0.02), p(1140, 1196, 0.02), p(1138, 1150, 0.03), p(1150, 1112, 0.03)], 0.033, 0.048, { bisel: 0.005 }),
    perfil([p(1166, 1078, 0.01), p(1205, 1082, 0.01), p(1202, 1102, 0.02), p(1156, 1100, 0.02)], -0.046, 0.046, { bisel: 0.01 }),
    guardaLamas(frente, 0.14, -4, 118, 0.066, 0.022)
  );
  t.por(D, "preto", cil([...frente, -0.054], [...frente, 0.054], 0.009, 0.009, 6), cil([...p(1176, 1085), 0], [...base, 0], 0.019));
  t.por(D, "ambar", ...LADOS.map((s) => oval([...p(1152, 1162), s * 0.05], 0.056, 0.022, 1.4)));
  t.por(D, "metal", cil([...p(1165, 1038), 0], [...p(1160, 1038), 0], 0.013));

  // Dobradiça e alavanca
  t.por(D, "preto", cil([...p(1186, 1012), 0], [...p(1190, 985), 0], 0.026, 0.024));
  t.por(D, "preto", perfil([p(1176, 1000, 0.004), p(1172, 962, 0.01), p(1160, 928, 0.006), p(1168, 922, 0.004), p(1182, 958, 0.01), p(1188, 998, 0.004)], -0.016, 0.016));
  t.por(C, "preto", cil(sobe(-0.005), sobe(0.05), 0.024, 0.0225), cil([...sobe(0.012, -0.02), -0.02], [...sobe(0.012, -0.02), 0.02], 0.008));

  // Coluna redonda, que curva para a frente no topo
  const topo = [sobe(0.05), [...sobe(0.62), 0, 0.09], sobe(0.7, 0.052)];
  t.por(C, "preto", tubo(topo, 0.0185, { lados: 24, divisoes: 60 }));
  const bar = sobe(0.715, 0.062);
  t.por(C, "preto",
    perfil([sobe(0.6, 0.012), sobe(0.575, 0.03).concat(0.008), sobe(0.64, 0.085).concat(0.012), sobe(0.69, 0.08).concat(0.01), sobe(0.7, 0.045)], -0.017, 0.017, { bisel: 0.005 }),
    cil([...bar, -0.225], [...bar, 0.225], 0.0125),
    cil([...bar, -0.075], [...bar, 0.075], 0.02),
    caixa([bar[0] - 0.012, bar[1] + 0.018, 0], [0.062, 0.022, 0.105], 0.01, 0.25),
    punho(bar, 0.115, 0.24, 0.0165), punho(bar, -0.115, -0.24, 0.0165),
    manete(bar, 0.098, 1), campainha(bar, 0.075), acelerador(bar, -0.095, -1),
    perfil([sobe(0.52, -0.016), sobe(0.53, -0.036).concat(0.006), sobe(0.5, -0.04).concat(0.006), sobe(0.49, -0.016)], -0.007, 0.007)
  );
  t.por(C, "ecra", caixa([bar[0] - 0.014, bar[1] + 0.0285, 0], [0.05, 0.004, 0.09], 0.002, 0.25));
  t.por(C, "farol", caixa([...sobe(0.632, 0.079), 0], [0.012, 0.03, 0.024], 0.005, 0.35));
  t.por(C, "metal", caixa([...sobe(0.5, 0.0185), 0], [0.006, 0.055, 0.018], 0.0025, 0.17));
  t.por(C, "laranja", cabo([[bar[0] + 0.02, bar[1] - 0.004, 0.08], [bar[0] + 0.055, bar[1] - 0.03, 0.03], [...sobe(0.6, 0.075), -0.03], [...sobe(0.53, 0.024), -0.008]]));
  t.por(D, "laranja", cabo([[...sobe(0.0, -0.022), -0.012], [...sobe(-0.03, -0.05), -0.016], [...sobe(-0.08, -0.03), -0.014]]));
  LADOS.forEach((s) => t.letras(C, "SEGWAY", [...sobe(0.17), s * 0.0192], 0.021, { cor: "#d5d8db", direcao: eixo, lado: s }));

  return t.terminar().animar({ eixoDirecao: eixo, dobra: 95, R: 0.127 });
}

// ---------------------------------------------------------------------
//  AUSOM L2 Max
// ---------------------------------------------------------------------
function ausom() {
  const p = escala(1421, 1285, 472, 1);
  const t = new Trotinete("ausom", materiais({ quadro: "#4d4a50", preto: "#28282b", extra: { laranja: ["Mat_Acento_Laranja", "#f09a26", 0.45, 0.1] } }));
  const frente = p(1668, 1225);
  const tras = p(1175, 1225);
  const dobradica = p(1626, 1030);
  const eixo = [-0.15, 0.989];
  const sobe = (d, avanco = 0) => [dobradica[0] + eixo[0] * d + avanco, dobradica[1] + eixo[1] * d];
  criarEixos(t, { frente, tras, direcao: p(1634, 1075), dobradica });

  [[RF, frente], [RT, tras]].forEach(([g, c]) => {
    t.roda(g, c, { R: 0.127, Ri: 0.078, largura: 0.078, rasto: "terra", tipo: "motor" });
    t.por(g, "metal", criarDisco([...c, 0.045], 0.066));
  });

  // Plataforma larga com cantos facetados
  t.por(QUADRO, "quadro",
    perfil([p(1280, 1163, 0.004), p(1552, 1163, 0.004), p(1552, 1207, 0.006), p(1530, 1207, 0.006), p(1510, 1203, 0.006), p(1320, 1203, 0.006), p(1300, 1207, 0.006), p(1282, 1200, 0.006)], -0.105, 0.105, { bisel: 0.008 }),
    ...LADOS.flatMap((s) => [
      perfil([p(1290, 1170), p(1318, 1170), p(1332, 1185), p(1318, 1200), p(1290, 1200)], s * 0.107 - 0.003, s * 0.107 + 0.003, { bisel: 0.001 }),
      perfil([p(1546, 1170), p(1518, 1170), p(1504, 1185), p(1518, 1200), p(1546, 1200)], s * 0.107 - 0.003, s * 0.107 + 0.003, { bisel: 0.001 })
    ])
  );
  t.por(QUADRO, "borracha",
    caixa([...p(1408, 1161.5), 0], [0.5, 0.006, 0.17], 0.002),
    ...[-0.06, -0.03, 0, 0.03, 0.06].map((z) => caixa([...p(1408, 1159.6), z], [0.44, 0.003, 0.008], 0.001))
  );
  LADOS.forEach((s) => t.letras(QUADRO, "L2 max", [...p(1420, 1186), s * 0.1055], 0.034, { cor: "#e6e6e8", fonte: "italic 800 88px Arial", lado: s, direcao: [s, 0] }));
  t.letras(QUADRO, "AUSOM", [...p(1484, 1157.6), 0], 0.036, { cor: "#f09a26", fonte: "italic 900 100px Arial", lado: "cima", direcao: [0, 1] });

  // Pescoço: braço preto por cima e braço cinzento, com a folga entre os dois
  t.por(QUADRO, "preto",
    perfil([p(1522, 1163, 0.006), p(1578, 1086, 0.02), p(1605, 1066, 0.02), p(1652, 1060, 0.006), p(1652, 1092, 0.004), p(1622, 1094, 0.01), p(1600, 1108, 0.02), p(1558, 1166, 0.006)], -0.042, 0.042, { bisel: 0.008 }),
    perfil([p(1500, 1163), p(1530, 1130, 0.01), p(1545, 1163)], -0.06, 0.06, { bisel: 0.004 })
  );
  t.por(QUADRO, "quadro",
    perfil([p(1560, 1206, 0.006), p(1562, 1170, 0.02), p(1606, 1112, 0.02), p(1626, 1099, 0.01), p(1650, 1097, 0.004), p(1650, 1106, 0.004), p(1628, 1118, 0.02), p(1590, 1160, 0.02), p(1584, 1206, 0.006)], -0.036, 0.036, { bisel: 0.005 })
  );

  // Suspensão: braços oscilantes, molas e porcas
  LADOS.forEach((s) => {
    const z = s * 0.062;
    t.por(D, "quadro", perfil([p(1562, 1180, 0.012), p(1586, 1184, 0.012), p(1680, 1214, 0.012), p(1682, 1232, 0.012), p(1660, 1236, 0.012), p(1564, 1206, 0.012)], z - 0.008, z + 0.008, { bisel: 0.003 }));
    t.por(QUADRO, "quadro", perfil([p(1286, 1180, 0.012), p(1258, 1186, 0.012), p(1166, 1216, 0.012), p(1164, 1234, 0.012), p(1186, 1238, 0.012), p(1284, 1204, 0.012)], z - 0.008, z + 0.008, { bisel: 0.003 }));
    t.por(D, "metal", cil([...p(1571, 1193), s * 0.066], [...p(1571, 1193), s * 0.078], 0.015, 0.015, 6), cil([...frente, s * 0.066], [...frente, s * 0.084], 0.013, 0.013, 6));
    t.por(QUADRO, "metal", cil([...p(1271, 1193), s * 0.066], [...p(1271, 1193), s * 0.078], 0.015, 0.015, 6), cil([...tras, s * 0.066], [...tras, s * 0.084], 0.013, 0.013, 6));
    t.letras(QUADRO, "DUAL SUSPENSION", [...p(1226, 1210), s * 0.0705], 0.011, { cor: "#f09a26", lado: s, direcao: [s, 0.3 * s] });
  });
  const molaPreta = (g, a, b) => t.por(g, "preto", mola([...a, 0], [...b, 0], 0.02, 5, 0.0048), cil([...a, 0], [...b, 0], 0.01));
  molaPreta(D, p(1598, 1205), p(1592, 1140));
  molaPreta(QUADRO, p(1242, 1206), p(1250, 1150));

  // Guarda-lamas, farol, lanterna e apoio de pé traseiro
  t.por(D, "preto", guardaLamas(frente, 0.145, 62, 168, 0.1, 0.03, 0.004));
  t.por(D, "quadro", perfil([p(1640, 1152, 0.01), p(1700, 1152, 0.006), p(1698, 1164, 0.006), p(1650, 1164, 0.01)], -0.035, 0.035, { bisel: 0.005 }));
  t.por(D, "preto", caixa([...p(1686, 1146), 0], [0.036, 0.03, 0.042], 0.008));
  t.por(D, "farol", caixa([...p(1695, 1146), 0], [0.006, 0.02, 0.03], 0.002));
  t.por(QUADRO, "preto",
    guardaLamas(tras, 0.147, 28, 150, 0.104, 0.034, 0.004),
    perfil([p(1112, 1162, 0.004), p(1124, 1156, 0.004), p(1130, 1185, 0.01), p(1108, 1217, 0.003), p(1103, 1214, 0.003)], -0.05, 0.05, { bisel: 0.003 }),
    ...LADOS.map((s) => barra([...p(1132, 1172), s * 0.055], [...p(1172, 1222), s * 0.055], 0.01, 0.004, 0.0015)),
    perfil([p(1286, 1164), p(1286, 1150, 0.01), p(1262, 1150, 0.01), p(1240, 1164)], -0.075, 0.075, { bisel: 0.005 }),
    descanso(p(1345, 1207), p(1375, 1218), -0.1)
  );
  t.por(QUADRO, "lanterna", caixa([...p(1113, 1170), 0], [0.006, 0.022, 0.06], 0.002, 0.2));
  t.por(QUADRO, "quadro", perfil([p(1286, 1156, 0.004), p(1205, 1136, 0.004), p(1200, 1128, 0.004), p(1212, 1127, 0.004), p(1290, 1146, 0.004)], -0.07, 0.07, { bisel: 0.003, furos: [] }));
  t.por(QUADRO, "borracha", ...[0, 1, 2, 3].map((i) => caixa([...p(1218 + i * 16, 1127.5 + i * 4), 0], [0.012, 0.005, 0.12], 0.002, -0.24)));

  // Direção, dobradiça com o manípulo laranja
  t.por(D, "preto", cil([...p(1637, 1104), 0], [...p(1630, 1040), 0], 0.03, 0.028), cil([...p(1631, 1052), 0], [...p(1629, 1030), 0], 0.036, 0.034), barra(p(1575, 1195), p(1640, 1100), 0.03, 0.05, 0.008));
  t.por(D, "laranja", cil([...p(1636, 1027), 0], [...p(1650, 1026), 0], 0.012));
  t.por(D, "laranja", ...[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; const c = p(1652, 1026); return cil([c[0] - 0.008, c[1] + Math.cos(a) * 0.016, Math.sin(a) * 0.016], [c[0] + 0.01, c[1] + Math.cos(a) * 0.016, Math.sin(a) * 0.016], 0.011, 0.009, 12); }));

  // Coluna retangular com o painel preto na frente
  const L = 0.86;
  t.por(C, "quadro", barra([...sobe(0.01), 0], [...sobe(L), 0], 0.05, 0.044, 0.007));
  t.por(C, "preto", barra([...sobe(-0.02), 0], [...sobe(0.05), 0], 0.06, 0.054, 0.008), ...LADOS.map((s) => barra([...sobe(0.36), s * 0.0225], [...sobe(0.74), s * 0.0225], 0.032, 0.003, 0.001)),
    barra([...sobe(0.66, -0.03), 0], [...sobe(0.74, -0.03), 0], 0.018, 0.026, 0.004),
    ...[0.1, 0.13, 0.78, 0.81].flatMap((d) => LADOS.map((s) => cil([...sobe(d), s * 0.02], [...sobe(d), s * 0.0245], 0.005, 0.005, 8))));
  LADOS.forEach((s) => t.letras(C, "AUSOM", [...sobe(0.6), s * 0.0246], 0.032, { cor: "#f09a26", fonte: "italic 900 104px Arial", direcao: eixo, lado: s }));

  // Guiador curvo, com ecrã largo e duas manetes
  const bar = sobe(L + 0.02, 0.012);
  const ponta = [bar[0] - 0.045, bar[1] + 0.03];
  t.por(C, "preto",
    caixa([...bar, 0], [0.055, 0.05, 0.06], 0.01),
    tubo([[...ponta, -0.31], [...ponta, -0.17, 0.05], [...bar, -0.07, 0.05], [...bar, 0.07, 0.05], [...ponta, 0.17, 0.05], [...ponta, 0.31]], 0.0125, { divisoes: 70 }),
    punho(ponta, 0.19, 0.315, 0.0175), punho(ponta, -0.19, -0.315, 0.0175),
    manete(ponta, 0.165, 1, 0.12), manete(ponta, -0.165, -1, 0.12), acelerador(ponta, -0.14, -1), acelerador(ponta, 0.14, 1),
    caixa([bar[0] - 0.01, bar[1] + 0.045, 0], [0.085, 0.024, 0.125], 0.011, 0.4),
    cabo([[bar[0] + 0.02, bar[1], 0.12], [bar[0] + 0.065, bar[1] - 0.06, 0.03], [...sobe(0.72, 0.023), 0.012]], 0.004),
    cabo([[bar[0] + 0.02, bar[1], -0.12], [bar[0] + 0.06, bar[1] - 0.07, -0.03], [...sobe(0.7, 0.023), -0.012]], 0.004)
  );
  t.por(D, "preto", cabo([[...sobe(-0.005, -0.03), 0], [...sobe(-0.04, -0.075), 0], [...sobe(-0.11, -0.06), 0]], 0.006));
  t.por(C, "ecra", caixa([bar[0] - 0.015, bar[1] + 0.056, 0], [0.068, 0.004, 0.108], 0.002, 0.4));

  return t.terminar().animar({ eixoDirecao: eixo, dobra: 88, R: 0.127 });
}

// ---------------------------------------------------------------------
//  GOODIS GO 8.5"
// ---------------------------------------------------------------------
function goodis() {
  const p = escala(1405, 719, 629, -1);
  const t = new Trotinete("goodis", materiais({ quadro: "#26272a", preto: "#1e1f21", extra: { amarelo: ["Mat_Refletor_Amarelo", "#f6c21c", 0.35, 0], prata: ["Mat_Refletor_Prata", "#d9dcdf", 0.3, 0.2] } }));
  const frente = p(1157, 651);
  const tras = p(1654, 651);
  const dobradica = p(1207, 468);
  const eixo = vetor(p(1198, 470), p(1249, 115));
  criarEixos(t, { frente, tras, direcao: p(1180, 530), dobradica });

  t.roda(RF, frente, { R: 0.108, Ri: 0.08, largura: 0.05, tipo: "motor" });
  t.roda(RT, tras, { R: 0.108, Ri: 0.078, largura: 0.05 });
  t.por(RT, "metal", criarDisco([...tras, 0.03], 0.062, 22));

  // Dois tubos laterais que saem do pescoço e chegam à roda de trás
  t.por(QUADRO, "quadro",
    ...LADOS.map((s) => tubo([[...p(1187, 512), s * 0.012], [...p(1222, 582), s * 0.05, 0.05], [...p(1272, 648), s * 0.068, 0.1], [...p(1600, 650), s * 0.068, 0.04], [...p(1672, 655), s * 0.056]], 0.0105, { divisoes: 80 })),
    cil([...p(1168, 562), 0], [...p(1190, 485), 0], 0.024, 0.023),
    perfil([p(1212, 572, 0.004), p(1262, 636, 0.05), p(1285, 641, 0.03), p(1602, 641), p(1602, 660, 0.006), p(1290, 660, 0.05), p(1254, 645, 0.05), p(1206, 580, 0.004)], -0.062, 0.062, { bisel: 0.003 }),
    perfil([p(1302, 656), p(1552, 656), p(1552, 676, 0.006), p(1316, 676, 0.01)], -0.056, 0.056, { bisel: 0.004 })
  );
  t.por(QUADRO, "borracha", perfil([p(1217, 570, 0.003), p(1266, 631, 0.05), p(1288, 637, 0.03), p(1562, 637), p(1562, 642), p(1284, 642, 0.03), p(1261, 636, 0.05), p(1213, 575, 0.003)], -0.064, 0.064, { bisel: 0.001 }));
  t.por(QUADRO, "preto",
    // Base do guarda-lamas, que sobe da plataforma
    perfil([p(1546, 640), p(1546, 628, 0.01), p(1574, 622, 0.02), p(1590, 594, 0.02), p(1603, 600, 0.005), p(1590, 640)], -0.036, 0.036, { bisel: 0.006 }),
    guardaLamas(tras, 0.128, 22, 172, 0.066, 0.02),
    cil([...p(1617, 577), 0], [...p(1614, 566), 0], 0.009, 0.013),
    caixa([...p(1640, 633), 0.036], [0.05, 0.03, 0.022], 0.005),
    ...LADOS.map((s) => perfil([p(1600, 643, 0.004), p(1680, 645, 0.012), p(1680, 662, 0.012), p(1600, 660, 0.004)], s * 0.058 - 0.003, s * 0.058 + 0.003, { bisel: 0.001 })),
    descanso(p(1325, 672), p(1322, 716), -0.05),
    cabo([[...p(1204, 474), 0.018], [...p(1224, 510), 0.03], [...p(1232, 585), 0.05], [...p(1255, 625), 0.052]], 0.0065)
  );
  t.por(QUADRO, "metal", cil([...tras, -0.068], [...tras, 0.068], 0.0075, 0.0075, 6));
  t.por(QUADRO, "preto", mola([...p(1324, 678), -0.052], [...p(1323, 700), -0.075], 0.011, 5, 0.002));
  t.por(QUADRO, "amarelo", ...LADOS.map((s) => oval([...p(1640, 656), s * 0.063], 0.066, 0.011)));
  t.por(QUADRO, "lanterna",
    caixa([...p(1720, 603), 0], [0.024, 0.022, 0.04], 0.005, 0.7), caixa([...p(1702, 588), 0], [0.016, 0.004, 0.036], 0.0015, 0.75));

  // Forquilha, guarda-lamas da frente e refletores
  const perna = [p(1158, 572, 0.02), p(1184, 566, 0.01), p(1184, 600, 0.02), p(1172, 662, 0.018), p(1144, 662, 0.018), p(1146, 610, 0.03)];
  t.por(D, "preto",
    ...LADOS.map((s) => perfil(perna, s * 0.038 - 0.008, s * 0.038 + 0.008, { bisel: 0.004 })),
    perfil([p(1160, 552, 0.01), p(1186, 556, 0.01), p(1188, 588, 0.01), p(1150, 588, 0.02)], -0.044, 0.044, { bisel: 0.01 }),
    guardaLamas(frente, 0.121, -4, 122, 0.06, 0.018),
    cil([...frente, -0.05], [...frente, 0.05], 0.0085, 0.0085, 6),
    cil([...p(1189, 492), 0], [...p(1193, 474), 0], 0.029, 0.026),
    perfil([p(1180, 480, 0.004), p(1168, 462, 0.006), p(1172, 420, 0.01), p(1182, 402, 0.005), p(1189, 404, 0.005), p(1186, 440, 0.01), p(1196, 476, 0.004)], -0.014, 0.014)
  );
  t.por(D, "amarelo", ...LADOS.map((s) => oval([...p(1157, 632), s * 0.0465], 0.062, 0.02, 1.45)));
  t.por(D, "prata", caixa([p(1165, 519)[0], p(1165, 519)[1], 0], [0.008, 0.036, 0.034], 0.003, 0.25));

  // Coluna achatada, que alarga até à cabeça do guiador
  t.por(C, "quadro",
    perfil([p(1186, 476, 0.004), p(1210, 476, 0.004), p(1264, 118, 0.01), p(1274, 66, 0.008), p(1236, 44, 0.008), p(1222, 66, 0.008), p(1231, 78, 0.004), p(1227, 106, 0.004), p(1239, 118, 0.01)], -0.018, 0.018, { bisel: 0.006 }));
  t.por(C, "preto", cil([...p(1208, 462), -0.022], [...p(1208, 462), 0.022], 0.013), perfil([p(1205, 452), p(1217, 458, 0.004), p(1212, 472, 0.004), p(1203, 474)], -0.012, 0.012));
  const bar = p(1209, 36);
  t.por(C, "preto",
    cil([...bar, -0.215], [...bar, 0.215], 0.0125), perfil([p(1200, 26, 0.01), p(1240, 40, 0.006), p(1232, 66, 0.006), p(1202, 50, 0.01)], -0.024, 0.024, { bisel: 0.004 }),
    punho(bar, 0.095, 0.23, 0.0185), punho(bar, -0.095, -0.23, 0.0185),
    manete(bar, 0.078, 1), campainha(bar, 0.05), acelerador(bar, -0.075, -1),
    cabo([[bar[0] + 0.03, bar[1] - 0.006, 0.075], [...p(1192, 85), 0.06], [...p(1212, 130), 0.03], [...p(1231, 158), 0.008]])
  );
  t.por(C, "ecra", barra([...p(1270, 62), 0], [...p(1238, 43.5), 0], 0.004, 0.032, 0.0015));
  t.por(C, "farol", caixa([...p(1225, 92), 0], [0.01, 0.03, 0.024], 0.0045));
  t.por(C, "metal", ...[122, 134].flatMap((y) => LADOS.map((s) => cil([...p(1250 - (y - 122) * 0.14, y), s * 0.016], [...p(1250 - (y - 122) * 0.14, y), s * 0.0205], 0.004, 0.004, 8))));

  // Logótipo: círculo branco com hélice, seguido do nome
  const logo = {
    largura: 560,
    inicioTexto: 140,
    pintar(c) {
      c.beginPath();
      c.arc(64, 64, 58, 0, 7);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.lineWidth = 20;
      [0, 1, 2].forEach((i) => {
        const a = (i / 3) * Math.PI * 2;
        c.beginPath();
        c.moveTo(64, 64);
        c.lineTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
        c.stroke();
      });
      c.globalCompositeOperation = "source-over";
    }
  };
  LADOS.forEach((s) => t.letras(C, "GOODIS", [...p(1226, 270), s * 0.0186], 0.031, { direcao: eixo, lado: s, desenhar: logo }));

  return t.terminar().animar({ eixoDirecao: eixo, dobra: 101, R: 0.108 });
}

// ---------------------------------------------------------------------
//  XIAOMI 6
// ---------------------------------------------------------------------
function xiaomi() {
  const p = escala(1431, 730, 559, 1);
  const t = new Trotinete("xiaomi", materiais({ quadro: "#5c5e62", preto: "#2a2b2e", extra: { laranja: ["Mat_Acento_Laranja", "#dd4f1c", 0.5, 0], motor: ["Mat_Motor", "#54565a", 0.5, 0.3] } }));
  const frente = p(1692, 645);
  const tras = p(1170, 645);
  const dobradica = p(1650, 418);
  const eixo = vetor(p(1659, 440), p(1582, 76));
  criarEixos(t, { frente, tras, direcao: p(1672, 480), dobradica });

  t.roda(RF, frente, { R: 0.152, Ri: 0.112, largura: 0.062, matAro: "motor", matCentro: "motor" });
  t.roda(RT, tras, { R: 0.152, Ri: 0.112, largura: 0.062, tipo: "motor", matCentro: "motor" });
  t.por(RF, "metal", criarDisco([...frente, 0.036], 0.05));

  // Tubo contínuo: desce do pescoço, faz a plataforma e sobe atrás em arco
  t.por(QUADRO, "quadro",
    ...LADOS.map((s) => tubo([[...p(1660, 462), s * 0.014], [...p(1596, 604), s * 0.072, 0.09], [...p(1330, 608), s * 0.08, 0.13], [...p(1180, 527), s * 0.066]], 0.0125, { divisoes: 90 })),
    tubo([[...p(1180, 527), 0.066], [...p(1168, 522), 0.05, 0.03], [...p(1168, 522), -0.05, 0.03], [...p(1180, 527), -0.066]], 0.0125, { divisoes: 30 }),
    cil([...p(1656, 452), 0], [...p(1680, 510), 0], 0.031, 0.027),
    perfil([p(1650, 470), p(1660, 500), p(1604, 590, 0.03), p(1592, 588, 0.02)], -0.026, 0.026, { bisel: 0.006 })
  );
  t.por(QUADRO, "borracha",
    perfil([p(1601, 548, 0.004), p(1586, 584, 0.06), p(1558, 597, 0.04), p(1340, 597, 0.1), p(1196, 527, 0.004), p(1193, 533, 0.004), p(1336, 606, 0.1), p(1562, 606, 0.05), p(1594, 590, 0.06), p(1607, 552, 0.004)], -0.07, 0.07, { bisel: 0.002 }));
  t.por(QUADRO, "laranja",
    tubo([[...p(1582, 583.5), 0.045], [...p(1562, 595.6), 0.024, 0.03], [...p(1344, 595.6), 0.02, 0.09], [...p(1290, 570), 0.034]], 0.0016, { lados: 6 }),
    mola([...p(1270, 624), 0], [...p(1271, 588), 0], 0.019, 4, 0.0065));
  t.por(QUADRO, "preto",
    perfil([p(1326, 612), p(1553, 612), p(1552, 636, 0.01), p(1336, 640, 0.012)], -0.066, 0.066, { bisel: 0.005 }),
    cil([...p(1270, 626), 0], [...p(1271, 580), 0], 0.009),
    perfil([p(1322, 618, 0.012), p(1300, 616, 0.01), p(1256, 625, 0.01), p(1256, 642, 0.01), p(1312, 640, 0.012)], -0.05, 0.05, { bisel: 0.004 }),
    guardaLamas(tras, 0.17, 88, 192, 0.086, 0.034),
    ...LADOS.map((s) => perfil([p(1132, 566, 0.02), p(1150, 572, 0.02), p(1172, 634, 0.02), p(1160, 648, 0.01), p(1110, 600, 0.03)], s * 0.043 - 0.002, s * 0.043 + 0.002, { bisel: 0.001 })),
    perfil([p(1086, 573, 0.01), p(1140, 566, 0.02), p(1128, 584, 0.01), p(1086, 593, 0.01)], -0.03, 0.03, { bisel: 0.008 }),
    descanso(p(1488, 642), p(1497, 715), -0.055)
  );
  t.por(QUADRO, "lanterna", caixa([...p(1083, 582), 0], [0.008, 0.036, 0.046], 0.0035));
  LADOS.forEach((s) => {
    t.por(QUADRO, "quadro", perfil([p(1156, 645, 0.02), p(1158, 628, 0.02), p(1262, 618, 0.02), p(1280, 624, 0.02), p(1280, 640, 0.02), p(1172, 660, 0.02)], s * 0.05 - 0.005, s * 0.05 + 0.005, { bisel: 0.002 }));
    t.por(QUADRO, "ambar", oval([...p(1238, 636), s * 0.056], 0.105, 0.024, 0.09));
    t.por(QUADRO, "metal", cil([...tras, s * 0.054], [...tras, s * 0.06], 0.013));
  });

  // Forquilha com suspensão: coroa, hastes prateadas e bainhas
  const topoSusp = p(1684, 522);
  const cruz = vetor(p(1656, 452), p(1692, 560));
  t.por(D, "preto", cil([...p(1678, 506), 0], [...p(1684, 528), 0], 0.024), cil([...frente, -0.056], [...frente, 0.056], 0.009, 0.009, 6),
    guardaLamas(frente, 0.168, 50, 186, 0.084, 0.03),
    cil([...dobradica, 0], [...p(1657, 456), 0], 0.031, 0.031), caixa([...p(1696, 634), 0.048], [0.045, 0.05, 0.022], 0.008),
    perfil([p(1656, 445, 0.004), p(1672, 440, 0.006), p(1676, 400, 0.01), p(1666, 366, 0.005), p(1661, 372, 0.005), p(1664, 402, 0.01)], -0.013, 0.013));
  t.por(D, "quadro", caixa([...topoSusp, 0], [0.034, 0.026, 0.125], 0.009, -0.25));
  LADOS.forEach((s) => {
    t.por(D, "metal", cil([...topoSusp, s * 0.05], [...p(1694, 566), s * 0.05], 0.0095));
    t.por(D, "quadro", cil([...p(1692, 556), s * 0.05], [...p(1712, 648), s * 0.05], 0.0155), perfil([p(1704, 630, 0.01), p(1718, 652, 0.01), p(1690, 658, 0.01), p(1680, 644, 0.01)], s * 0.05 - 0.007, s * 0.05 + 0.007));
  });
  t.por(D, "laranja", cabo([[...p(1676, 505), 0.03], [...p(1664, 560), 0.045], [...p(1668, 600), 0.052], [...p(1690, 625), 0.052]]));
  t.por(D, "metal", caixa([...p(1690, 472), 0], [0.012, 0.074, 0.036], 0.005, 0.24));
  t.por(D, "farol", caixa([...p(1694, 471), 0], [0.01, 0.06, 0.026], 0.004, 0.24));

  // Coluna e cabeça em cunha com o ecrã
  t.por(C, "preto",
    perfil([p(1637, 424, 0.004), p(1671, 418, 0.004), p(1599, 78, 0.004), p(1613, 48, 0.004), p(1610, 20, 0.004), p(1548, 34, 0.004), p(1552, 52, 0.01), p(1566, 82, 0.01)], -0.021, 0.021, { bisel: 0.01 }),
    perfil([p(1549, 33, 0.004), p(1611, 20, 0.004), p(1613, 46, 0.006), p(1554, 52, 0.006)], -0.034, 0.034, { bisel: 0.004 }),
    cil([...p(1652, 424), -0.026], [...p(1652, 424), 0.026], 0.012));
  const bar = p(1584, 44);
  t.por(C, "preto", cil([...bar, -0.24], [...bar, 0.24], 0.0125), manete(bar, 0.115, 1), campainha(bar, 0.09), acelerador(bar, -0.115, -1));
  t.por(C, "motor", punho(bar, 0.135, 0.265, 0.0165), punho(bar, -0.135, -0.265, 0.0165));
  t.por(C, "laranja", cabo([[bar[0] + 0.03, bar[1] - 0.01, 0.105], [...p(1612, 78), 0.06], [...p(1594, 110), 0.028], [...p(1586, 140), 0.021]]), ...LADOS.map((s) => cil([...bar, s * 0.262], [...bar, s * 0.267], 0.011)));
  t.por(C, "ecra", barra([...p(1553, 32), 0], [...p(1607, 20.5), 0], 0.004, 0.058, 0.0015));
  LADOS.forEach((s) => t.letras(C, "xiaomi", [...entre(p(1654, 430), p(1582, 76), 0.4), s * 0.0216].filter((_, i) => i !== 2), 0.034, { cor: "#c9ccd0", fonte: "700 104px Arial", direcao: eixo, lado: s }));

  return t.terminar().animar({ eixoDirecao: [-cruz[0], -cruz[1]], dobra: 97, R: 0.152 });
}

// ---------------------------------------------------------------------
//  NAVEE G5 (sem foto de perfil: medidas da vista de cima e das de 3/4)
// ---------------------------------------------------------------------
function navee() {
  const t = new Trotinete("navee", materiais({ quadro: "#d3d5d8", preto: "#2a2b2f", extra: { vermelho: ["Mat_Vermelho", "#b3161c", 0.45, 0], punhos: ["Mat_Punhos_Cinza", "#8b8d90", 0.8, 0] } }));
  const frente = [0.46, 0.127];
  const tras = [-0.45, 0.127];
  const dobradica = [0.375, 0.515];
  const eixo = [-0.15, 0.989];
  const sobe = (d, avanco = 0) => [dobradica[0] + eixo[0] * d + avanco, dobradica[1] + eixo[1] * d];
  criarEixos(t, { frente, tras, direcao: [0.39, 0.42], dobradica });
  t.roda(RF, frente, { R: 0.127, Ri: 0.092, largura: 0.056 });
  t.roda(RT, tras, { R: 0.127, Ri: 0.09, largura: 0.056, tipo: "motor", nervuras: 5 });

  // Plataforma: caixa preta com laterais em alumínio
  t.por(QUADRO, "preto",
    perfil([[-0.3, 0.13, 0.006], [0.27, 0.122, 0.01], [0.292, 0.15, 0.006], [0.285, 0.2, 0.006], [-0.3, 0.2, 0.006]], -0.076, 0.076, { bisel: 0.006 }),
    // Aletas da frente e remate de trás
    ...[0.14, 0.153, 0.166, 0.179].map((y) => caixa([0.288, y, 0], [0.014, 0.006, 0.15], 0.002)),
    perfil([[-0.29, 0.135, 0.006], [-0.29, 0.212, 0.004], [-0.315, 0.232, 0.004], [-0.345, 0.226, 0.004], [-0.335, 0.15, 0.01]], -0.05, 0.05, { bisel: 0.005 }),
    ...LADOS.map((s) => perfil([[-0.28, 0.132, 0.006], [-0.28, 0.204, 0.006], [-0.31, 0.215, 0.006], [-0.35, 0.2, 0.01], [-0.35, 0.14, 0.01]], s * 0.066 - 0.012, s * 0.066 + 0.012, { bisel: 0.004 })),
    descanso([0.17, 0.125], [0.1, 0.108], -0.06)
  );
  t.por(QUADRO, "quadro", ...LADOS.map((s) => perfil([[-0.285, 0.146, 0.006], [0.262, 0.14, 0.006], [0.272, 0.15, 0.006], [0.272, 0.2, 0.004], [-0.285, 0.2, 0.004]], s * 0.081 - 0.005, s * 0.081 + 0.005, { bisel: 0.0025 })));
  t.por(QUADRO, "borracha", caixa([-0.01, 0.2015, 0], [0.55, 0.005, 0.146], 0.002), ...Array.from({ length: 13 }, (_, i) => caixa([-0.01, 0.2045, (i - 6) * 0.0112], [0.53, 0.002, 0.0055], 0.0008)));
  t.letras(QUADRO, "NAVEE", [0.0, 0.2066, 0], 0.044, { cor: "#d8232a", fonte: "900 104px Arial", lado: "cima", direcao: [-1, 0] });
  LADOS.forEach((s) => {
    t.letras(QUADRO, "NAVEE", [0.2, 0.181, s * 0.0864], 0.022, { cor: "#1c1d20", fonte: "900 104px Arial", lado: s, direcao: [s, 0] });
    t.por(QUADRO, "preto", ...[0, 1, 2].flatMap((i) => { const x = -0.1 - i * 0.021; return [barra([x, 0.17, s * 0.0862], [x - 0.01, 0.184, s * 0.0862], 0.006, 0.0012, 0.0005), barra([x, 0.17, s * 0.0862], [x - 0.01, 0.156, s * 0.0862], 0.006, 0.0012, 0.0005)]; }),
      oval([-0.2, 0.17, s * 0.0862], 0.07, 0.03, 0, 0.003));
    t.por(QUADRO, "ambar", oval([-0.2, 0.17, s * 0.0872], 0.058, 0.02));
  });

  // Pescoço em alumínio: cunha da plataforma até ao tubo da direção
  t.por(QUADRO, "quadro",
    perfil([[0.2, 0.2], [0.25, 0.235, 0.02], [0.345, 0.43, 0.012], [0.38, 0.475, 0.008], [0.4, 0.4, 0.008], [0.352, 0.35, 0.03], [0.292, 0.2]].map(([x, y, r = 0.002]) => [x, y, r]), -0.028, 0.028, { bisel: 0.005 }),
    cil([0.4, 0.392, 0], [0.383, 0.49, 0], 0.029, 0.028));
  t.por(QUADRO, "preto", perfil([[0.19, 0.202, 0.004], [0.232, 0.202, 0.004], [0.35, 0.44, 0.008], [0.375, 0.485, 0.006], [0.355, 0.487, 0.006], [0.325, 0.44, 0.01], [0.236, 0.25, 0.02]], -0.021, 0.021, { bisel: 0.004 }));
  t.por(QUADRO, "vermelho", ...LADOS.map((s) => oval([0.292, 0.274, s * 0.0288], 0.04, 0.022, 1.15)));

  // Suspensão e guarda-lamas de trás, facetado
  t.por(QUADRO, "preto",
    ...LADOS.flatMap((s) => [
      perfil([[-0.33, 0.185, 0.01], [-0.33, 0.145, 0.01], [-0.44, 0.105, 0.012], [-0.475, 0.115, 0.012], [-0.47, 0.142, 0.012], [-0.42, 0.16, 0.02]], s * 0.05 - 0.005, s * 0.05 + 0.005, { bisel: 0.002 }),
      barra([-0.45, 0.13, s * 0.05], [-0.415, 0.262, s * 0.045], 0.012, 0.006, 0.002),
      barra([-0.45, 0.13, s * 0.05], [-0.54, 0.25, s * 0.045], 0.012, 0.006, 0.002)
    ]),
    perfil([[-0.345, 0.232, 0.006], [-0.375, 0.262, 0.006], [-0.41, 0.292, 0.01], [-0.57, 0.287, 0.006], [-0.58, 0.262, 0.004], [-0.605, 0.19, 0.003], [-0.598, 0.186, 0.003], [-0.558, 0.25, 0.01], [-0.42, 0.262, 0.03], [-0.36, 0.215, 0.006]], -0.04, 0.04, { bisel: 0.007 }),
    cil([...tras, -0.06], [...tras, 0.06], 0.009, 0.009, 6), caixa([-0.43, 0.294, 0], [0.05, 0.008, 0.03], 0.003));
  t.por(QUADRO, "lanterna", caixa([-0.574, 0.275, 0], [0.012, 0.02, 0.066], 0.003));
  LADOS.forEach((s) => t.letras(QUADRO, "Damping Arm", [-0.392, 0.142, s * 0.0556], 0.013, { cor: "#d5d7da", fonte: "700 96px Arial", lado: s, direcao: [s, 0.3 * s] }));

  // Forquilha com capas facetadas e hastes à vista
  const perna = [[0.387, 0.345, 0.006], [0.43, 0.335, 0.006], [0.462, 0.27, 0.01], [0.482, 0.125, 0.008], [0.468, 0.098, 0.006], [0.44, 0.105, 0.006], [0.418, 0.24, 0.02]];
  t.por(D, "preto",
    ...LADOS.map((s) => perfil(perna, s * 0.056 - 0.012, s * 0.056 + 0.012, { bisel: 0.004 })),
    perfil([[0.36, 0.392, 0.006], [0.42, 0.392, 0.006], [0.45, 0.352, 0.006], [0.43, 0.335, 0.006], [0.375, 0.345, 0.006]], -0.07, 0.07, { bisel: 0.006 }),
    // Guarda-lamas em bico
    perfil([[0.335, 0.2, 0.004], [0.36, 0.262, 0.02], [0.43, 0.295, 0.02], [0.52, 0.285, 0.01], [0.585, 0.245, 0.003], [0.58, 0.24, 0.003], [0.51, 0.268, 0.02], [0.43, 0.272, 0.03], [0.375, 0.25, 0.03], [0.342, 0.196, 0.004]], -0.037, 0.037, { bisel: 0.004 }),
    cil([...frente, -0.07], [...frente, 0.07], 0.009, 0.009, 6),
    cil([0.384, 0.488, 0], [0.378, 0.52, 0], 0.031, 0.029),
    perfil([[0.392, 0.5, 0.004], [0.412, 0.505, 0.004], [0.404, 0.56, 0.01], [0.392, 0.615, 0.004], [0.384, 0.61, 0.004], [0.388, 0.56, 0.01]], -0.016, 0.016));
  t.por(D, "metal", ...LADOS.map((s) => cil([0.396, 0.4, s * 0.05], [0.43, 0.3, s * 0.05], 0.009)));
  t.por(D, "preto", cil([0.41, 0.43, 0], [0.424, 0.432, 0], 0.017));
  LADOS.forEach((s) => t.letras(D, "suspension", [0.455, 0.19, s * 0.0686], 0.013, { cor: "#d5d7da", fonte: "700 96px Arial", lado: s, direcao: [-0.13, 1] }));

  // Coluna redonda e bloco G5 que alarga até ao guiador
  t.por(C, "preto",
    cil([...sobe(-0.005), 0], [...sobe(0.05), 0], 0.027, 0.025), cil([...sobe(0.02), -0.03], [...sobe(0.02), 0.03], 0.009),
    cil([...sobe(0.03), 0], [...sobe(0.5), 0], 0.02),
    perfil([[...sobe(0.44, -0.02), 0.004], [...sobe(0.44, 0.02), 0.004], [...sobe(0.64, 0.035), 0.004], [...sobe(0.655, -0.03), 0.004]], -0.021, 0.021, { bisel: 0.005 }));
  const bar = sobe(0.67, 0.012);
  t.por(C, "preto",
    cil([...bar, -0.25], [...bar, 0.25], 0.0125), caixa([...bar, 0], [0.05, 0.036, 0.06], 0.008),
    caixa([bar[0] - 0.004, bar[1] + 0.036, 0], [0.066, 0.016, 0.12], 0.006, 0.42), caixa([bar[0] + 0.01, bar[1] + 0.02, 0], [0.03, 0.03, 0.05], 0.006),
    manete(bar, 0.125, 1), campainha(bar, 0.1), acelerador(bar, -0.125, -1),
    caixa([...sobe(0.6, 0.044), 0], [0.026, 0.036, 0.034], 0.005));
  t.por(C, "ecra", caixa([bar[0] - 0.0075, bar[1] + 0.0445, 0], [0.056, 0.003, 0.108], 0.001, 0.42));
  t.por(C, "farol", caixa([...sobe(0.603, 0.058), 0], [0.006, 0.024, 0.026], 0.0025));
  t.por(C, "metal", caixa([...sobe(0.565, 0.038), 0], [0.018, 0.026, 0.026], 0.003));
  t.por(C, "punhos", punho(bar, 0.145, 0.275, 0.0168), punho(bar, -0.145, -0.275, 0.0168));
  t.por(C, "vermelho", cabo([[bar[0] + 0.03, bar[1] - 0.008, 0.11], [bar[0] + 0.085, bar[1] - 0.05, 0.06], [...sobe(0.5, 0.085), 0.035], [...sobe(0.39, 0.02), 0.008]]));
  t.por(D, "vermelho", cabo([[...sobe(-0.005, 0.026), 0.012], [...sobe(-0.04, 0.056), 0.022], [0.43, 0.42, 0.03], [0.425, 0.33, 0.035]]));
  LADOS.forEach((s) => {
    t.letras(C, "NAVEE", [...sobe(0.28), s * 0.0207], 0.03, { cor: "#d9dbde", fonte: "900 104px Arial", direcao: eixo, lado: s });
    t.letras(C, "G5", [...sobe(0.585, 0.006), s * 0.0216], 0.024, { cor: "#d9dbde", fonte: "900 104px Arial", direcao: eixo, lado: s });
  });

  return t.terminar().animar({ eixoDirecao: eixo, dobra: 96, R: 0.127 });
}

// ---------------------------------------------------------------------
//  KUKIRIN G2 Pro (sem foto de perfil: medidas das vistas de 3/4)
// ---------------------------------------------------------------------
function kukirin() {
  const t = new Trotinete("kukirin", materiais({ quadro: "#27282b", preto: "#1f2023", extra: { laranja: ["Mat_Acento_Laranja", "#ef7a17", 0.42, 0.15], assento: ["Mat_Assento", "#242427", 0.5, 0] } }));
  const frente = [0.455, 0.115];
  const tras = [-0.44, 0.115];
  const dobradica = [0.35, 0.53];
  const eixo = [-0.15, 0.989];
  const sobe = (d, avanco = 0) => [dobradica[0] + eixo[0] * d + avanco, dobradica[1] + eixo[1] * d];
  criarEixos(t, { frente, tras, direcao: [0.365, 0.44], dobradica });
  t.grupo("Pivo_Assento", [-0.2, 0.225]);
  t.roda(RF, frente, { R: 0.115, Ri: 0.07, largura: 0.07, rasto: "terra" });
  t.roda(RT, tras, { R: 0.115, Ri: 0.07, largura: 0.07, rasto: "terra", tipo: "motor" });
  t.por(RF, "metal", criarDisco([...frente, 0.042], 0.056));
  t.por(RT, "metal", criarDisco([...tras, 0.042], 0.056));

  // Plataforma com lateral chanfrada e cantoneiras laranja
  t.por(QUADRO, "quadro", perfil([[-0.25, 0.15, 0.008], [0.225, 0.15, 0.008], [0.25, 0.175, 0.006], [0.245, 0.222, 0.004], [-0.25, 0.222, 0.004]], -0.09, 0.09, { bisel: 0.01 }));
  t.por(QUADRO, "borracha", caixa([0, 0.2235, 0], [0.47, 0.005, 0.15], 0.002), ...[-0.15, -0.075, 0, 0.075, 0.15].map((x) => caixa([x, 0.2265, 0], [0.06, 0.002, 0.14], 0.001)));
  t.letras(QUADRO, "", [-0.02, 0.2288, 0], 0.11, {
    cor: "#ef7a17", lado: "cima", direcao: [1, 0],
    desenhar: { largura: 330, pintar(c) { c.lineWidth = 11; [[10, 20, 120, 52, 320, 52], [10, 108, 120, 76, 320, 76], [60, 8, 150, 34, 250, 34], [60, 120, 150, 94, 250, 94]].forEach(([a, b, d, e, f, g]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.stroke(); }); } }
  });
  LADOS.forEach((s) => {
    t.por(QUADRO, "laranja",
      perfil([[0.255, 0.222, 0.004], [0.2, 0.222, 0.004], [0.225, 0.152, 0.004], [0.26, 0.165, 0.004]], s * 0.088 - 0.005, s * 0.088 + 0.005, { bisel: 0.001, furos: [[[0.246, 0.212], [0.222, 0.212], [0.235, 0.178], [0.248, 0.18]]] }),
      perfil([[-0.235, 0.198, 0.01], [-0.235, 0.168, 0.01], [-0.42, 0.098, 0.012], [-0.462, 0.1, 0.012], [-0.462, 0.128, 0.012], [-0.4, 0.142, 0.02], [-0.3, 0.198, 0.02]], s * 0.063 - 0.007, s * 0.063 + 0.007, { bisel: 0.002 }));
    t.por(D, "laranja", perfil([[0.265, 0.232, 0.012], [0.262, 0.198, 0.012], [0.42, 0.1, 0.014], [0.468, 0.094, 0.012], [0.474, 0.122, 0.012], [0.43, 0.136, 0.02], [0.31, 0.236, 0.02]], s * 0.06 - 0.007, s * 0.06 + 0.007, { bisel: 0.002 }));
    t.por(QUADRO, "ambar", caixa([-0.2, 0.19, s * 0.091], [0.07, 0.022, 0.004], 0.0015));
    t.por(D, "metal", cil([...frente, s * 0.064], [...frente, s * 0.08], 0.012, 0.012, 6));
    t.por(QUADRO, "metal", cil([...tras, s * 0.066], [...tras, s * 0.082], 0.012, 0.012, 6));

    // Pescoço: duas chapas recortadas
    t.por(QUADRO, "preto", perfil([[0.13, 0.222, 0.004], [0.2, 0.3, 0.02], [0.3, 0.462, 0.02], [0.345, 0.492, 0.008], [0.392, 0.485, 0.008], [0.398, 0.41, 0.008], [0.35, 0.4, 0.02], [0.262, 0.222, 0.004]], s * 0.036 - 0.003, s * 0.036 + 0.003,
      { bisel: 0.001, furos: [[[0.18, 0.238], [0.24, 0.238], [0.262, 0.285], [0.222, 0.3]], [[0.232, 0.316], [0.27, 0.302], [0.292, 0.35], [0.262, 0.366]], [[0.272, 0.382], [0.3, 0.366], [0.322, 0.41], [0.302, 0.43]]] }));
  });
  t.por(QUADRO, "preto",
    cil([0.372, 0.4, 0], [0.352, 0.505, 0], 0.031, 0.03), barra([0.25, 0.222, 0], [0.352, 0.44, 0], 0.012, 0.07, 0.003),
    guardaLamas(tras, 0.137, 50, 168, 0.094, 0.026, 0.004),
    perfil([[-0.545, 0.215, 0.006], [-0.568, 0.205, 0.006], [-0.588, 0.12, 0.003], [-0.58, 0.116, 0.003], [-0.562, 0.17, 0.02]], -0.045, 0.045, { bisel: 0.003 }),
    // Apoio de pé traseiro, levantado
    ...LADOS.map((s) => perfil([[-0.225, 0.222], [-0.268, 0.222, 0.01], [-0.3, 0.24, 0.02], [-0.37, 0.312, 0.006], [-0.355, 0.32, 0.006], [-0.285, 0.3, 0.03], [-0.24, 0.25, 0.02]], s * 0.045 - 0.004, s * 0.045 + 0.004)),
    perfil([[-0.24, 0.25, 0.01], [-0.285, 0.302, 0.03], [-0.358, 0.322, 0.004], [-0.362, 0.316, 0.004], [-0.288, 0.294, 0.03], [-0.246, 0.246, 0.01]], -0.055, 0.055, { bisel: 0.0015 }),
    mola([-0.315, 0.165, 0], [-0.285, 0.265, 0], 0.017, 6, 0.0045),
    descanso([0.16, 0.148], [0.13, 0.004], -0.075),
    cabo([[0.33, 0.512, 0.02], [0.25, 0.42, 0.045], [0.16, 0.28, 0.06], [0.1, 0.23, 0.07]], 0.006));
  t.por(QUADRO, "lanterna", caixa([-0.572, 0.198, 0], [0.01, 0.026, 0.055], 0.003, 0.25));

  // Direção: mola, guarda-lamas, farol redondo e dobradiça
  t.por(D, "preto",
    mola([0.335, 0.2, 0], [0.352, 0.34, 0], 0.02, 7, 0.0048), cil([0.335, 0.2, 0], [0.36, 0.41, 0], 0.011),
    barra([0.29, 0.222, 0], [0.372, 0.41, 0], 0.03, 0.055, 0.006),
    guardaLamas(frente, 0.133, 46, 160, 0.09, 0.024, 0.004), barra([0.37, 0.3, 0], [0.42, 0.24, 0], 0.012, 0.03, 0.003),
    cil([0.353, 0.5, 0], [0.349, 0.535, 0], 0.034, 0.031),
    perfil([[0.37, 0.5, 0.004], [0.388, 0.508, 0.004], [0.382, 0.57, 0.01], [0.366, 0.632, 0.005], [0.357, 0.628, 0.005], [0.364, 0.565, 0.01]], -0.018, 0.018),
    cil([0.39, 0.452, 0], [0.424, 0.452, 0], 0.022, 0.034), cil([0.424, 0.452, 0], [0.45, 0.452, 0], 0.036), ...[0.428, 0.436, 0.444].map((x) => cil([x, 0.452, 0], [x + 0.003, 0.452, 0], 0.038)));
  t.por(D, "farol", cil([0.449, 0.452, 0], [0.4525, 0.452, 0], 0.031), ...[0, 1, 2, 3].map((i) => esfera([0.452, 0.452 + Math.sin(i * 1.571 + 0.78) * 0.015, Math.cos(i * 1.571 + 0.78) * 0.015], 0.008)));
  t.por(D, "preto", cabo([[0.41, 0.43, 0.02], [0.425, 0.34, 0.05], [0.44, 0.24, 0.056], [0.44, 0.17, 0.05]], 0.0035));

  // Coluna telescópica com abraçadeira laranja
  t.por(C, "quadro", barra([...sobe(0.0), 0], [...sobe(0.5), 0], 0.044, 0.04, 0.012));
  t.por(C, "preto", barra([...sobe(-0.01), 0], [...sobe(0.06), 0], 0.056, 0.05, 0.01), cil([...sobe(0.02), -0.032], [...sobe(0.02), 0.032], 0.01), cil([...sobe(0.49), 0], [...sobe(0.68), 0], 0.016));
  t.por(C, "laranja", cil([...sobe(0.495), 0], [...sobe(0.515), 0], 0.027), caixa([...sobe(0.505, -0.03), 0.01], [0.03, 0.014, 0.018], 0.004), tubo([[...sobe(0.64, -0.018), 0], [...sobe(0.625, -0.045), 0, 0.01], [...sobe(0.585, -0.042), 0, 0.012], [...sobe(0.58, -0.022), 0]], 0.0055, { lados: 8 }));
  const bar = sobe(0.69, 0.006);
  const ponta = [bar[0] - 0.035, bar[1] + 0.022];
  t.por(C, "preto",
    caixa([...bar, 0], [0.05, 0.05, 0.055], 0.01),
    tubo([[...ponta, -0.3], [...ponta, -0.15, 0.05], [...bar, -0.06, 0.05], [...bar, 0.06, 0.05], [...ponta, 0.15, 0.05], [...ponta, 0.3]], 0.0125, { divisoes: 70 }),
    punho(ponta, 0.18, 0.31, 0.0175), punho(ponta, -0.18, -0.31, 0.0175),
    manete(ponta, 0.155, 1, 0.12), manete(ponta, -0.155, -1, 0.12), acelerador(ponta, -0.13, -1), acelerador(ponta, 0.13, 1),
    caixa([bar[0] + 0.005, bar[1] + 0.035, 0], [0.03, 0.04, 0.04], 0.006),
    // Ecrã com os cantos cortados
    (() => { const g = perfil([[-0.062, -0.022], [-0.045, -0.042], [0.045, -0.042], [0.062, -0.022], [0.062, 0.02], [0.042, 0.042], [-0.042, 0.042], [-0.062, 0.02]], -0.011, 0.011, { bisel: 0.003 }); g.rotateY(Math.PI / 2); g.rotateZ(Math.PI / 2 + 0.35); g.translate(bar[0] - 0.004, bar[1] + 0.062, 0); return g; })(),
    cabo([[bar[0] + 0.02, bar[1], 0.11], [bar[0] + 0.06, bar[1] - 0.07, 0.03], [...sobe(0.47, 0.02), 0.012]], 0.004),
    cabo([[bar[0] + 0.02, bar[1], -0.11], [bar[0] + 0.055, bar[1] - 0.08, -0.03], [...sobe(0.45, 0.02), -0.012]], 0.004));
  t.por(C, "ecra", caixa([bar[0] - 0.0082, bar[1] + 0.0728, 0], [0.066, 0.003, 0.1], 0.001, 0.35));
  LADOS.forEach((s) => t.letras(C, "KuKirin G2 Pro", [...sobe(0.33), s * 0.0206], 0.026, { cor: "#e4e5e7", fonte: "800 96px Arial", direcao: [-eixo[0], -eixo[1]], lado: s }));

  // Assento: suporte recortado, espigão com fole e selim
  const A = "Pivo_Assento";
  LADOS.forEach((s) => t.por(A, "preto", perfil([[-0.235, 0.226, 0.004], [-0.165, 0.226, 0.004], [-0.17, 0.4, 0.006], [-0.195, 0.445, 0.006], [-0.235, 0.462, 0.006], [-0.235, 0.39, 0.004]], s * 0.03 - 0.0025, s * 0.03 + 0.0025,
    { bisel: 0.0008, furos: [0.245, 0.292, 0.339].map((y) => [[-0.222, y], [-0.18, y + 0.014], [-0.18, y + 0.036], [-0.222, y + 0.022]]) })));
  const espigao = [-0.212, 0.4];
  t.por(A, "preto", caixa([-0.2, 0.231, 0], [0.1, 0.008, 0.1], 0.002), caixa([-0.205, 0.42, 0], [0.05, 0.06, 0.054], 0.006), cil([...espigao, 0], [-0.212, 0.6, 0], 0.0145),
    ...[0, 1, 2, 3, 4, 5].map((i) => cil([-0.212, 0.575 + i * 0.011, 0], [-0.212, 0.582 + i * 0.011, 0], 0.021)),
    cil([-0.212, 0.63, 0], [-0.212, 0.665, 0], 0.013), caixa([-0.212, 0.662, 0], [0.06, 0.02, 0.045], 0.006),
    ...LADOS.map((s) => tubo([[-0.12, 0.688, s * 0.012], [-0.2, 0.668, s * 0.03, 0.02], [-0.275, 0.672, s * 0.055, 0.02], [-0.3, 0.7, s * 0.055]], 0.0035, { lados: 8 })));
  t.por(A, "laranja", cil([-0.212, 0.462, 0], [-0.212, 0.482, 0], 0.024), caixa([-0.18, 0.472, 0.012], [0.036, 0.013, 0.016], 0.004));
  t.por(A, "assento", criarSelim([-0.205, 0.728]));

  return t.terminar().animar({ eixoDirecao: eixo, dobra: 86, R: 0.115, extraDobra: { Pivo_Assento: 78 } });
}

// Selim: esfera esticada, estreita à frente e larga atrás
function criarSelim([x, y]) {
  const geo = new THREE.SphereGeometry(1, 40, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const largura = 0.05 + 0.05 * THREE.MathUtils.smoothstep(-px, -0.5, 0.75);
    const py = pos.getY(i);
    pos.setXYZ(i,
      x + Math.sign(px) * Math.abs(px) ** 0.85 * 0.138,
      y + py * (py > 0 ? 0.034 : 0.03) + 0.014 * px * px,
      Math.sign(pos.getZ(i)) * Math.abs(pos.getZ(i)) ** 0.8 * largura);
  }
  geo.computeVertexNormals();
  return geo;
}

export const MODELOS = { segway, ausom, goodis, xiaomi, navee, kukirin };

export function exportar(nome) {
  const t = MODELOS[nome]();
  return new GLTFExporter().parseAsync(t.raiz, { binary: true, animations: t.animacoes });
}
