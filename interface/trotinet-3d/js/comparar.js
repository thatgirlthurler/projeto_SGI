import { linkProduto, nomeCurto } from "./catalogo.js";

// =====================================================================
//  COMPARADOR DE TROTINETES
//  Mostra as características (specs do catalogo.js) lado a lado.
//  Os títulos das specs variam de produto para produto ("Autonomia",
//  "Autonomia e Bateria"...), por isso cada linha apanha todas as specs
//  cujo título contenha uma das suas palavras.
// =====================================================================
const LINHAS = [
  { titulo: "Desempenho", palavras: /desempenho/i },
  { titulo: "Autonomia e bateria", palavras: /autonomia|bateria/i },
  { titulo: "Rodas e suspensão", palavras: /rodas|tração|suspensão/i },
  { titulo: "Segurança e iluminação", palavras: /segurança|iluminação/i },
  { titulo: "Design e resistência", palavras: /design|resistência/i },
  { titulo: "Conectividade", palavras: /conectividade/i }
];

const SEM_INFO = '<span class="comparar-sem-info">Sem informação</span>';

// "<strong>Título:</strong> texto" -> { titulo, texto }
// As specs ainda por preencher no catálogo, "(editar) ...", são ignoradas.
function lerSpecs(produto) {
  return produto.specs
    .map((spec) => {
      const partes = spec.match(/^\s*<strong>(.*?)<\/strong>\s*(.*)$/s);
      return partes
        ? { titulo: partes[1].replace(/\s*:\s*$/, ""), texto: partes[2] }
        : { titulo: "", texto: spec };
    })
    .filter((s) => !s.texto.startsWith("(editar)"));
}

function celula(specs) {
  return specs.length ? specs.map((s) => `<p>${s.texto}</p>`).join("") : SEM_INFO;
}

function criarTabela(lista) {
  const specs = lista.map(lerSpecs);

  const linhas = LINHAS.map(({ titulo, palavras }) => ({
    titulo,
    celulas: specs.map((sp) => celula(sp.filter((s) => palavras.test(s.titulo))))
  }));

  // Specs com um título que não cabe em nenhuma das linhas acima
  const outras = specs.map((sp) =>
    sp.filter((s) => !LINHAS.some((l) => l.palavras.test(s.titulo)))
  );
  if (outras.some((o) => o.length)) {
    linhas.push({ titulo: "Outras", celulas: outras.map(celula) });
  }

  linhas.unshift(
    { titulo: "Preço", celulas: lista.map((p) => `<strong class="comparar-preco">${p.preco}€</strong>`) },
    { titulo: "Resumo", celulas: lista.map((p) => p.descricao || SEM_INFO) }
  );

  const cabecalho = lista
    .map(
      (p) => `
        <th scope="col">
          <img src="${p.imagens[0]}" alt="">
          <a href="${linkProduto(p)}" class="comparar-nome">${nomeCurto(p)}</a>
        </th>`
    )
    .join("");

  const corpo = linhas
    .map((l) => `<tr><th scope="row">${l.titulo}</th>${l.celulas.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("");

  return `
    <table class="comparar-tabela">
      <thead><tr><td></td>${cabecalho}</tr></thead>
      <tbody>${corpo}</tbody>
    </table>`;
}

let janela = null;

function criarJanela() {
  janela = document.createElement("dialog");
  janela.className = "comparar-janela";
  janela.setAttribute("aria-labelledby", "comparar-titulo");
  janela.innerHTML = `
    <div class="comparar-topo">
      <h2 id="comparar-titulo">Comparar trotinetes</h2>
      <button type="button" class="comparar-fechar" aria-label="Fechar" title="Fechar">✕</button>
    </div>
    <div class="comparar-conteudo" tabindex="0"></div>
  `;
  janela.querySelector(".comparar-fechar").onclick = () => janela.close();
  // Um clique fora da janela (no fundo escurecido) também a fecha
  janela.addEventListener("click", (e) => {
    if (e.target === janela) janela.close();
  });
  document.body.appendChild(janela);
}

export function abrirComparacao(lista) {
  if (!janela) criarJanela();
  const conteudo = janela.querySelector(".comparar-conteudo");
  conteudo.innerHTML = criarTabela(lista);
  janela.showModal();
  conteudo.scrollTo(0, 0);
}
