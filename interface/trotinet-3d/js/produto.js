<<<<<<< HEAD
import { obterProdutoPorId, MODELO_3D_PADRAO } from "./catalogo.js";
=======
import { obterProdutoPorId } from "./catalogo.js";
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
import { adicionarAoCarrinho } from "./ui.js";

// --- 1. Descobrir qual o produto pelo URL (?modelo=...) ---
const params = new URLSearchParams(window.location.search);
const modeloId = (params.get("modelo") || "").toLowerCase();
const produto = obterProdutoPorId(modeloId);
const nomeLimpo = produto.nome.replace(/<br>/g, " ");
const isGoodis = modeloId.includes("goodis") || nomeLimpo.toLowerCase().includes("goodis");

// --- 2. Preencher título, preço e características ---
document.title = `trotiNET | ${nomeLimpo}`;
document.getElementById("produto-titulo").innerHTML = produto.titulo || produto.nome;
document.getElementById("produto-preco").textContent = `${produto.preco}€`;
document.getElementById("produto-specs").innerHTML = produto.specs
  .map((s) => `<li>${s}</li>`)
  .join("");

// --- 3. Galeria: miniaturas criadas a partir das imagens do catálogo ---
const thumbsColuna = document.getElementById("produto-thumbs");
const btnAtivar3D = document.getElementById("btn-ativar-3d");
const modoFoto = document.getElementById("modo-foto");
const modo3D = document.getElementById("modo-3d");
const fotoPrincipal = document.getElementById("foto-principal");

// Mostrar o botão 3D APENAS na trotinete GOODIS
if (!isGoodis) {
  if (btnAtivar3D) btnAtivar3D.style.display = "none";
  if (modo3D) modo3D.classList.add("oculto");
}

const thumbs = produto.imagens.map((src, idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "thumb-item";
  btn.innerHTML = `<img src="${src}" alt="${nomeLimpo} - vista ${idx + 1}">`;
  btn.addEventListener("click", () => selecionarFoto(idx));
  thumbsColuna.insertBefore(btn, btnAtivar3D);
  return btn;
});

let indiceFoto = 0;

function limparSelecao() {
  [...thumbs, btnAtivar3D].forEach((t) => {
    if (!t) return;
    t.classList.remove("active");
    t.style.border = "3px solid transparent";
  });
}

function selecionarFoto(indice) {
  indiceFoto = (indice + thumbs.length) % thumbs.length;
  limparSelecao();

  const thumbAtual = thumbs[indiceFoto];
  thumbAtual.classList.add("active");
  thumbAtual.style.border = "3px solid #000000";

  if (modo3D) modo3D.classList.add("oculto");
  if (modoFoto) modoFoto.classList.remove("oculto");
  fotoPrincipal.src = produto.imagens[indiceFoto];
  fotoPrincipal.alt = nomeLimpo;
}

document.getElementById("prev-foto").addEventListener("click", () => selecionarFoto(indiceFoto - 1));
document.getElementById("next-foto").addEventListener("click", () => selecionarFoto(indiceFoto + 1));

if (btnAtivar3D && isGoodis) {
  btnAtivar3D.addEventListener("click", () => {
    limparSelecao();
    btnAtivar3D.classList.add("active");
    btnAtivar3D.style.border = "3px solid #000000";

    if (modoFoto) modoFoto.classList.add("oculto");
    if (modo3D) modo3D.classList.remove("oculto");

    window.dispatchEvent(new Event("ativar-modo-3d"));
  });
}

selecionarFoto(0);

<<<<<<< HEAD
// --- 4. Adicionar ao carrinho (usa o nome e preço do produto atual) ---
=======
// --- 4. Adicionar ao carrinho ---
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
const btnAddCart = document.getElementById("btn-add-cart");
const precoBox = document.querySelector(".preco-box");
let timerMensagem = null;

btnAddCart.addEventListener("click", () => {
  adicionarAoCarrinho(nomeLimpo, produto.preco);

  let msgEl = document.getElementById("msg-carrinho-sucesso");
  if (!msgEl) {
    msgEl = document.createElement("div");
    msgEl.id = "msg-carrinho-sucesso";
    msgEl.className = "msg-carrinho-sucesso";
    precoBox.parentNode.insertBefore(msgEl, precoBox);
  }
  msgEl.textContent = "produto adicionado ao carrinho";
  msgEl.classList.add("visivel");

  clearTimeout(timerMensagem);
  timerMensagem = setTimeout(() => msgEl.classList.remove("visivel"), 2500);
<<<<<<< HEAD
});
=======
});
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
