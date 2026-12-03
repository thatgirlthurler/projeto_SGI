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

const btnAddCart = document.getElementById("btn-add-cart");
const precoBox = document.querySelector(".preco-box");
let timerMensagem = null;

if (btnAddCart) {
  btnAddCart.onclick = () => {
    const itens = obterCarrinho();
    itens.push({
      nome: "SEGWAY-NINEBOT E2 Pro E",
      preco: 250
    });
    guardarCarrinho(itens);

    if (precoBox) {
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
      timerMensagem = setTimeout(() => {
        msgEl.classList.remove("visivel");
      }, 2500);
    }
  };
}

if (btnLimparCarrinho) {
  btnLimparCarrinho.onclick = () => {
    guardarCarrinho([]);
  };
}

atualizarBadge();

// --- 4. Galeria de Fotos, Setas e Contorno Preto na Página do Produto ---
const modoFoto = document.getElementById("modo-foto");
const modo3D = document.getElementById("modo-3d");
const fotoPrincipal = document.getElementById("foto-principal");
const thumbs = document.querySelectorAll(".thumb-item");
const btnAtivar3D = document.getElementById("btn-ativar-3d");
const prevFotoBtn = document.getElementById("prev-foto");
const nextFotoBtn = document.getElementById("next-foto");

if (thumbs.length > 0 && fotoPrincipal) {
  let indiceFoto = 0;

  function selecionarMiniatura(indice) {
    indiceFoto = (indice + thumbs.length) % thumbs.length;

    thumbs.forEach((t) => {
      t.classList.remove("active");
      t.style.border = "3px solid transparent";
    });
    if (btnAtivar3D) {
      btnAtivar3D.classList.remove("active");
      btnAtivar3D.style.border = "3px solid transparent";
    }

    const thumbAtual = thumbs[indiceFoto];
    thumbAtual.classList.add("active");
    thumbAtual.style.border = "3px solid #000000";

    if (modo3D) modo3D.classList.add("oculto");
    if (modoFoto) modoFoto.classList.remove("oculto");
    fotoPrincipal.src = thumbAtual.dataset.img;
  }

  thumbs.forEach((btn, idx) => {
    btn.addEventListener("click", () => selecionarMiniatura(idx));
  });

  if (prevFotoBtn) {
    prevFotoBtn.addEventListener("click", () => selecionarMiniatura(indiceFoto - 1));
  }

  if (nextFotoBtn) {
    nextFotoBtn.addEventListener("click", () => selecionarMiniatura(indiceFoto + 1));
  }

  if (btnAtivar3D) {
    btnAtivar3D.addEventListener("click", () => {
      thumbs.forEach((t) => {
        t.classList.remove("active");
        t.style.border = "3px solid transparent";
      });
      btnAtivar3D.classList.add("active");
      btnAtivar3D.style.border = "3px solid #000000";

      if (modoFoto) modoFoto.classList.add("oculto");
      if (modo3D) modo3D.classList.remove("oculto");

      window.dispatchEvent(new Event("ativar-modo-3d"));
    });
  }

  selecionarMiniatura(0);
}