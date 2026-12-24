import { listaAcessorios } from "./acessorios.js";
import { criarLinha } from "./layout-linhas.js";

// =====================================================================
//  CATÁLOGO DE TROTINETES
//  Cada produto tem os seus próprios dados. Para mudar a página de
//  detalhe (produto.html?modelo=ID) basta editar aqui.
//
//  modelo3d -> (opcional) ficheiro .gltf deste produto no configurador 3D;
//              sem isto usa o modelo por defeito
//  destaque -> true = aparece também no index ("Trotinetes em destaque");
//              sem isto, só aparece em trotinetes.html
//  id      -> usado no link: produto.html?modelo=<id>
//  nome    -> nome do cartão da grelha (index), aceita <br>
//  nomeCurto -> nome na página trotinetes.html (sem "Trotinete Elétrica")
//  descricao -> frase curta na página trotinetes.html
//  titulo  -> título grande da página de detalhe, aceita <br>
//  preco   -> número (sem €), usado no carrinho e no total
//  imagens -> miniaturas e foto principal (por esta ordem)
//  specs   -> lista de características (aceita <strong>)
// =====================================================================

export const MODELO_3D_PADRAO = "../blender/trotinete.gltf";

export const produtos = [
  {
    id: "segway-e3",
    destaque: true,
    modelo3d: "../blender/trotinete.gltf",
    nomeCurto: "SEGWAY-NINEBOT E3",
    descricao: "Uma trotinete elétrica de visual sóbrio, com guiador reto e plataforma para os pés.",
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
    destaque: true,
    modelo3d: "../blender/trotinete_ausom.gltf",
    nomeCurto: "Ausom L2 Max",
    descricao: "Uma trotinete elétrica com pneus robustos e uma plataforma larga para os pés.",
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
    destaque: true,
    modelo3d: "../blender/trotinete_goodis.gltf",
    nomeCurto: "GOODIS GO 8.5'",
    descricao: "Uma trotinete elétrica de 8.5'' com motor de 350 W a 450 W e autonomia até 25 km.",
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
  },
  {
    id: "trotinete-4",
    nome: "Trotinete Elétrica<br>Modelo 4 (editar)",
    titulo: "Trotinete Elétrica Modelo 4 (editar)",
    descricao: "(editar) descrição curta do produto.",
    preco: 200,
    imagens: [
      "./img/segway-dobrada.png",
      "./img/segway-frente.png"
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
    id: "trotinete-5",
    nome: "Trotinete Elétrica<br>Modelo 5 (editar)",
    titulo: "Trotinete Elétrica Modelo 5 (editar)",
    descricao: "(editar) descrição curta do produto.",
    preco: 300,
    imagens: [
      "./img/segway-frente.png",
      "./img/segway-dobrada.png"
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
    id: "trotinete-6",
    nome: "Trotinete Elétrica<br>Modelo 6 (editar)",
    titulo: "Trotinete Elétrica Modelo 6 (editar)",
    descricao: "(editar) descrição curta do produto.",
    preco: 400,
    imagens: [
      "./img/ladped-tx01.png",
      "./img/segway-dobrada.png"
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

// ----- Cartões do index.html (só correm se as grelhas existirem na página) -----
function criarCard({ nome, precoTexto, imagens, link, svgFallback }) {
  let indice = 0;
  const nomeLimpo = nome.replace(/<br>/g, " ");

  const card = document.createElement("article");
  card.className = "card-trotinete";
  card.innerHTML = `
    <div class="card-box-branca">
      <button type="button" class="seta-card seta-card-esq" title="Imagem anterior">‹</button>
      <a href="${link}" class="card-img-link">
        <img src="${imagens[0]}" alt="${nomeLimpo}">
      </a>
      <button type="button" class="seta-card" title="Próxima imagem">›</button>
    </div>
    <a href="${link}" class="card-nome">${nome}</a>
    <span class="card-preco">${precoTexto}</span>
  `;

  const imgBox = card.querySelector(".card-img-link");
  const imgEl = card.querySelector("img");

  if (svgFallback) {
    imgEl.onerror = () => {
      imgBox.innerHTML = svgFallback;
    };
  }

  function mudarImagem(passo, e) {
    e.preventDefault();
    e.stopPropagation();
    indice = (indice + passo + imagens.length) % imagens.length;
    if (imgEl.parentNode) imgEl.src = imagens[indice];
  }

  card.querySelector(".seta-card-esq").onclick = (e) => mudarImagem(-1, e);
  card.querySelector(".seta-card:not(.seta-card-esq)").onclick = (e) => mudarImagem(1, e);

  return card;
}

const grelha = document.getElementById("grelha-produtos");
if (grelha) {
  // trotinetes.html usa data-layout="linhas"; o index usa cartões em grelha
  const emLinhas = grelha.dataset.layout === "linhas";

  const lista = emLinhas ? produtos : produtos.filter((p) => p.destaque);

  lista.forEach((item) => {
    const dados = {
      nome: item.nome,
      descricao: item.descricao,
      precoTexto: `${item.preco}€`,
      imagens: item.imagens,
      link: linkProduto(item)
    };
    grelha.appendChild(emLinhas ? criarLinha(dados) : criarCard(dados));
  });
}

const grelhaAcessoriosIndex = document.getElementById("grelha-acessorios-index");
if (grelhaAcessoriosIndex) {
  listaAcessorios.forEach((item) => {
    grelhaAcessoriosIndex.appendChild(criarCard(item));
  });
}