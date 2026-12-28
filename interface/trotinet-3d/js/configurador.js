import { produtos, linkProduto, MODELO_3D_PADRAO } from "./catalogo.js";

const lista = document.getElementById("cfg-lista");
const nomeEl = document.getElementById("cfg-nome");
const precoEl = document.getElementById("cfg-preco");
const linkEl = document.getElementById("cfg-link");

function nomeLimpo(p) {
  return p.nome.replace(/<br>/g, " ");
}

function redimensionar() {
  window.dispatchEvent(new Event("ativar-modo-3d")); // o main.js ajusta o canvas
}

function escolher(produto, atualizarUrl = true) {
  lista.querySelectorAll(".cfg-opcao").forEach((b) => {
    b.classList.toggle("active", b.dataset.id === produto.id);
  });

  nomeEl.textContent = nomeLimpo(produto);
  precoEl.textContent = `${produto.preco}€`;
  linkEl.href = linkProduto(produto);

  window.dispatchEvent(
    new CustomEvent("trocar-modelo", {
      detail: { url: produto.modelo3d || MODELO_3D_PADRAO }
    })
  );

  if (atualizarUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("modelo", produto.id);
    window.history.replaceState(null, "", url);
  }
}

produtos.forEach((p) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "cfg-opcao";
  btn.dataset.id = p.id;
  btn.innerHTML = `<span>${nomeLimpo(p)}</span><strong>${p.preco}€</strong>`;
  btn.addEventListener("click", () => escolher(p));
  lista.appendChild(btn);
});

const idInicial = new URLSearchParams(window.location.search).get("modelo");
escolher(produtos.find((p) => p.id === idInicial) || produtos[0], false);

redimensionar();
window.addEventListener("resize", redimensionar);