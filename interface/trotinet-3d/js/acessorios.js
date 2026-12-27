import { criarLinha } from "./layout-linhas.js";


export const listaAcessorios = [
  {
    id: "capacete-urbano",
    categoria: "Acessório",
    descricao: "Capacete inteligente com luz traseira LED, aviso de travagem e deteção de quedas com alerta SOS.",
    nome: "Capacete Urbano<br>Livall C20 Preto (Tamanho M)",
    precoTexto: "45€",
    precoValor: 45,
    imagens: [
      "https://static.fnac-static.com/multimedia/Images/PT/NR/d9/d6/99/10082009/1505-1.jpg",
      "https://static.fnac-static.com/multimedia/Images/PT/NR/d9/d6/99/10082009/1520-1.jpg",
      "https://static.fnac-static.com/multimedia/Images/PT/NR/d9/d6/99/10082009/1520-2.jpg"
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
    categoria: "Acessório",
    descricao: "Cadeado dobrável com fecho por chave e nível de segurança ABUS 8/15, ideal para paragens curtas na cidade.",
    nome: "Cadeado Dobrável<br>Alta Segurança ABUS Bordo",
    precoTexto: "59€",
    precoValor: 59,
    imagens: [
      "https://contents.mediadecathlon.com/p1830864/k$00c975cc3be0cb5d427edd7679d09196/picture.jpg?format=auto&f=1920x0",
      "https://contents.mediadecathlon.com/p575453/k$4082624f5617dbaacbf2f9b5f1f493c6/picture.jpg?format=auto&f=1920x0",
      "https://contents.mediadecathlon.com/p575444/k$3c4c2e220c1e4b60d71bac5eabfe2f73/picture.jpg?format=auto&f=1920x0"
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
    categoria: "Acessório",
    descricao: "Bolsa de guiador preta, impermeável e com 4 litros de capacidade, para trotinete e bicicleta.",
    nome: "Bolsa Impermeável<br>de Guiador 4L Preta",
    precoTexto: "25€",
    precoValor: 25,
    imagens: [
      "https://contents.mediadecathlon.com/m38378977/k$dded33c6fac278198292387650ae9dfc/picture.jpg?format=auto&f=1920x0",
      "https://contents.mediadecathlon.com/m38378731/k$404d3b64b909aece4a9ff260f865ade1/picture.jpg?format=auto&f=1920x0",
      "https://contents.mediadecathlon.com/m38378876/k$13ff554dbea384ea22c4e7209d882e46/picture.jpg?format=auto&f=1920x0"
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

if (grelhaAcessorios) {
  listaAcessorios.forEach((item) => {
    grelhaAcessorios.appendChild(criarLinha(item));
  });
}