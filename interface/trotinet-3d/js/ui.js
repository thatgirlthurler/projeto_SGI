import { produtos, linkProduto } from "./catalogo.js";
import { listaAcessorios } from "./acessorios.js";
import { obterGostos, alternarGosto, limparGostos, aoMudarGostos } from "./gostos.js";
import { abrirComparacao } from "./comparar.js";

// --- 1. Menu Lateral de Navegação ---
const btnAbrirMenu = document.getElementById("btn-abrir-menu");
const btnFecharMenu = document.getElementById("btn-fechar-menu");
const sideDrawer = document.getElementById("side-drawer");
const overlay = document.getElementById("menu-overlay");

// --- 2. Painel dos Gostos ---
const btnAbrirGostos = document.getElementById("btn-gostos");
const btnFecharGostos = document.getElementById("btn-fechar-gostos");
const gostosDrawer = document.getElementById("gostos-drawer");
const gostosCount = document.getElementById("gostos-count");
const listaTrotinetesEl = document.getElementById("gostos-trotinetes");
const listaAcessoriosEl = document.getElementById("gostos-acessorios");
const ajudaComparar = document.getElementById("gostos-ajuda");
const btnComparar = document.getElementById("btn-comparar");
const btnLimparGostos = document.getElementById("btn-limpar-gostos");

function fecharTudo() {
  sideDrawer.classList.remove("aberto");
  gostosDrawer.classList.remove("aberto");
  overlay.classList.remove("aberto");
}

function abrirPainel(painel) {
  fecharTudo();
  painel.classList.add("aberto");
  overlay.classList.add("aberto");
}

btnAbrirMenu.onclick = () => abrirPainel(sideDrawer);
btnAbrirGostos.onclick = () => abrirPainel(gostosDrawer);
btnFecharMenu.onclick = fecharTudo;
btnFecharGostos.onclick = fecharTudo;
overlay.onclick = fecharTudo;

// --- 3. Lista de Gostos e escolha das trotinetes a comparar ---
const paraComparar = new Set(); // ids das trotinetes selecionadas

function criarItem({ id, nome, precoTexto, imagem, link }, comparavel) {
  const nomeLimpo = nome.replace(/<br>/g, " ");
  const item = document.createElement("li");
  item.className = "gosto-item";
  item.innerHTML = `
    <img src="${imagem}" alt="">
    <div class="gosto-info">
      <a href="${link}" class="gosto-nome">${nomeLimpo}</a>
      <span>${precoTexto}</span>
      ${comparavel ? '<label class="gosto-comparar"><input type="checkbox"> Comparar</label>' : ""}
    </div>
    <button type="button" class="btn-remover-item" title="Remover dos gostos">✕</button>
  `;
  item.querySelector(".btn-remover-item").setAttribute("aria-label", `Remover ${nomeLimpo} dos gostos`);
  item.querySelector(".btn-remover-item").onclick = () => alternarGosto(id);

  if (comparavel) {
    const caixa = item.querySelector("input");
    caixa.checked = paraComparar.has(id);
    caixa.onchange = () => {
      if (caixa.checked) paraComparar.add(id);
      else paraComparar.delete(id);
      atualizarComparar();
    };
  }
  return item;
}

function preencherLista(el, itens, comparavel, textoVazio) {
  if (itens.length === 0) {
    el.innerHTML = `<li class="gostos-vazio">${textoVazio}</li>`;
    return;
  }
  el.replaceChildren(...itens.map((i) => criarItem(i, comparavel)));
}

function atualizarComparar() {
  const total = paraComparar.size;
  btnComparar.disabled = total < 2;
  btnComparar.textContent = total ? `Comparar (${total})` : "Comparar";
  ajudaComparar.hidden = total >= 2;
}

function renderizarGostos() {
  const ids = obterGostos();
  const trotinetes = produtos.filter((p) => ids.includes(p.id));
  const acessorios = listaAcessorios.filter((a) => ids.includes(a.id));

  // Uma trotinete que saiu dos gostos deixa de estar selecionada
  paraComparar.forEach((id) => {
    if (!ids.includes(id)) paraComparar.delete(id);
  });

  preencherLista(
    listaTrotinetesEl,
    trotinetes.map((p) => ({
      id: p.id,
      nome: p.nome,
      precoTexto: `${p.preco}€`,
      imagem: p.imagens[0],
      link: linkProduto(p)
    })),
    true,
    "Ainda não gostaste de nenhuma trotinete."
  );
  preencherLista(
    listaAcessoriosEl,
    acessorios.map((a) => ({ ...a, imagem: a.imagens[0] })),
    false,
    "Ainda não gostaste de nenhum acessório."
  );

  const total = trotinetes.length + acessorios.length;
  gostosCount.textContent = total;
  btnLimparGostos.disabled = total === 0;
  atualizarComparar();
}

btnComparar.onclick = () => abrirComparacao(produtos.filter((p) => paraComparar.has(p.id)));
btnLimparGostos.onclick = limparGostos;

aoMudarGostos(renderizarGostos);
renderizarGostos();
