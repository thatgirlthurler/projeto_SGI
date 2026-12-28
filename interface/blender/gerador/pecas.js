import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

// =====================================================================
//  PEÇAS PARA CONSTRUIR AS TROTINETES
//  Unidades em metros. X = frente, Y = cima, Z = lados.
//  Todas as peças são criadas já na posição final da trotinete aberta;
//  a classe Trotinete trata de as passar para o eixo do seu grupo.
// =====================================================================
const V = (p) => new THREE.Vector3(p[0], p[1], p[2] || 0);
const CIMA = new THREE.Vector3(0, 1, 0);
export const LADOS = [-1, 1];

// Converte pixels de uma foto de perfil em metros (sentido: -1 se a
// trotinete da foto está virada para a esquerda)
export function escala(centroX, chaoY, pixelsPorMetro, sentido) {
  return (px, py, ...resto) => [((px - centroX) / pixelsPorMetro) * sentido, (chaoY - py) / pixelsPorMetro, ...resto];
}

// Ponto entre a e b (t = 0..1)
export const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t];

// ---------- Formas básicas ----------
export function cil(a, b, r1, r2 = r1, lados = 24) {
  const pa = V(a);
  const dir = V(b).sub(pa);
  const geo = new THREE.CylinderGeometry(r2, r1, dir.length(), lados);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, dir.clone().normalize()));
  geo.translate(...pa.addScaledVector(dir, 0.5).toArray());
  return geo;
}

export function caixa([x, y, z = 0], [l, a, p], raio = 0.004, angulo = 0) {
  const geo = new RoundedBoxGeometry(l, a, p, 3, Math.min(raio, l / 2.01, a / 2.01, p / 2.01));
  geo.rotateZ(angulo);
  geo.translate(x, y, z);
  return geo;
}

// Barra de secção retangular entre dois pontos do plano XY
export function barra(a, b, altura, largura, raio = 0.005) {
  const m = entre(a, b, 0.5);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return caixa(m, [Math.hypot(dx, dy), altura, largura], raio, Math.atan2(dy, dx));
}

export function esfera([x, y, z = 0], r, escalaXYZ = [1, 1, 1]) {
  const geo = new THREE.SphereGeometry(r, 24, 16);
  geo.scale(...escalaXYZ);
  geo.translate(x, y, z);
  return geo;
}

// Linha com cantos arredondados: cada ponto é [x, y, z, raio]
function linhaArredondada(pontos) {
  const caminho = new THREE.CurvePath();
  let anterior = V(pontos[0]);
  for (let i = 1; i < pontos.length; i++) {
    const p = V(pontos[i]);
    const raio = pontos[i][3] || 0;
    if (i === pontos.length - 1 || !raio) {
      caminho.add(new THREE.LineCurve3(anterior, p));
      anterior = p;
      continue;
    }
    const seguinte = V(pontos[i + 1]);
    const antes = p.clone().add(anterior.clone().sub(p).setLength(Math.min(raio, anterior.distanceTo(p) * 0.49)));
    const depois = p.clone().add(seguinte.clone().sub(p).setLength(Math.min(raio, seguinte.distanceTo(p) * 0.49)));
    caminho.add(new THREE.LineCurve3(anterior, antes));
    caminho.add(new THREE.QuadraticBezierCurve3(antes, p, depois));
    anterior = depois;
  }
  return caminho;
}

export function tubo(pontos, raio, { divisoes = 48, lados = 14 } = {}) {
  const curva = linhaArredondada(pontos);
  const pontas = [pontos[0], pontos[pontos.length - 1]].map((p) => esfera(p, raio * 0.99));
  return juntar([new THREE.TubeGeometry(curva, divisoes, raio, lados), ...pontas]);
}

// Cabo: curva suave que passa por todos os pontos
export function cabo(pontos, raio = 0.0028) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map(V)), 40, raio, 8);
}

function contorno(pontos, Classe = THREE.Shape) {
  const forma = new Classe();
  const n = pontos.length;
  pontos.forEach(([x, y, raio = 0], i) => {
    const p = new THREE.Vector2(x, y);
    const a = new THREE.Vector2(...pontos[(i + n - 1) % n]);
    const b = new THREE.Vector2(...pontos[(i + 1) % n]);
    const antes = p.clone().add(a.sub(p).setLength(Math.min(raio, a.length() * 0.49)));
    const depois = p.clone().add(b.sub(p).setLength(Math.min(raio, b.length() * 0.49)));
    if (i === 0) forma.moveTo(antes.x, antes.y);
    else forma.lineTo(antes.x, antes.y);
    if (raio) forma.quadraticCurveTo(p.x, p.y, depois.x, depois.y);
  });
  forma.closePath();
  return forma;
}

// Silhueta de perfil (pontos [x, y, raio do canto]) com espessura em Z
export function perfil(pontos, z0, z1, { bisel = 0.003, furos = [], curvas = 8 } = {}) {
  const forma = contorno(pontos.map(([x, y, r]) => [x, y, r || 0]));
  forma.holes = furos.map((f) => contorno(f, THREE.Path));
  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: Math.max(z1 - z0 - 2 * bisel, 0.0002),
    bevelEnabled: bisel > 0,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelOffset: -bisel,
    bevelSegments: 2,
    curveSegments: curvas
  });
  geo.translate(0, 0, z0 + bisel);
  return toCreasedNormals(geo, 0.6);
}

// Sólido de revolução à volta do eixo Z; pontos [raio, z]
export function torno([x, y, z = 0], pontos, { a0 = 0, a1 = Math.PI * 2, divisoes = 64, vinco = 0.6 } = {}) {
  let geo = new THREE.LatheGeometry(pontos.map(([r, h]) => new THREE.Vector2(r, h)), divisoes, a0 + Math.PI / 2, a1 - a0);
  geo.rotateX(Math.PI / 2);
  geo = toCreasedNormals(geo, vinco);
  geo.translate(x, y, z);
  return geo;
}

export function juntar(geos) {
  return mergeGeometries(
    geos.map((g) => {
      const n = g.index ? g.toNonIndexed() : g.clone();
      Object.keys(n.attributes).forEach((k) => {
        if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
      });
      return n;
    })
  );
}

const graus = (g) => (g * Math.PI) / 180;

// ---------- Guarda-lamas: arco à volta da roda (ângulos em graus) ----------
export function guardaLamas(centro, raio, a0, a1, largura, aba = 0.02, espessura = 0.003) {
  const w = largura / 2;
  const fora = [[raio - aba, -w], [raio - aba * 0.35, -w], [raio - 0.004, -w * 0.72], [raio, -w * 0.3], [raio, w * 0.3], [raio - 0.004, w * 0.72], [raio - aba * 0.35, w], [raio - aba, w]];
  const dentro = fora.map(([r, z]) => [r - espessura, z * (1 - espessura / w)]).reverse();
  return torno(centro, [...fora, ...dentro, fora[0]], { a0: graus(a0), a1: graus(a1), divisoes: 40, vinco: 0.9 });
}

// ---------- Rodas ----------
function criarPneu(c, R, Ri, largura, rasto) {
  const rc = (R + Ri) / 2;
  const h = (R - Ri) / 2;
  const pontos = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const potencia = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    pontos.push([rc + h * potencia(Math.cos(a), 0.8), (largura / 2) * potencia(Math.sin(a), 0.7)]);
  }
  const geos = [torno(c, pontos, { divisoes: 72, vinco: 1.2 })];

  // Rasto: blocos altos (terra) ou tiras finas inclinadas (estrada)
  const terra = rasto === "terra";
  const n = terra ? 30 : 44;
  for (let i = 0; i < n; i++) {
    const filas = terra ? [-0.36, 0, 0.36] : [-0.2, 0.2];
    filas.forEach((f, j) => {
      const bloco = terra
        ? new THREE.BoxGeometry(0.008, ((Math.PI * 2 * R) / n) * 0.62, largura * 0.26)
        : new THREE.BoxGeometry(0.0016, 0.004, largura * 0.26);
      const lateral = Math.sign(f);
      bloco.rotateX(terra ? lateral * 0.25 : lateral * 0.7);
      bloco.rotateY(-lateral * (terra ? 0.32 : 0.16));
      bloco.translate(R - (terra ? 0.001 : 0.0006) - Math.abs(f) ** 2 * h * (terra ? 0.75 : 0.8), 0, f * largura);
      bloco.rotateZ(((i + (j % 2) * 0.5) / n) * Math.PI * 2);
      bloco.translate(c[0], c[1], 0);
      geos.push(bloco);
    });
  }
  return juntar(geos);
}

function criarAro(c, Ri, largura) {
  const w = largura * 0.4;
  return torno(c, [[Ri - 0.013, -w * 0.8], [Ri - 0.002, -w], [Ri + 0.003, -w], [Ri + 0.003, w], [Ri - 0.002, w], [Ri - 0.013, w * 0.8], [Ri - 0.013, -w * 0.8]]);
}

// Tampa do motor no cubo: disco cheio com degraus, nervuras e parafusos
function criarMotor(c, Ri, largura, { nervuras = 0 } = {}) {
  const w = largura * 0.4;
  const r = Ri - 0.004;
  const lado = (s) => [[r, s * w * 0.75], [r * 0.93, s * w * 0.9], [r * 0.9, s * w * 0.78], [r * 0.45, s * w * 1.0], [r * 0.4, s * w * 1.12], [0.0001, s * w * 1.12]];
  const geos = [torno(c, [...lado(-1).reverse(), ...lado(1)], { vinco: 0.3 })];
  LADOS.forEach((s) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const p = [c[0] + Math.cos(a) * r * 0.76, c[1] + Math.sin(a) * r * 0.76];
      geos.push(cil([...p, s * w * 0.7], [...p, s * w * 0.95], 0.0035, 0.0035, 8));
    }
    for (let i = 0; i < nervuras; i++) {
      const a = (i / nervuras) * Math.PI * 2;
      const ponto = (k) => [c[0] + Math.cos(a) * r * k, c[1] + Math.sin(a) * r * k, s * w * 0.88];
      geos.push(barra(ponto(0.42), ponto(0.88), 0.004, 0.004, 0.001));
    }
  });
  return juntar(geos);
}

// Cinco raios duplos, como nas jantes de liga leve
function criarRaios(c, Ri, largura) {
  const w = largura * 0.22;
  const geos = [cil([...c, -largura * 0.42], [...c, largura * 0.42], Ri * 0.3)];
  for (let i = 0; i < 5; i++) {
    LADOS.forEach((s) => {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      const p = (raio, desvio) => [c[0] + Math.cos(a + desvio * s) * raio, c[1] + Math.sin(a + desvio * s) * raio, 0];
      geos.push(barra(p(Ri * 0.2, 0.35), p(Ri - 0.008, 0.14), 0.0075, w * 2, 0.002));
    });
  }
  return juntar(geos);
}

export function criarDisco([x, y, z], R, nFuros = 18) {
  const forma = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2);
  const circulo = (cx, cy, r) => forma.holes.push(new THREE.Path().absarc(cx, cy, r, 0, Math.PI * 2, true));
  for (let i = 0; i < nFuros; i++) {
    const a = (i / nFuros) * Math.PI * 2;
    circulo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, R * 0.045);
    circulo(Math.cos(a + 0.12) * R * 0.76, Math.sin(a + 0.12) * R * 0.76, R * 0.045);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circulo(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, R * 0.17);
  }
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.002, bevelEnabled: false, curveSegments: 10 });
  geo.translate(x, y, z - 0.001);
  return geo;
}

export function mola(a, b, raio, voltas, fio = 0.003) {
  const eixo = V(b).sub(V(a));
  const pontos = [];
  for (let i = 0; i <= voltas * 14; i++) {
    const t = i / (voltas * 14);
    const ang = t * voltas * Math.PI * 2;
    pontos.push(new THREE.Vector3(Math.cos(ang) * raio, t * eixo.length(), Math.sin(ang) * raio));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), voltas * 14, fio, 6);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA, eixo.normalize()));
  geo.translate(...V(a).toArray());
  return geo;
}

// Refletor / autocolante oval na lateral, virado para ±Z
export function oval([x, y, z], comprimento, altura, angulo = 0, espessura = 0.004) {
  const geo = perfil(
    [[-comprimento / 2, -altura / 2, altura / 2], [comprimento / 2, -altura / 2, altura / 2], [comprimento / 2, altura / 2, altura / 2], [-comprimento / 2, altura / 2, altura / 2]],
    -espessura / 2,
    espessura / 2,
    { bisel: 0.001 }
  );
  geo.rotateZ(angulo);
  geo.translate(x, y, z);
  return geo;
}

// Ficheiros mais leves: normais em 16 bits e índices em 16 bits quando chegam
function compactar(geo) {
  const n = geo.attributes.normal;
  const v = new THREE.Vector3();
  const normais = new THREE.BufferAttribute(new Int16Array(n.count * 3), 3, true);
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(n, i);
    if (v.lengthSq() < 1e-6) v.set(0, 1, 0);
    v.normalize();
    normais.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute("normal", normais);
  if (n.count < 65535) geo.setIndex(new THREE.BufferAttribute(new Uint16Array(geo.index.array), 1));
  return geo;
}

// ---------- Trotinete: grupos, materiais e animações ----------
export class Trotinete {
  constructor(nome, materiais) {
    this.nome = nome;
    this.raiz = new THREE.Group();
    this.raiz.name = "Root_Trotinete";
    this.grupos = {};
    this.pecas = new Map();
    this.materiais = {};
    Object.entries(materiais).forEach(([chave, [nomeMat, color, roughness, metalness, extra]]) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
      mat.name = nomeMat;
      this.materiais[chave] = mat;
    });
    this.grupo("Chassis", [0, 0, 0]);
  }

  // Um grupo é um eixo de rotação: roda à volta do ponto dado
  grupo(nome, centro, pai) {
    const obj = new THREE.Group();
    obj.name = nome;
    const c = V(centro);
    const base = pai ? this.grupos[pai] : null;
    obj.position.copy(base ? c.clone().sub(base.centro) : c);
    (base ? base.obj : this.raiz).add(obj);
    this.grupos[nome] = { obj, centro: c };
  }

  por(grupo, material, ...geos) {
    const chave = `${grupo}|${material}`;
    if (!this.pecas.has(chave)) this.pecas.set(chave, []);
    this.pecas.get(chave).push(...geos.flat());
  }

  roda(grupo, c, { R, Ri, largura, rasto = "estrada", tipo = "raios", nervuras, matAro = "preto", matCentro = "preto" }) {
    this.por(grupo, "pneu", criarPneu(c, R, Ri, largura, rasto));
    this.por(grupo, matAro, criarAro(c, Ri, largura));
    this.por(grupo, matCentro, tipo === "motor" ? criarMotor(c, Ri, largura, { nervuras }) : criarRaios(c, Ri, largura));
  }

  // Letras: direcao = para onde se lê, no plano XY; lado = face virada para ±Z,
  // ou "cima" para a plataforma
  letras(grupo, texto, [x, y, z], altura, { cor = "#ffffff", fonte = "800 100px Arial", direcao = [1, 0], lado = 1, desenhar } = {}) {
    const tela = document.createElement("canvas");
    let c = tela.getContext("2d");
    c.font = fonte;
    const largura = desenhar ? desenhar.largura : Math.ceil(c.measureText(texto).width) + 12;
    tela.width = largura;
    tela.height = 128;
    c = tela.getContext("2d");
    c.fillStyle = cor;
    c.strokeStyle = cor;
    if (desenhar) desenhar.pintar(c);
    if (texto) {
      c.font = fonte;
      c.textBaseline = "middle";
      c.fillText(texto, desenhar ? desenhar.inicioTexto || 6 : 6, 68);
    }
    const mapa = new THREE.CanvasTexture(tela);
    mapa.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({ map: mapa, alphaTest: 0.3, roughness: 0.5 });
    mat.name = "Mat_Letras_" + (texto || "Simbolo").replace(/\W/g, "");

    const geo = new THREE.PlaneGeometry((altura * largura) / 128, altura);
    const angulo = Math.atan2(direcao[1], direcao[0]);
    if (lado === "cima") {
      geo.rotateX(-Math.PI / 2);
      geo.rotateY(angulo);
    } else {
      if (lado < 0) geo.rotateY(Math.PI);
      geo.rotateZ(lado < 0 ? angulo - Math.PI : angulo);
    }
    geo.translate(x, y, z);
    geo.translate(...this.grupos[grupo].centro.clone().negate().toArray());
    const malha = new THREE.Mesh(geo, mat);
    malha.name = mat.name + (lado === "cima" ? "" : lado < 0 ? "_Esq" : "_Dir");
    this.grupos[grupo].obj.add(malha);
  }

  terminar() {
    this.pecas.forEach((geos, chave) => {
      const [grupo, material] = chave.split("|");
      const { obj, centro } = this.grupos[grupo];
      let geo = juntar(geos);
      geo.deleteAttribute("uv");
      geo.translate(-centro.x, -centro.y, -centro.z);
      geo = compactar(mergeVertices(geo, 1e-5));
      const malha = new THREE.Mesh(geo, this.materiais[material]);
      malha.name = chave === "Chassis|quadro" ? "Plataforma_Corpo" : `${grupo.replace("Pivo_", "")}_${material[0].toUpperCase()}${material.slice(1)}`;
      obj.add(malha);
    });
    return this;
  }

  // eixoDirecao: vetor da coluna; dobra: graus que a coluna desce para trás
  animar({ eixoDirecao, dobra, R, extraDobra = {} }) {
    const Z = new THREE.Vector3(0, 0, 1);
    const eixo = V(eixoDirecao).normalize();
    const faixa = (no, tempos, eixoRot, angulos) =>
      new THREE.QuaternionKeyframeTrack(
        `${no}.quaternion`,
        tempos,
        angulos.flatMap((a) => new THREE.Quaternion().setFromAxisAngle(eixoRot, a).toArray())
      );
    const suave = (t) => t * t * (3 - 2 * t);
    const passos = (n, duracao) => Array.from({ length: n + 1 }, (_, i) => (i / n) * duracao);

    const tAvancar = passos(24, 2);
    const distancia = tAvancar.map((t) => suave(t / 2) * 0.62);
    const avancar = new THREE.AnimationClip("Avancar", 2, [
      new THREE.VectorKeyframeTrack("Root_Trotinete.position", tAvancar, distancia.flatMap((d) => [d, 0, 0])),
      ...["Pivo_Roda_Dianteira", "Pivo_Roda_Traseira"].map((r) => faixa(r, tAvancar, Z, distancia.map((d) => -d / R)))
    ]);

    const tVirar = passos(24, 3);
    const virar = new THREE.AnimationClip("Conduzir", 3, [
      faixa("Pivo_Direcao", tVirar, eixo, tVirar.map((t) => Math.sin((t / 3) * Math.PI * 2) * graus(28)))
    ]);

    const tDobrar = passos(16, 1.6);
    const dobrar = new THREE.AnimationClip("Dobrar", 1.6, [
      faixa("Pivo_Dobrar", tDobrar, Z, tDobrar.map((t) => suave(t / 1.6) * graus(dobra))),
      // Peças que têm de sair do caminho primeiro (o assento, por exemplo)
      ...Object.entries(extraDobra).map(([no, ang]) =>
        faixa(no, tDobrar, Z, tDobrar.map((t) => suave(Math.min(1, t / 0.9)) * graus(ang)))
      )
    ]);
    this.animacoes = [avancar, virar, dobrar];
    return this;
  }
}

// ---------- Guiador ----------
export function punho(c, z0, z1, r = 0.0155) {
  const s = Math.sign(z1 - z0);
  const comp = Math.abs(z1 - z0);
  const pontos = [[0.0001, 0]];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pontos.push([r * (i % 2 ? 1 : 0.95), t * comp * 0.9 * s]);
  }
  pontos.push([r * 1.1, comp * 0.91 * s], [r * 1.1, comp * 0.99 * s], [r * 0.95, comp * s], [0.0001, comp * s]);
  if (s < 0) pontos.reverse();
  return torno([c[0], c[1], z0], pontos, { divisoes: 20, vinco: 1 });
}

// Manete de travão: abraçadeira no guiador e alavanca para a frente
export function manete(c, z, s, comp = 0.11) {
  const [x, y] = c;
  return juntar([
    cil([x, y, z - 0.011], [x, y, z + 0.011], 0.018),
    caixa([x + 0.022, y - 0.004, z], [0.034, 0.016, 0.022], 0.005),
    tubo([[x + 0.036, y - 0.006, z], [x + 0.052, y - 0.012, z + s * 0.02, 0.02], [x + 0.048, y - 0.016, z + s * comp * 0.75, 0.03], [x + 0.058, y - 0.02, z + s * comp]], 0.0045, { lados: 8, divisoes: 24 })
  ]);
}

export function acelerador(c, z, s) {
  const [x, y] = c;
  return juntar([
    cil([x, y, z - 0.013], [x, y, z + 0.013], 0.021),
    caixa([x - 0.02, y - 0.014, z + s * 0.004], [0.02, 0.03, 0.014], 0.005, 0.5)
  ]);
}

export function campainha(c, z) {
  const [x, y] = c;
  return juntar([
    cil([x, y, z - 0.008], [x, y, z + 0.008], 0.018),
    cil([x, y + 0.014, z], [x, y + 0.036, z], 0.013, 0.015),
    esfera([x, y + 0.036, z], 0.015, [1, 0.5, 1])
  ]);
}

// Descanso lateral, visto de perfil
export function descanso(topo, base, z) {
  return juntar([
    caixa([topo[0], topo[1], z * 0.8], [0.045, 0.016, 0.03], 0.004),
    cil([topo[0], topo[1], z], [base[0], base[1] + 0.006, z + Math.sign(z) * 0.045], 0.007, 0.0055, 12),
    caixa([base[0] - 0.008, base[1] + 0.006, z + Math.sign(z) * 0.05], [0.036, 0.008, 0.016], 0.003)
  ]);
}
