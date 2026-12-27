import { listaAcessorios } from "./acessorios.js";
import { criarLinha } from "./layout-linhas.js";
import { ligarBotaoGosto } from "./gostos.js";

// =====================================================================
//  CATÁLOGO DE TROTINETES
//  Cada produto tem os seus próprios dados. Para mudar a página de
//  detalhe (produto.html?modelo=ID) basta editar aqui.
//
//  modelo3d -> (opcional) ficheiro .glb deste produto no configurador 3D;
//              sem isto usa o modelo por defeito
//  destaque -> true = aparece também no index ("Trotinetes em destaque");
//              sem isto, só aparece em trotinetes.html
//  id      -> usado no link: produto.html?modelo=<id>
//  nome    -> nome do cartão da grelha (index), aceita <br>
//  nomeCurto -> nome na página trotinetes.html (sem "Trotinete Elétrica")
//  descricao -> frase curta na página trotinetes.html
//  titulo  -> título grande da página de detalhe, aceita <br>
//  preco   -> número (sem €), usado nos cartões, nos gostos e na comparação
//  imagens -> miniaturas e foto principal (por esta ordem)
//  specs   -> lista de características (aceita <strong>). O <strong>Título:</strong>
//              decide em que linha da comparação aparecem (ver comparar.js)
// =====================================================================

export const MODELO_3D_PADRAO = "../blender/v2/segway.glb";

export const produtos = [
  {
    id: "segway-e3",
    destaque: true,
    modelo3d: "../blender/v2/segway.glb",
    nomeCurto: "SEGWAY-NINEBOT E3",
    descricao: "Uma trotinete elétrica de visual sóbrio, com guiador reto e plataforma para os pés.",
    nome: "Trotinete Elétrica<br>SEGWAY-NINEBOT E3",
    titulo: "Trotinete Elétrica SEGWAY-NINEBOT NINEBOT E2 Pro E<br>(750 W - Autonomia: 40 Km)",
    preco: 249.99,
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
    modelo3d: "../blender/v2/ausom.glb",
    nomeCurto: "Ausom L2 Max",
    descricao: "Uma trotinete elétrica com pneus robustos e uma plataforma larga para os pés.",
    nome: "Trotinete Elétrica<br>Ausom L2 Max",
    titulo: "Trotinete Elétrica Ausom L2 Max",
    preco: 749.99,
    imagens: [
      "https://www.worten.pt/i/5df7cba6c89ac0c2be9ba89e62cb44a88ee18ec1",
      "https://www.worten.pt/i/57be67be08d5d581b2bf58aa8586c0be28c971ea",
      "https://www.worten.pt/i/01c964b3a0901bdadd4616d78a014eb8cc026d5c",
      "https://www.worten.pt/i/d16220a1ad9b04ebba17b1a58131626ba898cbe0"
    ],
    specs: [
      "<strong>Desempenho:</strong> Motor traseiro sem escovas de 1000 W, velocidade até 50 km/h e inclinação até 46% (indicada pelo fabricante).",
      "<strong>Autonomia e Bateria:</strong> Bateria de 48 V e 998,4 Wh, com autonomia até 90 km (indicada pelo fabricante).",
      "<strong>Rodas e Tração:</strong> Pneus tubeless (sem câmara de ar) de 10 x 3\" e suspensão dianteira e traseira ajustável.",
      "<strong>Segurança e Iluminação:</strong> Travões de disco mecânicos com travão motor eletrónico, luz LED, luz de travão e piscas. Bloqueio por cartão NFC ou código.",
      "<strong>Design e Resistência:</strong> Dobrável, ecrã LCD a cores de 4,5\", peso de 30 kg, carga máxima de 130 kg e proteção IP54."
    ]
  },
  {
    id: "GOODIS-GO",
    destaque: true,
    modelo3d: "../blender/v2/goodis.glb",
    nomeCurto: "GOODIS GO 8.5'",
    descricao: "Uma trotinete elétrica de 8.5'' com motor de 350 W a 450 W e autonomia até 25 km.",
    nome: "Trotinete Elétrica GOODIS GO 8.5'<br>(350 W - 450 W - Autonomia: 25 Km)",
    titulo: "Trotinete Elétrica GOODIS GO 8.5' (350 W - 450 W - Autonomia: 25 Km)",
    preco: 149.99,
    imagens: [
      "https://www.worten.pt/i/f5011b27da0dde33d696d2c37b87001acf8a12fd",
      "https://www.worten.pt/i/44e0dfedd60c61c5e51cc2364edbff9a25f48fd2",
      "https://www.worten.pt/i/3b6db949152f12f2ee99347330e23402742cd558",
      "https://www.worten.pt/i/cc7f4adcd7beaefa34afb35ce0249ef10903aad4"
    ],
    specs: [
      "<strong>Desempenho:</strong> Motor de 350 W (450 W máx.).",
      "<strong>Autonomia e Bateria:</strong> Autonomia até 25 km.",
      "<strong>Rodas e Tração:</strong> Rodas de 8,5\".",
      "<strong>Segurança e Iluminação:</strong> Travão de disco traseiro com manete no guiador, luz dianteira, luz traseira e refletores laterais.",
      "<strong>Design e Resistência:</strong> Dobrável, com guarda-lamas nas duas rodas e descanso lateral."
    ]
  },
  {
    id: "trotine-xiomi",
    modelo3d: "../blender/v2/xiaomi.glb",
    nome: "Trotinete Elétrica XIAOMI 6",
    titulo: "Trotinete Elétrica XIAOMI 6",
    descricao: "Trotinete Elétrica XIAOMI 6 (400 W - Autonomia: 45 Km - Preto)",
    preco: 349.99,
    imagens: [
      "https://www.worten.pt/i/d3bf97c118396302ae1608379d12735086faee4c",
      "https://www.worten.pt/i/dca14566973b6ef68a3074687da34e9ad035ca5c",
      "https://www.worten.pt/i/3a7c638802805adef0f02729edc794e5ad670725",
      "https://www.worten.pt/i/f3b21020d9557ec454fb06eb187a4dc8d4c9493e"
    ],
    specs: [
      "<strong>Desempenho:</strong> Motor brushless de 400W (800W máx.) com inclinação máxima até 18%.",
      "<strong>Autonomia e Bateria:</strong> Autonomia até 45 km com gestão inteligente BMS de 6 níveis de proteção (sobrecarga, sobredescarga, sobretensão, sobre-aquecimento, curto-circuito e sobrecorrente).",
      "<strong>Rodas e suspensão  :</strong> Pneus tubeless grandes de 12 com absorção de choque (+40% de contacto com o solo e +76% de altura ao solo), aliados a suspensão dianteira de mola dupla (30 mm) e traseira de mola única.",
      "<strong>Segurança:</strong> (Sistema de travagem duplo com travão de tambor dianteiro e travão traseiro E-ABS para paragens rápidas e estáveis.",
      "<strong>Conectividade:</strong> Compatível com a app Xiaomi Home para consultar autonomia, bateria, modo de condução, registo de viagens e pressão dos pneus, além de ativar bloqueio do motor, recuperação de energia e velocidade de arranque.",
      "<strong>Design e Resistência:</strong> Novo design ergonómico com kicktail (barbatana traseira dinâmica) para maior estabilidade em aceleração e travagem, e resistência à água IPX5 em toda a estrutura."
      
    ]
  },
  {
    id: "trotinete-navee",
    modelo3d: "../blender/v2/navee.glb",
    nome: "Trotinete Elétrica NAVEE G5",
    titulo: "Trotinete Elétrica NAVEE G5",
    descricao: "Trotinete Elétrica NAVEE G5 (800 W - Autonomia: 45 Km)",
    preco: 399.99,
    imagens: [
      "https://www.worten.pt/i/872a685ef5c2fd20bacfe5b98689e52c02af167c",
      "https://www.worten.pt/i/c485e5f09a00c36eaf92b40a9a9634ea20be4327",
      "https://www.worten.pt/i/f12c1e74a8bef959c5c903ec01c5a69f773c30a6",
      "https://www.worten.pt/i/1abec5f539f23e04a2b0b82200777e2071094de1"


    ],
    specs: [
      "<strong>Desempenho:</strong> Potência máxima de 800W (400W nominal).",
      "<strong>Autonomia:</strong> Até 45 km.",
      "<strong>Suspensão:</strong> Suspensão dianteira de forquilha.",
      "<strong>Resistência:</strong> Certificação IPX5 (resistente à água).",
      "<strong>Segurança e Conectividade:</strong> Bloqueamento por Bluetooth (BT)."
    ]
  },
  {
    id: "trotinete-kukirin",
    modelo3d: "../blender/v2/kukirin.glb",
    nome: "Trotinete Elétrica KUKIRIN G2 Pro",
    titulo: "Trotinete Elétrica KUKIRIN G2 Pro",
    descricao: "Trotinete elétrica com motor de 600W, autonomia até 55 km, pneus off-road de 9 polegadas, suspensão dupla, travões de disco e assento amovível",
    preco: 499.00,
    imagens: [
      "https://www.worten.pt/i/62abbc6beba0c0e088a86b7791292d0133456e16",
      "https://www.worten.pt/i/577086cd70134938eb23386daac1df7d62454af2",
      "https://www.worten.pt/i/9d40a0364ab9041c2b2c3ef858e007df91a2a818"
    ],
    specs: [
      "<strong>Desempenho:</strong> Motor sem escova de 600W com 3 modos de velocidade (15 km/h, 30 km/h e máx. de 45 km/h).",
      "<strong>Autonomia e Bateria:</strong> Bateria de iões de lítio 18650 (48V 15.6Ah) com autonomia até 55–58 km e tempo de carregamento de 8 horas.",
      "<strong>Rodas e suspensão:</strong> Pneus off-road pneumáticos de 9 e sistema de amortecimento dianteiro e traseiro com molas duplas.",
      "<strong>Segurança e Iluminação:</strong> Travões de disco duplos ventilados de 120 mm (dianteiro e traseiro) e sistema de iluminação LED com 6 luzes (1 farol, 2 luzes auxiliares e 3 luzes traseiras de aviso).",
      "<strong>Design:</strong> Dobrável rapidamente com trava de segurança, ecrã LED digital de alta definição, guiador telescópico ajustável em 3 níveis e assento amovível e acolchoado."
    ]
  }
];

// Devolve o produto pelo id (ou o primeiro, se o id não existir)
export function obterProdutoPorId(id) {
  return produtos.find((p) => p.id === id) || produtos[0];
}

// Nome sem "Trotinete Elétrica", para a comparação e para o mostruário
export function nomeCurto(item) {
  return item.nomeCurto || item.nome.replace(/<br>/g, " ").replace(/^Trotinete Elétrica\s+/, "");
}

export function linkProduto(item) {
  return `./produto.html?modelo=${item.id}`;
}

// ----- Cartões do index.html (só correm se as grelhas existirem na página) -----
function criarCard({ id, nome, precoTexto, imagens, link, svgFallback }) {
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
      <button type="button" class="btn-gosto"></button>
    </div>
    <a href="${link}" class="card-nome">${nome}</a>
    <span class="card-preco">${precoTexto}</span>
  `;

  ligarBotaoGosto(card.querySelector(".btn-gosto"), id);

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
      id: item.id,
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