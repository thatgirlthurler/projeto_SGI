import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

let cena = new THREE.Scene();
cena.background = new THREE.Color("#ffffff");
window.cena = cena;

let menuCanvas = document.getElementById("meuCanvas");
let camara = new THREE.PerspectiveCamera(45, 520 / 430, 0.1, 500);
camara.position.set(2.2, 1.3, 2.2);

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

const luzFarol = new THREE.SpotLight("#fffbeb", 0, 10, Math.PI / 5, 0.4);
luzFarol.position.set(0, 1.0, 0.4);
luzFarol.target.position.set(0, 0, 3);
cena.add(luzFarol);
cena.add(luzFarol.target);

// Chão
const chao = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: "#f4f4f5", roughness: 0.9 })
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(chao);

// OrbitControls
const controlos = new OrbitControls(camara, renderer.domElement);
controlos.target.set(0, 0.55, 0);
controlos.update();

// Variáveis do Modelo Blender
let quadro = null;
let todasMalhas = [];
let materiaisOriginais = new Map();
let misturador = new THREE.AnimationMixer(cena);
let acaoDobrar = null;
let acaoRodas = null;

// Carregar GLTF (../blender/trotinete.gltf)
let carregador = new GLTFLoader();
carregador.load(
  "../blender/trotinete.gltf",
  function (gltf) {
    const modelo = gltf.scene;

    // Auto-centrar e ajustar escala do modelo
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
    console.log("Modelo carregado! Animações encontradas:", gltf.animations);

    quadro = cena.getObjectByName("Quadro");

    modelo.traverse(function (x) {
      if (x.isMesh) {
        x.castShadow = true;
        x.receiveShadow = true;
        todasMalhas.push(x);
        if (x.material) {
          materiaisOriginais.set(x.uuid, x.material.clone());
        }
      }
    });

    // Força a primeira animação disponível do Blender a tocar
    if (gltf.animations && gltf.animations.length > 0) {
      acaoDobrar = misturador.clipAction(gltf.animations[0]);
      acaoDobrar.setLoop(THREE.LoopOnce);
      acaoDobrar.clampWhenFinished = true;

      if (gltf.animations.length > 1) {
        acaoRodas = misturador.clipAction(gltf.animations[1]);
      }
    }
  },
  undefined,
  function (erro) {
    console.error("Erro ao carregar ../blender/trotinete.gltf:", erro);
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

// Raycaster (clicar diretamente nas peças 3D)
let raycaster = new THREE.Raycaster();
let rato = new THREE.Vector2();

menuCanvas.onclick = function (evento) {
  const rect = menuCanvas.getBoundingClientRect();
  rato.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
  rato.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(rato, camara);
  let intersetados = raycaster.intersectObjects(todasMalhas, true);

  if (intersetados.length > 0) {
    intersetados[0].object.material.color.setHex(Math.random() * 0xffffff);
  }
};

// Mudar Cor
function pintarTrotinete(corHex) {
  if (quadro && quadro.material) {
    quadro.material.color.set(corHex);
  } else {
    todasMalhas.forEach((m) => {
      if (m.material) m.material.color.set(corHex);
    });
  }
}

document.getElementById("btn_cor_preto").onclick = () => pintarTrotinete("#18181b");
document.getElementById("btn_cor_roxo").onclick = () => pintarTrotinete("#7E72BA");
document.getElementById("btn_cor_rosa").onclick = () => pintarTrotinete("#B03E78");
document.getElementById("btn_cor_vermelho").onclick = () => pintarTrotinete("#dc2626");

// Posições de Câmara
function setCam(pos, target, btn) {
  camara.position.set(...pos);
  controlos.target.set(...target);
  controlos.update();
  document.querySelectorAll(".toolbar-grupo .mini-pill").forEach((b) => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

document.getElementById("cam_geral").onclick = function () { setCam([2.2, 1.3, 2.2], [0, 0.55, 0], this); };
document.getElementById("cam_guiador").onclick = function () { setCam([0.6, 1.3, 1.0], [0, 1.0, 0.35], this); };
document.getElementById("cam_roda").onclick = function () { setCam([0.85, 0.4, 0.95], [0, 0.15, 0.4], this); };

// Animações e Farol
document.getElementById("btn_play").onclick = () => {
  if (acaoDobrar) {
    acaoDobrar.paused = false;
    acaoDobrar.play();
  }
  if (acaoRodas) {
    acaoRodas.paused = false;
    acaoRodas.play();
  }
};

document.getElementById("btn_reverse").onclick = () => {
  if (acaoDobrar) {
    acaoDobrar.paused = false;
    acaoDobrar.timeScale = -acaoDobrar.timeScale;
    acaoDobrar.play();
  }
};

let farolOn = false;
document.getElementById("btn_farol").onclick = () => {
  farolOn = !farolOn;
  luzFarol.intensity = farolOn ? 30 : 0;
  cena.background.set(farolOn ? "#1f1d2b" : "#ffffff");
};

document.getElementById("btn_repor").onclick = () => {
  todasMalhas.forEach((m) => {
    const orig = materiaisOriginais.get(m.uuid);
    if (orig) m.material = orig.clone();
  });
  if (acaoDobrar) {
    acaoDobrar.stop();
    acaoDobrar.timeScale = 1;
  }
  if (acaoRodas) {
    acaoRodas.stop();
    acaoRodas.timeScale = 1;
  }
  farolOn = false;
  luzFarol.intensity = 0;
  cena.background.set("#ffffff");
  setCam([2.2, 1.3, 2.2], [0, 0.55, 0], document.getElementById("cam_geral"));
};

// Loop de Renderização
let timer = new THREE.Timer();
let delta = 0;
let latencia_minima = 1 / 60;

function animar() {
  requestAnimationFrame(animar);

  timer.update();
  delta += timer.getDelta();
  if (delta < latencia_minima) return;

  misturador.update(Math.floor(delta / latencia_minima) * latencia_minima);
  controlos.update();
  renderer.render(cena, camara);
  delta = delta % latencia_minima;
}

animar();