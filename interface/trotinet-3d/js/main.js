import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

<<<<<<< HEAD
let cena = new THREE.Scene();
cena.background = new THREE.Color("#ffffff");
window.cena = cena;

let menuCanvas = document.getElementById("meuCanvas");
let camara = new THREE.PerspectiveCamera(45, 520 / 430, 0.1, 500);
camara.position.set(2.2, 1.3, 2.2);
=======
// Verifica se o produto atual é a GOODIS
const paramsUrl = new URLSearchParams(window.location.search);
const modeloAtual = (paramsUrl.get("modelo") || "").toLowerCase();
const isProdutoGoodis =
  modeloAtual.includes("goodis") ||
  document.title.toLowerCase().includes("goodis");

if (isProdutoGoodis) {
  let cena = new THREE.Scene();
  cena.background = new THREE.Color("#ffffff");
  window.cena = cena;
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)

  let menuCanvas = document.getElementById("meuCanvas");
  let camara = new THREE.PerspectiveCamera(45, 520 / 430, 0.1, 500);
  camara.position.set(2.2, 1.3, 2.2);

<<<<<<< HEAD
// Iluminação
const luzAmbiente = new THREE.AmbientLight("white", 1.2);
cena.add(luzAmbiente);

const luzPonto = new THREE.PointLight("white", 40);
luzPonto.position.set(3, 4, 2);
luzPonto.castShadow = true;
cena.add(luzPonto);

// Chão
const chao = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: "#f4f4f5", roughness: 0.9 })
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(chao);

// OrbitControls (zoom e rotação livre com o rato)
const controlos = new OrbitControls(camara, renderer.domElement);
controlos.target.set(0, 0.55, 0);
controlos.update();

// Variáveis do Modelo Blender
let quadro = null;
let matFarol = null;
let matLanterna = null;
let todasMalhas = [];
let misturador = null;
=======
  let renderer = new THREE.WebGLRenderer({ canvas: menuCanvas, antialias: true });
  renderer.setSize(520, 430);
  renderer.shadowMap.enabled = true;

  // Iluminação
  const luzAmbiente = new THREE.AmbientLight("white", 1.2);
  cena.add(luzAmbiente);

  const luzPonto = new THREE.PointLight("white", 40);
  luzPonto.position.set(3, 4, 2);
  luzPonto.castShadow = true;
  cena.add(luzPonto);

  // Chão
  const chao = new THREE.Mesh(
    new THREE.CircleGeometry(3, 48),
    new THREE.MeshStandardMaterial({ color: "#f4f4f5", roughness: 0.9 })
  );
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);

  // OrbitControls (zoom e rotação livre com o rato)
  const controlos = new OrbitControls(camara, renderer.domElement);
  controlos.target.set(0, 0.55, 0);
  controlos.update();
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)

  // Variáveis do Modelo Blender
  let quadro = null;
  let matFarol = null;
  let matLanterna = null;
  let todasMalhas = [];
  let misturador = new THREE.AnimationMixer(cena);

  let acaoConduzir = null;
  let acaoAvancar = null;
  let acaoDobrar = null;
  let acaoFarol = null;

  let conduzindo = false;
  let avancando = false;
  let dobrada = false;
  let farolAceso = true; // Começa com os faróis acesos
  let animacaoEmCurso = false;

<<<<<<< HEAD
function atualizarEstadoVisualLuzes(aceso) {
  if (btnFarol) btnFarol.classList.toggle("active", aceso);
=======
  const btnPlay = document.getElementById("btn_play");
  const btnAvancar = document.getElementById("btn_avancar");
  const btnDobrar = document.getElementById("btn_dobrar");
  const btnFarol = document.getElementById("btn_farol");
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)

  function atualizarEstadoVisualLuzes(aceso) {
    if (btnFarol) btnFarol.classList.toggle("active", aceso);

    if (matFarol) {
      matFarol.color.set(aceso ? "#fffbeb" : "#22252a");
      matFarol.emissive = new THREE.Color("#fef08a");
      matFarol.emissiveIntensity = aceso ? 3.5 : 0;
    }
    if (matLanterna) {
      matLanterna.color.set(aceso ? "#ef4444" : "#3b0a0a");
      matLanterna.emissive = new THREE.Color("#ff1e1e");
      matLanterna.emissiveIntensity = aceso ? 3.0 : 0;
    }
  }

  function atualizarEstadoBotoes() {
    const botoes = [
      { el: btnPlay, ativo: conduzindo },
      { el: btnAvancar, ativo: avancando },
      { el: btnDobrar, ativo: dobrada },
      { el: btnFarol, ativo: farolAceso }
    ];

    const haMovimentoAtivo = conduzindo || avancando || dobrada;

    botoes.forEach(({ el, ativo }) => {
      if (!el) return;
      if (animacaoEmCurso) {
        el.disabled = true;
      } else if (el === btnFarol) {
        el.disabled = haMovimentoAtivo;
      } else {
        el.disabled = haMovimentoAtivo && !ativo;
      }
    });
  }

<<<<<<< HEAD
  conduzindo = false;
  avancando = false;
  dobrada = false;
  animacaoEmCurso = false;

  if (btnPlay) btnPlay.classList.remove("active");
  if (btnAvancar) btnAvancar.classList.remove("active");
  if (btnDobrar) btnDobrar.classList.remove("active");

  atualizarEstadoBotoes();
}

// Carregar GLTF
const MODELO_PADRAO = "../blender/trotinete.gltf";
let carregador = new GLTFLoader();
let modeloAtual = null;
let urlAtual = null;
let pedidoAtual = 0;

function limparModelo() {
  if (modeloAtual) {
    cena.remove(modeloAtual);
    modeloAtual.traverse((x) => {
      if (x.isMesh) {
        if (x.geometry) x.geometry.dispose();
        [].concat(x.material).forEach((mat) => mat && mat.dispose());
      }
    });
    modeloAtual = null;
  }
  quadro = null;
  matFarol = null;
  matLanterna = null;
  todasMalhas = [];
  acaoConduzir = null;
  acaoAvancar = null;
  acaoDobrar = null;
  acaoFarol = null;
  conduzindo = false;
  avancando = false;
  dobrada = false;
  farolAceso = true;
  animacaoEmCurso = false;
  [btnPlay, btnAvancar, btnDobrar].forEach((b) => b && b.classList.remove("active"));
  criarMisturador();
  atualizarEstadoBotoes();
}

function carregarModelo(url) {
  if (url === urlAtual) return;
  urlAtual = url;
  const pedido = ++pedidoAtual;
  limparModelo();

=======
  // Carregar GLTF da GOODIS (../blender/trotinete_goodis.gltf)
  let carregador = new GLTFLoader();
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
  carregador.load(
    "../blender/trotinete_goodis.gltf",
    function (gltf) {
      const modelo = gltf.scene;

<<<<<<< HEAD
=======
      // Auto-centrar e ajustar escala do modelo
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
      const box = new THREE.Box3().setFromObject(modelo);
      const tamanho = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(tamanho.x, tamanho.y, tamanho.z);
      if (maxDim > 0) {
        modelo.scale.setScalar(1.6 / maxDim);
      }
      const boxAjustada = new THREE.Box3().setFromObject(modelo);
      const centro = boxAjustada.getCenter(new THREE.Vector3());
      modelo.position.x -= centro.x;
      modelo.position.z -= centro.z;
      modelo.position.y -= boxAjustada.min.y;

      cena.add(modelo);

      quadro = cena.getObjectByName("Plataforma_Corpo") || cena.getObjectByName("Quadro");

      modelo.traverse(function (x) {
        if (x.isMesh) {
          x.castShadow = true;
          x.receiveShadow = true;
          todasMalhas.push(x);

          if (x.material) {
            if (x.material.name.includes("07")) matFarol = x.material;
            if (x.material.name.includes("06")) matLanterna = x.material;
          }
        }
      });

<<<<<<< HEAD
=======
      // Mapear as 4 animações do Blender
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
      gltf.animations.forEach((clip) => {
        const nome = clip.name.toLowerCase();
        if (nome.includes("conduzir")) {
          acaoConduzir = misturador.clipAction(clip);
          acaoConduzir.setLoop(THREE.LoopOnce);
          acaoConduzir.clampWhenFinished = true;
        } else if (nome.includes("avancar")) {
          acaoAvancar = misturador.clipAction(clip);
          acaoAvancar.setLoop(THREE.LoopOnce);
          acaoAvancar.clampWhenFinished = true;
        } else if (nome.includes("dobrar")) {
          acaoDobrar = misturador.clipAction(clip);
          acaoDobrar.setLoop(THREE.LoopOnce);
          acaoDobrar.clampWhenFinished = true;
        } else if (nome.includes("farol")) {
          acaoFarol = misturador.clipAction(clip);
          acaoFarol.setLoop(THREE.LoopOnce);
          acaoFarol.clampWhenFinished = true;
          acaoFarol.time = clip.duration;
          acaoFarol.paused = true;
          acaoFarol.play();
        }
      });

      atualizarEstadoVisualLuzes(true);
      atualizarEstadoBotoes();
    },
    undefined,
    function (erro) {
      console.error("Erro ao carregar ../blender/trotinete_goodis.gltf:", erro);
    }
  );

  // Redimensiona o canvas quando o botão "3D" é clicado
  window.addEventListener("ativar-modo-3d", () => {
    const modo3D = document.getElementById("modo-3d");
    if (!modo3D) return;
    const rect = modo3D.getBoundingClientRect();
    const largura = rect.width || 520;
    const altura = rect.height || 430;
    camara.aspect = largura / altura;
    camara.updateProjectionMatrix();
    renderer.setSize(largura, altura);
  });

<<<<<<< HEAD
window.addEventListener("trocar-modelo", (e) => {
  carregarModelo((e.detail && e.detail.url) || MODELO_PADRAO);
});

window.addEventListener("ativar-modo-3d", () => {
  const modo3D = document.getElementById("modo-3d");
  if (!modo3D) return;
  const rect = modo3D.getBoundingClientRect();
  const largura = rect.width || 520;
  const altura = rect.height || 430;
  camara.aspect = largura / altura;
  camara.updateProjectionMatrix();
  renderer.setSize(largura, altura);
});

// Mudar Cor
function pintarTrotinete(corHex) {
  if (quadro && quadro.material) {
    quadro.material.color.set(corHex);
  } else {
    todasMalhas.forEach((m) => {
      if (m.material && m.material.name.includes("01")) {
        m.material.color.set(corHex);
      }
    });
  }
}

document.getElementById("btn_cor_preto").onclick = () => pintarTrotinete("#18181b");
document.getElementById("btn_cor_azul").onclick = () => pintarTrotinete("#003140");
document.getElementById("btn_cor_menta").onclick = () => pintarTrotinete("#C3E5DC");
document.getElementById("btn_cor_areia").onclick = () => pintarTrotinete("#D4AB7C");

// Controlo Exclusivo das Animações
function aoTerminarAnimacao(evento) {
  animacaoEmCurso = false;

  if (acaoConduzir && evento.action === acaoConduzir) {
    conduzindo = false;
    acaoConduzir.stop();
    acaoConduzir.reset();
    if (btnPlay) btnPlay.classList.remove("active");
=======
  // Mudar Cor
  function pintarTrotinete(corHex) {
    if (quadro && quadro.material) {
      quadro.material.color.set(corHex);
    } else {
      todasMalhas.forEach((m) => {
        if (m.material && m.material.name.includes("01")) {
          m.material.color.set(corHex);
        }
      });
    }
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
  }

  const btnPreto = document.getElementById("btn_cor_preto");
  const btnRoxo = document.getElementById("btn_cor_roxo");
  const btnRosa = document.getElementById("btn_cor_rosa");
  const btnVermelho = document.getElementById("btn_cor_vermelho");

  if (btnPreto) btnPreto.onclick = () => pintarTrotinete("#18181b");
  if (btnRoxo) btnRoxo.onclick = () => pintarTrotinete("#7E72BA");
  if (btnRosa) btnRosa.onclick = () => pintarTrotinete("#B03E78");
  if (btnVermelho) btnVermelho.onclick = () => pintarTrotinete("#dc2626");

  // --- Controlo Exclusivo das Animações (1 de cada vez + Conduzir liberta no fim) ---
  misturador.addEventListener("finished", (evento) => {
    animacaoEmCurso = false;

    if (acaoConduzir && evento.action === acaoConduzir) {
      conduzindo = false;
      acaoConduzir.stop();
      acaoConduzir.reset();
      if (btnPlay) btnPlay.classList.remove("active");
    }

    atualizarEstadoBotoes();
  });

  function dispararAnimacaoExclusiva(acao, estadoAtual, botao) {
    if (!acao || animacaoEmCurso) return estadoAtual;

    const novoEstado = !estadoAtual;
    animacaoEmCurso = true;

    if (botao) botao.classList.toggle("active", novoEstado);

    if (novoEstado && acao.time === 0) {
      acao.reset();
    } else if (!novoEstado && acao.time === 0) {
      acao.time = acao.getClip().duration;
    }

    acao.paused = false;
    acao.timeScale = novoEstado ? 1 : -1;
    acao.play();

<<<<<<< HEAD
// Loop de Renderização
let relogio = new THREE.Clock();
let delta = 0;
let latencia_minima = 1 / 60;

function animar() {
  requestAnimationFrame(animar);

  delta += relogio.getDelta();
  if (delta < latencia_minima) return;

  misturador.update(Math.floor(delta / latencia_minima) * latencia_minima);
  controlos.update();
  renderer.render(cena, camara);
  delta = delta % latencia_minima;
}
=======
    atualizarEstadoBotoes();
    return novoEstado;
  }
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)

  if (btnPlay) {
    btnPlay.onclick = () => {
      if (animacaoEmCurso || avancando || dobrada || !acaoConduzir) return;
      conduzindo = true;
      animacaoEmCurso = true;
      btnPlay.classList.add("active");

      acaoConduzir.reset();
      acaoConduzir.paused = false;
      acaoConduzir.timeScale = 1;
      acaoConduzir.play();

      atualizarEstadoBotoes();
    };
  }

  if (btnAvancar) {
    btnAvancar.onclick = () => {
      if (animacaoEmCurso || conduzindo || dobrada) return;
      avancando = dispararAnimacaoExclusiva(acaoAvancar, avancando, btnAvancar);
    };
  }

  if (btnDobrar) {
    btnDobrar.onclick = () => {
      if (animacaoEmCurso || conduzindo || avancando) return;
      dobrada = dispararAnimacaoExclusiva(acaoDobrar, dobrada, btnDobrar);
    };
  }

  if (btnFarol) {
    btnFarol.onclick = () => {
      if (animacaoEmCurso || conduzindo || avancando || dobrada) return;

      farolAceso = !farolAceso;
      atualizarEstadoVisualLuzes(farolAceso);

      if (acaoFarol) {
        animacaoEmCurso = true;
        if (!farolAceso && acaoFarol.time === 0) {
          acaoFarol.time = acaoFarol.getClip().duration;
        }
        acaoFarol.paused = false;
        acaoFarol.timeScale = farolAceso ? 1 : -1;
        acaoFarol.play();
        atualizarEstadoBotoes();
      }
    };
  }

  // Loop de Renderização
  let relogio = new THREE.Clock();
  let delta = 0;
  let latencia_minima = 1 / 60;

  function animar() {
    requestAnimationFrame(animar);

    delta += relogio.getDelta();
    if (delta < latencia_minima) return;

    misturador.update(Math.floor(delta / latencia_minima) * latencia_minima);
    controlos.update();
    renderer.render(cena, camara);
    delta = delta % latencia_minima;
  }

  animar();
}
