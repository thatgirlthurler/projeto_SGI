import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { produtos, nomeCurto, MODELO_3D_PADRAO } from "./catalogo.js";
import { prepararModelo } from "./modelo.js";

// =====================================================================
//  MOSTRUÁRIO 3D (topo do index)
//  Todas as trotinetes do catálogo numa prateleira, com o nome na frente.
//  Arrastar roda a trotinete; um clique abre-a no configurador 3D.
//  Em ecrãs mais estreitos as trotinetes dividem-se por várias prateleiras.
// =====================================================================
const ESPACO = 1.65; // largura para cada trotinete
const MARGEM = 0.5; // folga total dos lados
const ALTURA_FILA = 2.4; // prateleira + trotinete
const ALTURA_PRATELEIRA = 0.38; // a frente, onde está o nome
const FRENTE_PRATELEIRA = 1; // em Z
const DISTANCIA = 16; // da câmara; longe, para não deformar as dos cantos
const ANGULO_BASE = -0.6; // vista de três quartos

const palco = document.getElementById("mostruario-palco");
const tela = document.getElementById("mostruario-canvas");
const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

function linkConfigurador(produto) {
  return `./configurador.html?modelo=${encodeURIComponent(produto.id)}`;
}

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const cena = new THREE.Scene();
  cena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.9;

  const camara = new THREE.PerspectiveCamera(20, 1, 1, 60);

  const luz = new THREE.DirectionalLight("#ffffff", 2);
  luz.position.set(-4, 9, 8);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  luz.shadow.normalBias = 0.02;
  luz.shadow.radius = 6;
  cena.add(luz);

  // --- Uma base, um nome e um modelo por trotinete ---
  const matPrateleira = new THREE.MeshStandardMaterial({ color: "#e4ebe8", roughness: 0.75 });
  const matBase = new THREE.MeshStandardMaterial({ color: "#eef2f0", roughness: 0.5 });
  const geoBase = new THREE.CylinderGeometry(0.72, 0.76, 0.08, 64);
  const geoAro = new THREE.TorusGeometry(0.73, 0.018, 10, 80);
  const carregador = new GLTFLoader();

  const lugares = produtos.map((produto) => {
    const grupo = new THREE.Group();
    const base = new THREE.Mesh(geoBase, matBase);
    base.position.y = 0.04;
    base.castShadow = base.receiveShadow = true;
    const aro = new THREE.Mesh(geoAro, new THREE.MeshBasicMaterial({ color: "#C3E5DC" }));
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 0.08;
    const suporte = new THREE.Group(); // o que roda
    suporte.position.y = 0.08;
    suporte.rotation.y = ANGULO_BASE;
    grupo.add(base, aro, suporte);
    cena.add(grupo);

    const nome = document.createElement("a");
    nome.className = "mostruario-nome";
    nome.href = linkConfigurador(produto);
    nome.textContent = nomeCurto(produto);
    palco.appendChild(nome);

    carregador.load(
      produto.modelo3d || MODELO_3D_PADRAO,
      ({ scene: modelo }) => {
        const frente = prepararModelo(modelo);
        modelo.traverse((x) => {
          if (x.isMesh) x.castShadow = x.receiveShadow = true;
        });
        // Ficam todas viradas para o mesmo lado
        const virado = new THREE.Group();
        virado.rotation.y = frente < 0 ? Math.PI : 0;
        virado.add(modelo);
        suporte.add(virado);
      },
      undefined,
      (erro) => console.error("Erro ao carregar " + produto.modelo3d + ":", erro)
    );

    return { produto, grupo, aro, suporte, nome, rotacao: 0 };
  });

  // --- Distribuir pelas prateleiras, conforme a largura do ecrã ---
  const prateleiras = new THREE.Group();
  const geoPrateleira = new THREE.BoxGeometry(1, ALTURA_PRATELEIRA, 2);
  cena.add(prateleiras);
  let colunas = 0;
  let filas = 0;
  let larguraCena = 0;
  let larguraAtual = 0;

  function organizar() {
    const largura = palco.clientWidth;
    if (!largura || largura === larguraAtual) return;
    larguraAtual = largura;

    colunas = Math.min(largura >= 900 ? 6 : largura >= 560 ? 3 : 2, lugares.length);
    filas = Math.ceil(lugares.length / colunas);
    larguraCena = colunas * ESPACO + MARGEM;
    const alturaCena = filas * ALTURA_FILA;
    const altura = Math.round((largura * alturaCena) / larguraCena);

    palco.style.height = altura + "px";
    renderer.setSize(largura, altura);
    camara.aspect = largura / altura;
    camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(alturaCena / 2 / DISTANCIA));
    camara.position.set(0, 2, DISTANCIA);
    camara.lookAt(0, -0.07, 0); // um pouco abaixo, para dar folga aos nomes
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();

    const sombra = Math.max(larguraCena, alturaCena) / 2 + 1;
    Object.assign(luz.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 1, far: 30 });
    luz.shadow.camera.updateProjectionMatrix();

    prateleiras.clear();
    const topos = Array.from({ length: filas }, (_, f) => {
      const topo = alturaCena / 2 - (f + 1) * ALTURA_FILA + ALTURA_PRATELEIRA + 0.08;
      const prateleira = new THREE.Mesh(geoPrateleira, matPrateleira);
      prateleira.scale.x = larguraCena * 1.2;
      prateleira.position.set(0, topo - ALTURA_PRATELEIRA / 2, FRENTE_PRATELEIRA - 1);
      prateleira.receiveShadow = true;
      prateleiras.add(prateleira);
      return topo;
    });

    const ponto = new THREE.Vector3();
    lugares.forEach(({ grupo, nome }, i) => {
      const fila = Math.floor(i / colunas);
      const nestaFila = Math.min(colunas, lugares.length - fila * colunas);
      grupo.position.set(((i % colunas) - (nestaFila - 1) / 2) * ESPACO, topos[fila], 0);

      // O nome fica sobre a frente da prateleira
      ponto
        .set(grupo.position.x, topos[fila] - ALTURA_PRATELEIRA / 2, FRENTE_PRATELEIRA)
        .project(camara);
      nome.style.top = ((1 - ponto.y) / 2) * altura + "px";
      ponto.copy(grupo.position).project(camara); // centrado com a base
      nome.style.left = ((ponto.x + 1) / 2) * largura + "px";
      nome.style.maxWidth = (ESPACO / larguraCena) * largura - 6 + "px";
    });
  }

  organizar();
  new ResizeObserver(() => requestAnimationFrame(organizar)).observe(palco);

  // --- Rato e toque ---
  function lugarEm(e) {
    const caixa = tela.getBoundingClientRect();
    const x = ((e.clientX - caixa.left) / caixa.width - 0.5) * larguraCena;
    const fila = Math.floor(((e.clientY - caixa.top) / caixa.height) * filas);
    return lugares.find(
      ({ grupo }, i) => Math.floor(i / colunas) === fila && Math.abs(grupo.position.x - x) < ESPACO / 2
    );
  }

  function destacar(lugar) {
    lugares.forEach((l) => {
      l.aro.material.color.set(l === lugar ? "#2FD0A5" : "#C3E5DC");
      l.nome.classList.toggle("ativo", l === lugar);
    });
    tela.style.cursor = lugar ? "pointer" : "";
  }

  let arrasto = null;
  tela.addEventListener("pointerdown", (e) => {
    const lugar = lugarEm(e);
    if (!lugar || e.button !== 0) return;
    arrasto = { lugar, inicio: e.clientX, anterior: e.clientX, moveu: false };
    tela.setPointerCapture(e.pointerId);
  });
  tela.addEventListener("pointermove", (e) => {
    if (!arrasto) {
      destacar(lugarEm(e));
      return;
    }
    if (Math.abs(e.clientX - arrasto.inicio) > 5) arrasto.moveu = true;
    if (arrasto.moveu) {
      arrasto.lugar.rotacao += (e.clientX - arrasto.anterior) * 0.012;
      tela.style.cursor = "grabbing";
    }
    arrasto.anterior = e.clientX;
  });
  tela.addEventListener("pointerup", () => {
    if (arrasto && !arrasto.moveu) window.location.href = linkConfigurador(arrasto.lugar.produto);
    arrasto = null;
    tela.style.cursor = "";
  });
  tela.addEventListener("pointercancel", () => (arrasto = null));
  tela.addEventListener("pointerleave", () => destacar(null));
  lugares.forEach((l) => {
    l.nome.addEventListener("pointerenter", () => destacar(l));
    l.nome.addEventListener("focus", () => destacar(l));
    l.nome.addEventListener("pointerleave", () => destacar(null));
    l.nome.addEventListener("blur", () => destacar(null));
  });

  // --- Desenhar, só enquanto o mostruário está visível no ecrã ---
  const relogio = new THREE.Clock();
  function desenhar() {
    const balanco = semMovimento.matches ? 0 : Math.sin(relogio.getElapsedTime() * 0.5) * 0.35;
    lugares.forEach((l) => (l.suporte.rotation.y = ANGULO_BASE + l.rotacao + balanco));
    renderer.render(cena, camara);
  }
  new IntersectionObserver(([entrada]) => {
    renderer.setAnimationLoop(entrada.isIntersecting ? desenhar : null);
  }).observe(palco);
}

try {
  iniciar();
} catch (erro) {
  // Sem WebGL não há mostruário, mas o resto da página funciona na mesma
  console.error("Não foi possível iniciar o mostruário 3D:", erro);
  document.getElementById("mostruario").hidden = true;
}
