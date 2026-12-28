import * as THREE from "three";

// =====================================================================
//  CENÁRIO DO VISUALIZADOR 3D: uma rua com três ambientes
//  A rua segue o eixo X, que é a direção para onde andam as trotinetes.
//  A trotinete fica na origem, no meio da faixa junto ao passeio.
//  Escala: a trotinete tem 1.6 unidades (cerca de 1,2 m).
//
//  Para afinar a luz basta mudar os valores de AMBIENTES:
//   ceu       -> cores do céu, do topo até ao horizonte
//   sol       -> luz principal (a única que faz sombras). À noite faz de
//                candeeiro
//   reflexos  -> força da luz do céu, que ilumina todos os lados
//   trotinete -> o mesmo, mas só na trotinete, para os quadros pretos se
//                destacarem do fundo
//   camara    -> luz suave que acompanha a câmara, para a trotinete
//                nunca ficar às escuras, seja qual for o ângulo
//   candeeiros, janelas, farol -> intensidade das luzes da rua
// =====================================================================
const AMBIENTES = {
  dia: {
    ceu: ["#3f8fdc", "#8fc4ee", "#e3f0f8"],
    solo: "#a3a39c",
    sol: { cor: "#fff3dc", forca: 3, posicao: [4, 8, 5] },
    astro: { cor: "#fffbe8", tamanho: 9 },
    reflexos: 1,
    trotinete: 2.4,
    camara: 1.2,
    candeeiros: 0,
    janelas: 0,
    farol: 0,
    estrelas: false
  },
  tarde: {
    ceu: ["#5a6aa6", "#d99a8c", "#ffd9ae"],
    solo: "#8a7f80",
    sol: { cor: "#ffbd85", forca: 3.2, posicao: [-7, 3.6, 4] },
    astro: { cor: "#ffd9a0", tamanho: 14 },
    reflexos: 1.1,
    trotinete: 3,
    camara: 1.3,
    candeeiros: 8,
    janelas: 0.5,
    farol: 25,
    estrelas: false
  },
  noite: {
    ceu: ["#060c1e", "#13224a", "#34507f"],
    solo: "#1c2333",
    sol: { cor: "#fff0dc", forca: 1.1, posicao: [-2.5, 7, -2] },
    astro: { cor: "#dfe8ff", tamanho: 5, posicao: [-7, 5, -4] },
    reflexos: 1.2,
    trotinete: 6,
    camara: 1.3,
    candeeiros: 22,
    janelas: 0.8,
    farol: 70,
    estrelas: true
  }
};

const COMPRIMENTO = 90; // da rua, em X
const PASSEIO_PERTO = -2; // lancil do lado da trotinete, em Z
const EIXO = 2; // linha tracejada
const PASSEIO_LONGE = 6;
const LARGURA_PASSEIO = 3;
const ALTURA_PASSEIO = 0.12;

// Números "aleatórios" sempre iguais, para a rua não mudar em cada visita
let semente = 7;
function acaso() {
  semente = (semente * 16807) % 2147483647;
  return semente / 2147483647;
}

function criarTela(largura, altura, desenhar) {
  const tela = document.createElement("canvas");
  tela.width = largura;
  tela.height = altura;
  desenhar(tela.getContext("2d"), largura, altura);
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

function repetir(textura, x, y) {
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(x, y);
  return textura;
}

// ---------- Chão: alcatrão, marcações e passeios ----------
function criarChao(rua) {
  const alcatrao = repetir(
    criarTela(256, 256, (c, l, a) => {
      c.fillStyle = "#86878a";
      c.fillRect(0, 0, l, a);
      for (let i = 0; i < 5000; i++) {
        const tom = 105 + acaso() * 60;
        c.fillStyle = `rgba(${tom},${tom},${tom},0.5)`;
        c.fillRect(acaso() * l, acaso() * a, 2, 2);
      }
    }),
    COMPRIMENTO / 3,
    (PASSEIO_LONGE - PASSEIO_PERTO) / 3
  );

  function plano(largura, profundidade, x, y, z, material) {
    const malha = new THREE.Mesh(new THREE.PlaneGeometry(largura, profundidade), material);
    malha.rotation.x = -Math.PI / 2;
    malha.position.set(x, y, z);
    malha.receiveShadow = true;
    rua.add(malha);
  }

  plano(
    COMPRIMENTO,
    PASSEIO_LONGE - PASSEIO_PERTO,
    0,
    0,
    EIXO,
    new THREE.MeshStandardMaterial({ map: alcatrao, roughness: 0.95 })
  );

  const tinta = new THREE.MeshStandardMaterial({ color: "#e9e9e4", roughness: 0.8 });
  for (let x = -COMPRIMENTO / 2; x < COMPRIMENTO / 2; x += 4) {
    plano(2, 0.14, x, 0.006, EIXO, tinta);
  }
  // Passadeira
  for (let z = PASSEIO_PERTO + 0.6; z < PASSEIO_LONGE - 0.3; z += 1.1) {
    plano(3, 0.55, -8.5, 0.007, z, tinta);
  }

  const calcada = repetir(
    criarTela(256, 256, (c, l, a) => {
      c.fillStyle = "#8d8a84";
      c.fillRect(0, 0, l, a);
      const lado = 32;
      for (let y = 0; y < a; y += lado) {
        for (let x = 0; x < l; x += lado) {
          const tom = 178 + acaso() * 34;
          c.fillStyle = `rgb(${tom},${tom - 4},${tom - 12})`;
          c.fillRect(x + 1, y + 1, lado - 2, lado - 2);
        }
      }
    }),
    COMPRIMENTO / 2,
    LARGURA_PASSEIO / 2
  );
  const matPasseio = new THREE.MeshStandardMaterial({ map: calcada, roughness: 0.95 });
  const matLancil = new THREE.MeshStandardMaterial({ color: "#c9c7c0", roughness: 0.9 });

  [
    { lancil: PASSEIO_PERTO, sentido: -1 },
    { lancil: PASSEIO_LONGE, sentido: 1 }
  ].forEach(({ lancil, sentido }) => {
    plano(
      COMPRIMENTO,
      LARGURA_PASSEIO,
      0,
      ALTURA_PASSEIO,
      lancil + (sentido * LARGURA_PASSEIO) / 2,
      matPasseio
    );
    const pedra = new THREE.Mesh(
      new THREE.BoxGeometry(COMPRIMENTO, ALTURA_PASSEIO + 0.01, 0.2),
      matLancil
    );
    pedra.position.set(0, ALTURA_PASSEIO / 2 + 0.005, lancil + sentido * 0.1);
    pedra.receiveShadow = true;
    rua.add(pedra);
  });
}

// ---------- Prédios ----------
const PAREDES = ["#f1ece0", "#e8c98f", "#c9dbe0", "#e3b7a0", "#dfe3d6", "#f3f1ec", "#b9cfc6"];
const TOLDOS = ["#003140", "#2fa588", "#D4AB7C", "#8c3b34"];

// Desenha a fachada duas vezes: as cores e, a preto, só as janelas com luz
function criarFachada(colunas, pisos, parede) {
  const px = 64;
  const largura = colunas * px;
  const altura = pisos * px * 1.6;
  const alturaPiso = altura / pisos;
  const toldo = TOLDOS[Math.floor(acaso() * TOLDOS.length)];
  const acesas = Array.from({ length: colunas * pisos }, () => acaso() < 0.4);
  const porta = Math.floor(acaso() * colunas);

  function desenhar(soLuz) {
    return (c) => {
      c.fillStyle = soLuz ? "#000" : parede;
      c.fillRect(0, 0, largura, altura);

      for (let p = 0; p < pisos; p++) {
        const topo = p * alturaPiso;
        const loja = p === pisos - 1;
        if (!soLuz) {
          c.fillStyle = "rgba(0,0,0,0.12)";
          c.fillRect(0, topo + alturaPiso - 4, largura, 3);
        }
        for (let i = 0; i < colunas; i++) {
          const x = i * px;
          const acesa = acesas[p * colunas + i];
          const ePorta = loja && i === porta;
          const jx = loja ? x + 6 : x + 16;
          const jl = loja ? px - 12 : px - 32;
          const jy = topo + (loja ? alturaPiso * 0.3 : alturaPiso * 0.24);
          const ja = loja ? alturaPiso * (ePorta ? 0.7 : 0.55) : alturaPiso * 0.52;

          if (soLuz) {
            if ((acesa || loja) && !ePorta) {
              c.fillStyle = loja ? "#e8b46a" : "#ffcf85";
              c.fillRect(jx, jy, jl, ja);
              c.fillStyle = "#000";
              c.fillRect(jx + jl / 2 - 1, jy, 2, ja);
            }
            continue;
          }
          c.fillStyle = "#fbfaf6";
          c.fillRect(jx - 4, jy - 4, jl + 8, ja + (ePorta ? 4 : 8));
          c.fillStyle = ePorta ? "#4a3a30" : "#4d6470";
          c.fillRect(jx, jy, jl, ja);
          c.fillStyle = "#fbfaf6";
          c.fillRect(jx + jl / 2 - 1, jy, 2, ja);
          if (!loja) {
            // varanda
            c.fillStyle = "#2b3238";
            c.fillRect(x + 8, jy + ja * 0.68, px - 16, 2);
            for (let g = x + 8; g <= x + px - 8; g += 5) c.fillRect(g, jy + ja * 0.68, 1, ja * 0.34);
          }
        }
        if (loja && !soLuz) {
          c.fillStyle = toldo;
          c.fillRect(0, topo + alturaPiso * 0.12, largura, alturaPiso * 0.13);
        }
      }
    };
  }

  return {
    cores: criarTela(largura, altura, desenhar(false)),
    luzes: criarTela(largura, altura, desenhar(true))
  };
}

function criarPredios(rua, matsJanelas) {
  const matTelhado = new THREE.MeshStandardMaterial({ color: "#a9593d", roughness: 0.9 });
  const profundidade = 6;

  [
    { z: PASSEIO_PERTO - LARGURA_PASSEIO, sentido: -1 },
    { z: PASSEIO_LONGE + LARGURA_PASSEIO, sentido: 1 }
  ].forEach(({ z, sentido }, lado) => {
    let x = -COMPRIMENTO / 2;
    let n = lado * 3;
    while (x < COMPRIMENTO / 2) {
      const colunas = 3 + Math.floor(acaso() * 3);
      const pisos = 2 + Math.floor(acaso() * 3);
      const largura = colunas * 2.3;
      const altura = pisos * 3.7;
      const cor = PAREDES[n++ % PAREDES.length];
      const { cores, luzes } = criarFachada(colunas, pisos, cor);

      const matFachada = new THREE.MeshStandardMaterial({
        map: cores,
        emissiveMap: luzes,
        emissive: "#ffffff",
        emissiveIntensity: 0,
        roughness: 0.9
      });
      matsJanelas.push(matFachada);

      const fachada = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), matFachada);
      fachada.position.set(x + largura / 2, altura / 2, z);
      if (sentido === 1) fachada.rotation.y = Math.PI;

      const corpo = new THREE.Mesh(
        new THREE.BoxGeometry(largura, altura, profundidade),
        new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9 })
      );
      corpo.position.set(x + largura / 2, altura / 2, z + sentido * (profundidade / 2 + 0.02));

      const telhado = new THREE.Mesh(
        new THREE.BoxGeometry(largura + 0.1, 0.35, profundidade + 0.6),
        matTelhado
      );
      telhado.position.set(corpo.position.x, altura + 0.17, corpo.position.z);

      rua.add(fachada, corpo, telhado);
      x += largura;
    }
  });
}

// ---------- Candeeiros e árvores ----------
// Ficam a mais de 4 unidades da trotinete, fora do alcance da câmara.
function criarCandeeiros(rua) {
  const matPoste = new THREE.MeshStandardMaterial({ color: "#23323a", roughness: 0.5, metalness: 0.4 });
  const matLampada = new THREE.MeshStandardMaterial({ color: "#f4efe2", emissive: "#ffc67a", emissiveIntensity: 0 });
  const geoPoste = new THREE.CylinderGeometry(0.05, 0.09, 5.4, 10);
  const geoBraco = new THREE.BoxGeometry(0.06, 0.06, 1.3);
  const geoLampada = new THREE.BoxGeometry(0.26, 0.1, 0.6);
  const luzes = [];

  function candeeiro(x, lancil, sentido, comLuz) {
    const base = lancil + sentido * 0.6;
    const poste = new THREE.Mesh(geoPoste, matPoste);
    poste.position.set(x, 2.7, base);
    poste.castShadow = true;
    const braco = new THREE.Mesh(geoBraco, matPoste);
    braco.position.set(x, 5.35, base - sentido * 0.6);
    const lampada = new THREE.Mesh(geoLampada, matLampada);
    lampada.position.set(x, 5.28, base - sentido * 1.2);
    rua.add(poste, braco, lampada);

    if (comLuz) {
      const luz = new THREE.PointLight("#ffe3c2", 0, 22);
      luz.position.set(x, 5.1, base - sentido * 1.2);
      rua.add(luz);
      luzes.push(luz);
    }
  }

  // Só os mais próximos iluminam mesmo; os outros têm apenas a lâmpada acesa
  [-35, -25, -15, -5, 5, 15, 25, 35].forEach((x) =>
    candeeiro(x, PASSEIO_PERTO, -1, Math.abs(x) === 5)
  );
  [-30, -20, -10, 0, 10, 20, 30].forEach((x) => candeeiro(x, PASSEIO_LONGE, 1, x === 0));
  return { matLampada, luzes };
}

function criarArvores(rua) {
  const matTronco = new THREE.MeshStandardMaterial({ color: "#6b4c38", roughness: 1 });
  const matsCopa = ["#4f7d4a", "#5f8f50", "#43704a"].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true })
  );
  const geoTronco = new THREE.CylinderGeometry(0.09, 0.14, 2.2, 8);
  const geoCopa = new THREE.IcosahedronGeometry(1, 1);

  function arvore(x, z) {
    const tronco = new THREE.Mesh(geoTronco, matTronco);
    tronco.position.set(x, 1.1, z);
    tronco.castShadow = true;
    rua.add(tronco);
    for (let i = 0; i < 3; i++) {
      const copa = new THREE.Mesh(geoCopa, matsCopa[i]);
      copa.scale.setScalar(0.75 + acaso() * 0.35);
      copa.position.set(x + (acaso() - 0.5) * 0.9, 2.6 + i * 0.5, z + (acaso() - 0.5) * 0.8);
      copa.rotation.y = acaso() * 6;
      copa.castShadow = true;
      rua.add(copa);
    }
  }

  [-30, -20, -11, 10, 20, 30].forEach((x) => arvore(x, PASSEIO_PERTO - 0.7));
  [-25, -15, -5.5, 5.5, 15, 25].forEach((x) => arvore(x, PASSEIO_LONGE + 0.7));
}

// ---------- Céu ----------
function criarTexturaCeu({ ceu, solo }) {
  return criarTela(4, 256, (c, l, a) => {
    const g = c.createLinearGradient(0, 0, 0, a);
    g.addColorStop(0, ceu[0]);
    g.addColorStop(0.3, ceu[1]);
    g.addColorStop(0.49, ceu[2]);
    g.addColorStop(0.51, solo);
    g.addColorStop(1, solo);
    c.fillStyle = g;
    c.fillRect(0, 0, l, a);
  });
}

function criarEstrelas() {
  const pontos = [];
  for (let i = 0; i < 500; i++) {
    const angulo = acaso() * Math.PI * 2;
    const altura = 0.12 + acaso() * 0.88;
    const raio = Math.sqrt(1 - altura * altura);
    pontos.push(Math.cos(angulo) * raio * 85, altura * 85, Math.sin(angulo) * raio * 85);
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.Float32BufferAttribute(pontos, 3));
  return new THREE.Points(
    geometria,
    new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, fog: false })
  );
}

function criarAstro() {
  const brilho = criarTela(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.28, "rgba(255,255,255,1)");
    g.addColorStop(0.34, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return new THREE.Sprite(
    new THREE.SpriteMaterial({ map: brilho, transparent: true, depthWrite: false, fog: false })
  );
}

// =====================================================================
export function criarCenario(cena, renderer, camara, alvo) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const rua = new THREE.Group();
  const matsJanelas = [];
  criarChao(rua);
  criarPredios(rua, matsJanelas);
  const { matLampada, luzes } = criarCandeeiros(rua);
  criarArvores(rua);

  const matCeu = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 32), matCeu);
  ceu.renderOrder = -1;
  const estrelas = criarEstrelas();
  const astro = criarAstro();
  cena.add(rua, ceu, estrelas, astro);
  cena.fog = new THREE.Fog("#ffffff", 16, 48);

  // Luz principal, com sombras
  const sol = new THREE.DirectionalLight("#ffffff", 1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.normalBias = 0.015;
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });

  const luzCamara = new THREE.DirectionalLight("#ffffff", 1);
  const luzFarol = new THREE.SpotLight("#fff1cf", 0, 14, 0.42, 0.7);
  cena.add(sol, sol.target, luzCamara, luzCamara.target, luzFarol, luzFarol.target);

  // Reflexos: o céu de cada ambiente é "fotografado" para iluminar os
  // materiais metálicos, que sem isto ficavam quase pretos
  const geradorReflexos = new THREE.PMREMGenerator(renderer);
  const preparados = {};
  function preparar(nome) {
    if (!preparados[nome]) {
      const textura = criarTexturaCeu(AMBIENTES[nome]);
      const cenaCeu = new THREE.Scene();
      const esfera = new THREE.Mesh(
        new THREE.SphereGeometry(10, 32, 32),
        new THREE.MeshBasicMaterial({ map: textura, side: THREE.BackSide })
      );
      cenaCeu.add(esfera);
      // Painéis claros de cada lado da rua, que dão contorno aos tubos
      [-1, 1].forEach((lado) => {
        const painel = new THREE.Mesh(
          new THREE.PlaneGeometry(12, 2.5),
          new THREE.MeshBasicMaterial({ color: AMBIENTES[nome].sol.cor, side: THREE.DoubleSide })
        );
        painel.position.set(0, 4, lado * 6);
        painel.lookAt(0, 0, 0);
        cenaCeu.add(painel);
      });
      preparados[nome] = {
        textura,
        reflexos: geradorReflexos.fromScene(cenaCeu, 0.03).texture
      };
    }
    return preparados[nome];
  }

  let ambiente = AMBIENTES.dia;
  let farolLigado = true;
  let materiais = []; // os da trotinete atual
  let farol = null; // { malha, direcao } da lente do farol do modelo atual

  function atualizarFarol() {
    luzFarol.intensity = farol && farolLigado ? ambiente.farol : 0;
  }

  function atualizarMateriais() {
    materiais.forEach((mat) => {
      mat.envMap = cena.environment;
      mat.envMapIntensity = ambiente.trotinete;
    });
  }

  const posicao = new THREE.Vector3();
  const direcao = new THREE.Vector3();

  return {
    mudar(nome) {
      ambiente = AMBIENTES[nome];
      const { textura, reflexos } = preparar(nome);
      matCeu.map = textura;
      matCeu.needsUpdate = true;
      cena.environment = reflexos;
      cena.environmentIntensity = ambiente.reflexos;
      cena.fog.color.set(ambiente.ceu[2]);

      sol.color.set(ambiente.sol.cor);
      sol.intensity = ambiente.sol.forca;
      sol.position.set(...ambiente.sol.posicao).setLength(16);

      astro.material.color.set(ambiente.astro.cor);
      astro.scale.setScalar(ambiente.astro.tamanho);
      astro.position.set(...(ambiente.astro.posicao || ambiente.sol.posicao)).setLength(80);
      estrelas.visible = ambiente.estrelas;

      luzCamara.intensity = ambiente.camara;
      luzes.forEach((luz) => (luz.intensity = ambiente.candeeiros));
      matLampada.emissiveIntensity = ambiente.candeeiros ? 2.5 : 0;
      matsJanelas.forEach((mat) => (mat.emissiveIntensity = ambiente.janelas));
      atualizarMateriais();
      atualizarFarol();
    },

    // Recebe as malhas da trotinete acabada de carregar
    iluminarTrotinete(malhas) {
      materiais = [...new Set(malhas.map((m) => m.material))];
      atualizarMateriais();
    },

    // malha: lente do farol; frente: 1 ou -1, sentido em X da trotinete
    prenderFarol(malha, frente) {
      farol = null;
      if (malha) {
        malha.geometry.computeBoundingBox();
        const centro = malha.geometry.boundingBox.getCenter(new THREE.Vector3());
        malha.updateWorldMatrix(true, false);
        // Guardada nas coordenadas da lente, para acompanhar as animações
        const ponto = malha.localToWorld(centro.clone()).add(new THREE.Vector3(frente, -0.12, 0));
        farol = { malha, centro, ponto: malha.worldToLocal(ponto) };
      }
      atualizarFarol();
    },

    ligarFarol(ligado) {
      farolLigado = ligado;
      atualizarFarol();
    },

    // Chamada em cada imagem, antes de desenhar
    atualizar() {
      luzCamara.position.copy(camara.position);
      luzCamara.target.position.copy(alvo);
      if (farol) {
        posicao.copy(farol.centro);
        farol.malha.localToWorld(posicao);
        direcao.copy(farol.ponto);
        farol.malha.localToWorld(direcao).sub(posicao).normalize();
        luzFarol.position.copy(posicao).addScaledVector(direcao, 0.08);
        luzFarol.target.position.copy(posicao).addScaledVector(direcao, 2);
      }
    }
  };
}
