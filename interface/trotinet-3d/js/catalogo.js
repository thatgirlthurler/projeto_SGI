const produtos = [
  {
    id: "segway-e3",
    nome: "Trotinete Elétrica<br>SEGWAY-NINEBOT E3",
    preco: "250€",
    imagens: [
      "./img/segway-e3.png",
      "./img/segway-dobrada.png",
      "./img/segway-frente.png"
    ],
    link: "./produto.html?modelo=segway-e3"
  },
  {
    id: "ausom-l2",
    nome: "Trotinete Elétrica<br>Ausom L2 Max",
    preco: "750€",
    imagens: [
      "./img/ausom-l2.png",
      "./img/segway-dobrada.png",
      "./img/segway-frente.png"
    ],
    link: "./produto.html?modelo=ausom-l2"
  },
  {
    id: "ladped-tx01",
    nome: "Trotinete Elétrica<br>LADPED Tx01",
    preco: "150€",
    imagens: [
      "./img/ladped-tx01.png",
      "./img/segway-dobrada.png",
      "./img/segway-frente.png"
    ],
    link: "./produto.html?modelo=ladped-tx01"
  }
];

const grelha = document.getElementById("grelha-produtos");

produtos.forEach((item) => {
  let indiceAtual = 0;

  const card = document.createElement("article");
  card.className = "card-trotinete";
  card.innerHTML = `
    <div class="card-box-branca">
      <a href="${item.link}" class="card-img-link">
        <img src="${item.imagens[0]}" alt="${item.nome.replace('<br>', ' ')}">
      </a>
      <button type="button" class="seta-card" title="Próxima imagem">›</button>
    </div>
    <a href="${item.link}" class="card-nome">${item.nome}</a>
    <span class="card-preco">${item.preco}</span>
  `;

  const imgEl = card.querySelector("img");
  const btnSeta = card.querySelector(".seta-card");

  btnSeta.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    indiceAtual = (indiceAtual + 1) % item.imagens.length;
    imgEl.src = item.imagens[indiceAtual];
  };

  grelha.appendChild(card);
});