import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const paramsUrl = new URLSearchParams(window.location.search);
const modeloAtual = (paramsUrl.get("modelo") || "").toLowerCase();
const isProdutoGoodis =
  modeloAtual.includes("goodis") ||
  document.title.toLowerCase().includes("goodis");

if (isProdutoGoodis) {
  let cena = new THREE.Scene();
  cena.background = new THREE.Color("#ffffff");
  window.cena = cena;

  let menuCanvas = document.getElementById("meuCanvas");
  let camara = new THREE.PerspectiveCamera(45, 520 / 430, 0.1, 500);
  camara.position.set(2.2, 1.3, 2.2);

  let renderer = new THREE.WebGLRenderer({ canvas: menuCanvas, antialias: true });
  renderer.setSize(520, 430);
  renderer.shadowMap.enabled = true;

  // Iluminação equilibrada (sem estourar o branco)
  const luzAmbiente = new THREE.AmbientLight("#ffffff", 1.1);
  cena.add(luzAmbiente);

  const luzDirecional = new THREE.DirectionalLight("#ffffff", 1.6);
  luzDirecional.position.set(3, 5, 3);
  luzDirecional.castShadow = true;
  cena.add(luzDirecional);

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

  // Arrays separados de peças
  let malhasPintaveis = [];
  let malhasFarol = [];
  let malhasLanterna = [];

  let misturador = new THREE.AnimationMixer(cena);
  let acaoConduzir = null;
  let acaoAvancar = null;
  let acaoDobrar = null;
  let acaoAtual = null;

  let conduzindo = false;
  let avancando = false;
  let dobrada = false;
  let farolAceso = true; // Começa aceso
  let animacaoEmCurso = false;

  const btnPlay = document.getElementById("btn_play");
  const btnAvancar = document.getElementById("btn_avancar");
  const btnDobrar = document.getElementById("btn_dobrar");
  const btnFarol = document.getElementById("btn_farol");
  const btnParar = document.getElementById("btn_parar");

  function atualizarEstadoVisualLuzes(aceso) {
    if (btnFarol) btnFarol.classList.toggle("active", aceso);

    malhasFarol.forEach((mesh) => {
      mesh.material.color.set(aceso ? "#fffbeb" : "#1f2937");
      mesh.material.emissive.set(aceso ? "#fde047" : "#000000");
      mesh.material.emissiveIntensity = aceso ? 1.8 : 0;
    });

    malhasLanterna.forEach((mesh) => {
      mesh.material.color.set(aceso ? "#ef4444" : "#3b0a0a");
      mesh.material.emissive.set(aceso ? "#ff0000" : "#000000");
      mesh.material.emissiveIntensity = aceso ? 1.8 : 0;
    });
  }

  function pintarTrotinete(corHex) {
    malhasPintaveis.forEach((mesh) => {
      mesh.material.color.set(corHex);
    });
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
      btnParar.disabled = !animacaoEmCurso;
      btnParar.classList.toggle("active", animacaoEmCurso);
    }

    botoes.forEach(({ el, ativo }) => {
      if (!el) return;
      if (animacaoEmCurso) {
        el.disabled = true;
      } else if (el === btnFarol) {
        el.disabled = false;
      } else {
        el.disabled = haMovimentoAtivo && !ativo;
      }
    });
  }

  // Carregar GLTF da GOODIS
  let carregador = new GLTFLoader();
  carregador.load(
    "../blender/trotinete_goodis.gltf",
    function (gltf) {
      const modelo = gltf.scene;

      // Auto-centrar e ajustar escala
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

      modelo.traverse(function (x) {
        if (x.isMesh && x.material) {
          x.castShadow = true;
          x.receiveShadow = true;

          // IMPORTANTE: Clona o material de cada peça para nunca misturar cores ou emissões!
          x.material = x.material.clone();
          x.material.emissive = new THREE.Color("#000000");
          x.material.emissiveIntensity = 0;

          const nome = (x.name || "").toLowerCase();

          // 1. Apenas a lente do farol dianteiro
          if (nome.includes("farol_lente")) {
            malhasFarol.push(x);
          }
          // 2. Apenas a lanterna traseira
          else if (nome.includes("lanterna_traseira")) {
            malhasLanterna.push(x);
          }
          // 3. Peças da carroçaria que mudam de cor (começam pretas)
          else if (
            nome.includes("plataforma_corpo") ||
            nome.includes("coluna_tubo_principal") ||
            nome.includes("coluna_tubo_superior") ||
            nome.includes("guarda_lamas") ||
            nome.includes("braco_") ||
            nome.includes("apoio_pe_traseiro") ||
            nome.includes("pescoco_direcao")
          ) {
            malhasPintaveis.push(x);
          }
          // 4. Mantém detalhes âmbar/dourados originais e escurece o resto (pneus/ferragens)
          else if (
            !nome.includes("ambar") &&
            !nome.includes("amarela") &&
            !nome.includes("porca")
          ) {
            x.material.color.set("#18181b");
          }
        }
      });

      // Garante que a trotinete começa PRETA e com o farol ACESO
      pintarTrotinete("#18181b");
      atualizarEstadoVisualLuzes(true);

      // Mapear as 3 animações de movimento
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
        }
      });

      atualizarEstadoBotoes();
    },
    undefined,
    function (erro) {
      console.error("Erro ao carregar ../blender/trotinete_goodis.gltf:", erro);
    }
  );

  // Redimensiona o canvas ao abrir o separador 3D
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

  // --- Botões de Cores ---
  const btnPreto = document.getElementById("btn_cor_preto");
  const btnRoxo = document.getElementById("btn_cor_roxo");
  const btnRosa = document.getElementById("btn_cor_rosa");
  const btnVermelho = document.getElementById("btn_cor_vermelho");

  if (btnPreto) btnPreto.onclick = () => pintarTrotinete("#18181b");
  if (btnRoxo) btnRoxo.onclick = () => pintarTrotinete("#7E72BA");
  if (btnRosa) btnRosa.onclick = () => pintarTrotinete("#B03E78");
  if (btnVermelho) btnVermelho.onclick = () => pintarTrotinete("#dc2626");

  // --- Controlo Exclusivo das Animações ---
  misturador.addEventListener("finished", (evento) => {
    animacaoEmCurso = false;
    acaoAtual = null;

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
    acaoAtual = acao;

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
      acaoAtual = acaoConduzir;
      btnPlay.classList.add("active");

      if (acaoConduzir.time >= acaoConduzir.getClip().duration) {
        acaoConduzir.reset();
      }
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

  // Botão Farol: Liga e desliga apenas a lente do farol e a lanterna traseira
  if (btnFarol) {
    btnFarol.onclick = () => {
      if (animacaoEmCurso) return;
      farolAceso = !farolAceso;
      atualizarEstadoVisualLuzes(farolAceso);
    };
  }

  // Botão Parar
  if (btnParar) {
    btnParar.onclick = () => {
      if (!animacaoEmCurso || !acaoAtual) return;

      acaoAtual.paused = true;
      animacaoEmCurso = false;

      if (acaoAtual === acaoConduzir) {
        conduzindo = false;
        if (btnPlay) btnPlay.classList.remove("active");
      }

      atualizarEstadoBotoes();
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