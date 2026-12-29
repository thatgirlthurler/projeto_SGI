import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { criarCenario } from "./cenario.js";
import { prepararModelo } from "./modelo.js";

let cena = new THREE.Scene();
window.cena = cena;

let menuCanvas = document.getElementById("meuCanvas");
let camara = new THREE.PerspectiveCamera(45, 520 / 430, 0.1, 200);
camara.position.set(2.9, 1.15, 1.9);

let renderer = new THREE.WebGLRenderer({ canvas: menuCanvas, antialias: true });
renderer.setSize(520, 430);
renderer.shadowMap.enabled = true;

// OrbitControls (zoom e rotação livre com o rato)
const controlos = new OrbitControls(camara, renderer.domElement);
controlos.target.set(0, 0.75, 0);
// A câmara não passa para baixo do chão nem para dentro dos prédios
controlos.enablePan = false;
controlos.minDistance = 0.8;
controlos.maxDistance = 4.2;
controlos.maxPolarAngle = Math.PI / 2 - 0.02;
controlos.update();

// Rua e iluminação (cenario.js), com os botões Dia / Fim de tarde / Noite
const cenario = criarCenario(cena, renderer, camara, controlos.target);
const botoesAmbiente = document.querySelectorAll("[data-ambiente]");

function mudarAmbiente(nome) {
  cenario.mudar(nome);
  botoesAmbiente.forEach((b) => {
    const ativo = b.dataset.ambiente === nome;
    b.classList.toggle("active", ativo);
    b.setAttribute("aria-pressed", ativo);
  });
}

botoesAmbiente.forEach((b) => (b.onclick = () => mudarAmbiente(b.dataset.ambiente)));
mudarAmbiente("dia");

// Variáveis do Modelo Blender
let quadro = null;
let matFarol = null;
let matLanterna = null;
let todasMalhas = [];
let misturador = null;

let acaoConduzir = null;
let acaoAvancar = null;
let acaoDobrar = null;
let acaoFarol = null;

let conduzindo = false;
let avancando = false;
let dobrada = false;
let farolAceso = true; // Começa com os faróis acesos
let animacaoEmCurso = false;

const btnPlay = document.getElementById("btn_play");
const btnAvancar = document.getElementById("btn_avancar");
const btnDobrar = document.getElementById("btn_dobrar");
const btnFarol = document.getElementById("btn_farol");
const btnParar = document.getElementById("btn_parar");

function atualizarEstadoVisualLuzes(aceso) {
  if (btnFarol) btnFarol.classList.toggle("active", aceso);
  cenario.ligarFarol(aceso);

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

  if (btnParar) {
    btnParar.classList.toggle("active", animacaoEmCurso || haMovimentoAtivo);
  }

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

function reporEstadoOriginal() {
  if (misturador) {
    misturador.stopAllAction();
    [acaoConduzir, acaoAvancar, acaoDobrar].forEach((acao) => {
      if (acao) {
        acao.stop();
        acao.reset();
      }
    });
    if (acaoFarol) {
      acaoFarol.time = farolAceso ? acaoFarol.getClip().duration : 0;
      acaoFarol.paused = true;
      acaoFarol.play();
    }
    misturador.update(0);
  }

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
const MODELO_PADRAO = "../blender/v2/segway.glb";
let carregador = new GLTFLoader();
let modeloAtual = null;
let frenteAtual = 1; // sentido em X para onde a trotinete está virada
let urlAtual = null;
let pedidoAtual = 0;

function limparModelo() {
  cenario.prenderFarol(null);
  cenario.iluminarTrotinete([]);
  if (modeloAtual) {
    cena.remove(modeloAtual);
    modeloAtual.traverse((x) => {
      if (x.isMesh) {
        if (x.geometry) x.geometry.dispose();
        [].concat(x.material).forEach((mat) => {
          if (!mat) return;
          if (mat.map) mat.map.dispose();
          mat.dispose();
        });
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

  carregador.load(
    url,
    function (gltf) {
      if (pedido !== pedidoAtual) return;
      const modelo = gltf.scene;
      modeloAtual = modelo;

      const frente = prepararModelo(modelo);
      cena.add(modelo);

      quadro = cena.getObjectByName("Plataforma_Corpo") || cena.getObjectByName("Quadro");

      modelo.traverse(function (x) {
        if (x.isMesh) {
          x.castShadow = true;
          x.receiveShadow = true;
          todasMalhas.push(x);

          if (x.material) {
            // Guardada para o botão "Cor original"
            if (x.material.color) x.material.userData.corOriginal ??= x.material.color.clone();

            // "07 | Farol..." ou "Mat_07_Farol" (e não "01 | Grafite.007")
            if (/^(Mat_)?07/.test(x.material.name)) {
              matFarol = x.material;
              cenario.prenderFarol(x, frente);
            }
            if (/^(Mat_)?06/.test(x.material.name)) matLanterna = x.material;
          }
        }
      });

      cenario.iluminarTrotinete(todasMalhas);

      // As trotinetes não estão todas viradas para o mesmo lado: se esta estiver
      // ao contrário da anterior, a câmara também passa para o outro lado
      if (frente !== frenteAtual) {
        camara.position.x *= -1;
        frenteAtual = frente;
      }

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
      console.error("Erro ao carregar " + url + ":", erro);
    }
  );
}

carregarModelo(MODELO_PADRAO);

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

// Mudar Cor (sem cor indicada, volta à original do modelo)
function pintarTrotinete(corHex) {
  const materiais =
    quadro && quadro.material
      ? [quadro.material]
      : todasMalhas.map((m) => m.material).filter((mat) => mat && /^(Mat_)?01/.test(mat.name));

  materiais.forEach((mat) => mat.color.set(corHex || mat.userData.corOriginal));
}

document.getElementById("btn_cor_original").onclick = () => pintarTrotinete();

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
  }

  atualizarEstadoBotoes();
}

function criarMisturador() {
  misturador = new THREE.AnimationMixer(cena);
  misturador.addEventListener("finished", aoTerminarAnimacao);
}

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

  atualizarEstadoBotoes();
  return novoEstado;
}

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

if (btnParar) {
  btnParar.onclick = () => {
    reporEstadoOriginal();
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
  // Enquanto se veem as fotos, o 3D está escondido e não precisa de ser desenhado
  if (menuCanvas.clientWidth > 0) {
    cenario.atualizar();
    renderer.render(cena, camara);
  }
  delta = delta % latencia_minima;
}

animar();