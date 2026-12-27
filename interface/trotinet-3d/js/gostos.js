// =====================================================================
//  LISTA DE GOSTOS
//  Guarda no localStorage os ids das trotinetes e dos acessórios de que
//  o utilizador gostou. Sempre que a lista muda é lançado o evento
//  "gostos-mudaram", para os corações e o painel se atualizarem.
// =====================================================================
const CHAVE = "trotinet_gostos";
const EVENTO = "gostos-mudaram";

const ICONE_CORACAO = `
  <svg class="icone-coracao" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8Z"/>
  </svg>
`;

export function obterGostos() {
  try {
    const ids = JSON.parse(localStorage.getItem(CHAVE) || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function guardarGostos(ids) {
  localStorage.setItem(CHAVE, JSON.stringify(ids));
  window.dispatchEvent(new Event(EVENTO));
}

export function gostaDe(id) {
  return obterGostos().includes(id);
}

export function alternarGosto(id) {
  const ids = obterGostos();
  guardarGostos(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);
}

export function limparGostos() {
  guardarGostos([]);
}

export function aoMudarGostos(funcao) {
  window.addEventListener(EVENTO, funcao);
}

// Transforma um <button> num botão de gostar do produto com este id.
// comTexto -> true na página de detalhe ("Gostar" / "Nos teus gostos")
export function ligarBotaoGosto(btn, id, comTexto = false) {
  btn.innerHTML = ICONE_CORACAO + (comTexto ? "<span></span>" : "");

  function atualizar() {
    const ativo = gostaDe(id);
    const acao = ativo ? "Remover dos gostos" : "Adicionar aos gostos";
    btn.classList.toggle("ativo", ativo);
    btn.title = acao;
    if (comTexto) {
      btn.querySelector("span").textContent = ativo ? "Nos teus gostos" : "Gostar";
    } else {
      btn.setAttribute("aria-label", acao);
    }
  }

  btn.addEventListener("click", () => alternarGosto(id));
  aoMudarGostos(atualizar);
  atualizar();
}

// Lista alterada noutro separador, ou página reaberta com o botão "voltar"
window.addEventListener("storage", (e) => {
  if (e.key === CHAVE) window.dispatchEvent(new Event(EVENTO));
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) window.dispatchEvent(new Event(EVENTO));
});
