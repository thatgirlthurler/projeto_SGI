// =====================================================================
//  CATÁLOGO DE TROTINETES
//  Cada produto tem os seus próprios dados. Para mudar a página de
//  detalhe (produto.html?modelo=ID) basta editar aqui.
//
//  id      -> usado no link: produto.html?modelo=<id>
//  nome    -> nome curto (cartão da grelha), aceita <br>
//  titulo  -> título grande da página de detalhe, aceita <br>
//  preco   -> número (sem €), usado no carrinho e no total
//  imagens -> miniaturas e foto principal (por esta ordem)
//  specs   -> lista de características (aceita <strong>)
// =====================================================================

export const produtos = [
  {
    id: "segway-e3",
    nome: "Trotinete Elétrica<br>SEGWAY-NINEBOT E3",
    titulo: "Trotinete Elétrica SEGWAY-NINEBOT NINEBOT E2 Pro E<br>(750 W - Autonomia: 40 Km)",
    preco: 250,
    imagens: [
      "https://contents.mediadecathlon.com/m26777288/k$3b7e9b41b7a8828a0d34bcb65c02960c/picture.jpg?format=auto&f=3000x0",
      "https://www.worten.pt/i/0781ecaee7ff6f4d5a83f9c8c91cff607597b293",
      "https://www.worten.pt/i/c46468cf689ce012d4f890f7f047d25d411e6e83",
      "https://contents.mediadecathlon.com/m26777280/k$096c3dd4b1a40ecfba542c810d6d517f/picture.jpg?format=auto&f=969x0"
    ],
    specs: [
      "<strong>Desempenho:</strong> Motor traseiro de 750W (máx.), velocidade até 25 km/h e inclinação até 18%.",
      "<strong>Autonomia e Bateria:</strong> Bateria de 275 Wh (tecnologia RideyLONG) com autonomia até 40 km (Modo Eco a 15 km/h) ou 27 km (Modo Sport a 25 km/h). Gestão inteligente BMS com 6 níveis de proteção.",
      "<strong>Rodas e Tração:</strong> Pneus tubeless (sem câmara de ar) de 10\" à prova de fugas e Sistema de Controlo de Tração (TCS) antiderrapante.",
      "<strong>Segurança e Iluminação:</strong> Travão duplo (tambor dianteiro + eletrónico traseiro), luz dianteira antirreflexo (alcance de 13,5 m), luz de travão e piscas integrados no guiador.",
      "<strong>Design e Resistência:</strong> Dobrável, ecrã de 2,8\", carga máxima de 100 kg e resistência à água IPX4 (estrutura) / IPX6 (bateria).",
      "<strong>Conectividade:</strong> Compatível com a app Segway-Ninebot (Bluetooth) e integração com a rede <strong>Apple Find My</strong> nos dispositivos Apple."
    ]
  },
  {
    id: "ausom-l2",
    nome: "Trotinete Elétrica<br>Ausom L2 Max",
    titulo: "Trotinete Elétrica Ausom L2 Max",
    preco: 750,
    imagens: [
      "https://www.worten.pt/i/5df7cba6c89ac0c2be9ba89e62cb44a88ee18ec1",
      "https://www.worten.pt/i/57be67be08d5d581b2bf58aa8586c0be28c971ea",
      "https://www.worten.pt/i/01c964b3a0901bdadd4616d78a014eb8cc026d5c",
      "https://www.worten.pt/i/d16220a1ad9b04ebba17b1a58131626ba898cbe0"
    ],
    specs: [
      "<strong>Desempenho:</strong> (editar) potência do motor, velocidade máxima e inclinação.",
      "<strong>Autonomia e Bateria:</strong> (editar) capacidade da bateria e autonomia.",
      "<strong>Rodas e Tração:</strong> (editar) tamanho e tipo de pneus.",
      "<strong>Segurança e Iluminação:</strong> (editar) travões e luzes.",
      "<strong>Design e Resistência:</strong> (editar) peso, carga máxima e proteção IP."
    ]
  },
  {
    id: "GOODIS-GO",
    nome: "Trotinete Elétrica GOODIS GO 8.5'<br>(350 W - 450 W - Autonomia: 25 Km)",
    titulo: "Trotinete Elétrica GOODIS GO 8.5' (350 W - 450 W - Autonomia: 25 Km)",
    preco: 150,
    imagens: [
      "https://www.worten.pt/i/f5011b27da0dde33d696d2c37b87001acf8a12fd",
      "https://www.worten.pt/i/44e0dfedd60c61c5e51cc2364edbff9a25f48fd2",
      "https://www.worten.pt/i/3b6db949152f12f2ee99347330e23402742cd558",
      "https://www.worten.pt/i/cc7f4adcd7beaefa34afb35ce0249ef10903aad4"
    ],
    specs: [
      "<strong>Desempenho:</strong> (editar) potência do motor, velocidade máxima e inclinação.",
      "<strong>Autonomia e Bateria:</strong> (editar) capacidade da bateria e autonomia.",
      "<strong>Rodas e Tração:</strong> (editar) tamanho e tipo de pneus.",
      "<strong>Segurança e Iluminação:</strong> (editar) travões e luzes.",
      "<strong>Design e Resistência:</strong> (editar) peso, carga máxima e proteção IP."
    ]
  }
];

// Devolve o produto pelo id (ou o primeiro, se o id não existir)
export function obterProdutoPorId(id) {
  return produtos.find((p) => p.id === id) || produtos[0];
}

export function linkProduto(item) {
  return `./produto.html?modelo=${item.id}`;
}

// ----- Grelha do index.html (só corre se a grelha existir na página) -----
const grelha = document.getElementById("grelha-produtos");

if (grelha) {
  produtos.forEach((item) => {
    let indiceAtual = 0;
    const link = linkProduto(item);

    const card = document.createElement("article");
    card.className = "card-trotinete";
    card.innerHTML = `
      <div class="card-box-branca">
        <a href="${link}" class="card-img-link">
          <img src="${item.imagens[0]}" alt="${item.nome.replace(/<br>/g, " ")}">
        </a>
        <button type="button" class="seta-card" title="Próxima imagem">›</button>
      </div>
      <a href="${link}" class="card-nome">${item.nome}</a>
      <span class="card-preco">${item.preco}€</span>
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
}