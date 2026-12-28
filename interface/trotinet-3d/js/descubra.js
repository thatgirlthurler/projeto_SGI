import { produtos, linkProduto } from "./catalogo.js";
import { listaAcessorios } from "./acessorios.js";
import { ligarBotaoGosto } from "./gostos.js";

// Fila "Descubra mais" no fundo das páginas de detalhe: todos os outros
// produtos da loja, primeiro os do mesmo tipo do que está a ser visto.
function criarItem({ id, nome, precoTexto, imagem, link, svgFallback }) {
  const nomeLimpo = nome.replace(/<br>/g, " ");
  const item = document.createElement("li");
  item.className = "descubra-item";
  item.innerHTML = `
    <a href="${link}" class="descubra-link">
      <span class="descubra-img"><img src="${imagem}" alt="" loading="lazy"></span>
      <strong class="descubra-preco">${precoTexto}</strong>
      <span class="descubra-nome" title="${nomeLimpo}">${nomeLimpo}</span>
    </a>
    <button type="button" class="btn-gosto"></button>
  `;

  if (svgFallback) {
    item.querySelector("img").onerror = () => {
      item.querySelector(".descubra-img").innerHTML = svgFallback;
    };
  }
  ligarBotaoGosto(item.querySelector(".btn-gosto"), id);
  return item;
}

export function preencherDescubra(idAtual) {
  const trotinetes = produtos.map((p) => ({
    ...p,
    precoTexto: `${p.preco}€`,
    imagem: p.imagens[0],
    link: linkProduto(p)
  }));
  const acessorios = listaAcessorios.map((a) => ({ ...a, imagem: a.imagens[0] }));

  const eAcessorio = acessorios.some((a) => a.id === idAtual);
  const todos = eAcessorio ? [...acessorios, ...trotinetes] : [...trotinetes, ...acessorios];

  document
    .getElementById("descubra-lista")
    .replaceChildren(...todos.filter((p) => p.id !== idAtual).map(criarItem));
}
