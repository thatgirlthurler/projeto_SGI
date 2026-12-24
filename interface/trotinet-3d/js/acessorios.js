import { criarLinha } from "./layout-linhas.js";


export const listaAcessorios = [
  {
    id: "capacete-urbano",
    descricao: "Capacete com luz traseira LED integrada e ajuste universal.",
    categoria: "Acessório",
    descricao: "Capacete leve com luz traseira LED integrada, boa ventilação e ajuste universal.",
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
    descricao: "Cadeado dobrável de aço temperado com 85 cm de comprimento.",
    categoria: "Acessório",
    descricao: "Cadeado dobrável em aço temperado, com revestimento que protege a pintura da trotinete.",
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
    descricao: "Bolsa impermeável de 3 litros com fixação ao guiador.",
    categoria: "Acessório",
    descricao: "Bolsa impermeável de 3 litros para levares telemóvel, chaves e carregador no guiador.",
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

if (grelhaAcessorios) {
  listaAcessorios.forEach((item) => {
    grelhaAcessorios.appendChild(criarLinha(item));
  });
}