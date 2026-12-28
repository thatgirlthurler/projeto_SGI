const listaAcessorios = [
  {
    id: "capacete-urbano",
<<<<<<< HEAD
    descricao: "Capacete com luz traseira LED integrada e ajuste universal.",
    categoria: "Acessório",
    descricao: "Capacete leve com luz traseira LED integrada, boa ventilação e ajuste universal.",
=======
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
    nome: "Capacete Urbano LED<br>SEGWAY-NINEBOT Pro",
    precoTexto: "45€",
    precoValor: 45,
    imagens: [
      "./img/capacete.png",
      "./img/capacete-lado.png",
      "./img/capacete-tras.png"
    ],
    link: "./acessorio-detalhe.html?item=capacete-urbano",
    svgFallback: `
      <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3a8 8 0 0 0-8 8v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3a8 8 0 0 0-8-8Z"/>
        <path d="M4 13h16"/><path d="M8 16l2 4h4l2-4"/>
      </svg>
    `
  },
  {
    id: "cadeado-aco",
<<<<<<< HEAD
    descricao: "Cadeado dobrável de aço temperado com 85 cm de comprimento.",
    categoria: "Acessório",
    descricao: "Cadeado dobrável em aço temperado, com revestimento que protege a pintura da trotinete.",
=======
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
    nome: "Cadeado Dobrável<br>Alta Segurança trotiNET",
    precoTexto: "30€",
    precoValor: 30,
    imagens: [
      "./img/cadeado.png",
      "./img/cadeado-aberto.png",
      "./img/cadeado-suporte.png"
    ],
    link: "./acessorio-detalhe.html?item=cadeado-aco",
    svgFallback: `
      <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="5" y="11" width="14" height="10" rx="2"/>
        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
        <circle cx="12" cy="16" r="1"/>
      </svg>
    `
  },
  {
    id: "bolsa-guiador",
<<<<<<< HEAD
    descricao: "Bolsa impermeável de 3 litros com fixação ao guiador.",
    categoria: "Acessório",
    descricao: "Bolsa impermeável de 3 litros para levares telemóvel, chaves e carregador no guiador.",
=======
>>>>>>> parent of 9cca5a9 (Substitui a primeira versão do site pela nova)
    nome: "Bolsa Impermeável<br>de Guiador 3L",
    precoTexto: "25€",
    precoValor: 25,
    imagens: [
      "./img/bolsa.png",
      "./img/bolsa-interior.png",
      "./img/bolsa-montada.png"
    ],
    link: "./acessorio-detalhe.html?item=bolsa-guiador",
    svgFallback: `
      <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="#18181b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="6" y="6" width="12" height="14" rx="3"/>
        <path d="M6 10h12"/><path d="M9 6V4h6v2"/>
      </svg>
    `
  }
];

const grelhaAcessorios = document.getElementById("grelha-acessorios");

function adicionarAcessorioAoCarrinho(nomeLimpo, precoValor, botaoEl) {
  let itens = [];
  try {
    itens = JSON.parse(localStorage.getItem("trotinet_itens") || "[]");
  } catch {
    itens = [];
  }

  itens.push({ nome: nomeLimpo, preco: precoValor });
  localStorage.setItem("trotinet_itens", JSON.stringify(itens));

  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = itens.length;

  const card = botaoEl.closest(".card-trotinete");
  let msg = card.querySelector(".msg-carrinho-sucesso");
  if (!msg) {
    msg = document.createElement("div");
    msg.className = "msg-carrinho-sucesso";
    card.insertBefore(msg, botaoEl);
  }
  msg.textContent = "produto adicionado ao carrinho";
  msg.classList.add("visivel");

  clearTimeout(msg._timer);
  msg._timer = setTimeout(() => {
    msg.classList.remove("visivel");
  }, 2200);
}

listaAcessorios.forEach((item) => {
  let indice = 0;
  const nomeLimpo = item.nome.replace("<br>", " ");

  const card = document.createElement("article");
  card.className = "card-trotinete";
  card.innerHTML = `
    <div class="card-box-branca">
      <a href="${item.link}" class="card-img-link" title="Ver mais fotos">
        <img src="${item.imagens[0]}" alt="${nomeLimpo}">
      </a>
      <button type="button" class="seta-card" title="Próxima foto">›</button>
    </div>
    <a href="${item.link}" class="card-nome">${item.nome}</a>
    <span class="card-preco" style="margin-bottom: 12px;">${item.precoTexto}</span>
    <button type="button" class="btn-carrinho-roxo">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </svg>
      adicionar ao carrinho
    </button>
  `;

  const imgBox = card.querySelector(".card-img-link");
  const imgEl = card.querySelector("img");

  imgEl.onerror = () => {
    imgBox.innerHTML = item.svgFallback;
  };

  const btnSeta = card.querySelector(".seta-card");
  btnSeta.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    indice = (indice + 1) % item.imagens.length;
    if (imgEl && imgEl.parentNode) {
      imgEl.src = item.imagens[indice];
    }
  };

  const btnAdd = card.querySelector(".btn-carrinho-roxo");
  btnAdd.onclick = () => adicionarAcessorioAoCarrinho(nomeLimpo, item.precoValor, btnAdd);

  grelhaAcessorios.appendChild(card);
});