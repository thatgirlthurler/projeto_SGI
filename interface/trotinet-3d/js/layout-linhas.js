import { ligarBotaoGosto } from "./gostos.js";

// Layout em "linhas" (imagem de um lado, texto do outro, alternando) usado
// nas páginas trotinetes.html e acessorios.html.
export function criarLinha(item) {
  let indice = 0;
  const nomeLimpo = item.nome.replace(/<br>/g, " ");

  const linha = document.createElement("article");
  linha.className = "linha-produto";
  linha.innerHTML = `
    <div class="card-box-branca">
      <button type="button" class="seta-card seta-card-esq" title="Imagem anterior">‹</button>
      <a href="${item.link}" class="card-img-link" title="Ver detalhes">
        <img src="${item.imagens[0]}" alt="${nomeLimpo}">
      </a>
      <button type="button" class="seta-card seta-card-dir" title="Próxima imagem">›</button>
      <button type="button" class="btn-gosto"></button>
    </div>
    <div class="linha-info">
      <a href="${item.link}" class="linha-nome">${item.nome}</a>
      ${item.descricao ? `<p class="linha-descricao">${item.descricao}</p>` : ""}
      <span class="linha-preco">${item.precoTexto}</span>
    </div>
  `;

  ligarBotaoGosto(linha.querySelector(".btn-gosto"), item.id);

  const imgBox = linha.querySelector(".card-img-link");
  const imgEl = linha.querySelector("img");

  if (item.svgFallback) {
    imgEl.onerror = () => {
      imgBox.innerHTML = item.svgFallback;
    };
  }

  function mudarImagem(passo, e) {
    e.preventDefault();
    e.stopPropagation();
    indice = (indice + passo + item.imagens.length) % item.imagens.length;
    if (imgEl.parentNode) imgEl.src = item.imagens[indice];
  }

  linha.querySelector(".seta-card-esq").onclick = (e) => mudarImagem(-1, e);
  linha.querySelector(".seta-card-dir").onclick = (e) => mudarImagem(1, e);

  return linha;
}