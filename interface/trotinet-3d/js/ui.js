// --- 1. Menu Lateral de Navegação ---
const btnAbrirMenu = document.getElementById("btn-abrir-menu");
const btnFecharMenu = document.getElementById("btn-fechar-menu");
const sideDrawer = document.getElementById("side-drawer");
const overlay = document.getElementById("menu-overlay");

// --- 2. Gaveta do Carrinho ---
const btnAbrirCarrinho = document.getElementById("btn-carrinho");
const btnFecharCarrinho = document.getElementById("btn-fechar-carrinho");
const cartDrawer = document.getElementById("cart-drawer");
const cartCountEl = document.getElementById("cart-count");
const cartItemsList = document.getElementById("cart-items-list");
const cartTotalValor = document.getElementById("cart-total-valor");
const btnLimparCarrinho = document.getElementById("btn-limpar-carrinho");

function fecharTudo() {
  if (sideDrawer) sideDrawer.classList.remove("aberto");
  if (cartDrawer) cartDrawer.classList.remove("aberto");
  if (overlay) overlay.classList.remove("aberto");
}

if (btnAbrirMenu) {
  btnAbrirMenu.onclick = () => {
    fecharTudo();
    if (sideDrawer) sideDrawer.classList.add("aberto");
    if (overlay) overlay.classList.add("aberto");
  };
}

if (btnAbrirCarrinho) {
  btnAbrirCarrinho.onclick = () => {
    fecharTudo();
    renderizarCarrinho();
    if (cartDrawer) cartDrawer.classList.add("aberto");
    if (overlay) overlay.classList.add("aberto");
  };
}

if (btnFecharMenu) btnFecharMenu.onclick = fecharTudo;
if (btnFecharCarrinho) btnFecharCarrinho.onclick = fecharTudo;
if (overlay) overlay.onclick = fecharTudo;

// --- 3. Gestão de Itens no Carrinho ---
function obterCarrinho() {
  try {
    return JSON.parse(localStorage.getItem("trotinet_itens") || "[]");
  } catch {
    return [];
  }
}

function guardarCarrinho(itens) {
  localStorage.setItem("trotinet_itens", JSON.stringify(itens));
  atualizarBadge();
  renderizarCarrinho();
}

// Usada pela página de produto (produto.js)
export function adicionarAoCarrinho(nome, preco) {
  const itens = obterCarrinho();
  itens.push({ nome, preco });
  guardarCarrinho(itens);
}

function atualizarBadge() {
  const itens = obterCarrinho();
  if (cartCountEl) {
    cartCountEl.textContent = itens.length;
  }
}

function renderizarCarrinho() {
  if (!cartItemsList || !cartTotalValor) return;
  const itens = obterCarrinho();
  cartItemsList.innerHTML = "";

  if (itens.length === 0) {
    cartItemsList.innerHTML = '<p class="cart-vazio">O teu carrinho está vazio.</p>';
    cartTotalValor.textContent = "0€";
    return;
  }

  let total = 0;
  itens.forEach((item, index) => {
    total += item.preco;
    const row = document.createElement("div");
    row.className = "cart-item-row";
    row.innerHTML = `
      <div>
        <strong>${item.nome}</strong>
        <div>${item.preco}€</div>
      </div>
      <button type="button" class="btn-remover-item" data-idx="${index}">✕</button>
    `;
    cartItemsList.appendChild(row);
  });

  cartTotalValor.textContent = `${total}€`;

  document.querySelectorAll(".btn-remover-item").forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.idx);
      const atuais = obterCarrinho();
      atuais.splice(idx, 1);
      guardarCarrinho(atuais);
    };
  });
}

if (btnLimparCarrinho) {
  btnLimparCarrinho.onclick = () => {
    guardarCarrinho([]);
  };
}

<<<<<<< HEAD
atualizarBadge();
=======
atualizarBadge();
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
