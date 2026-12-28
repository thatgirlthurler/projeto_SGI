// Botão "ampliar" na caixa das fotos / 3D (produto.html e acessorio-detalhe.html).
// A caixa passa a ocupar ~88% da largura e ~82% da altura do ecrã,
// com o fundo escurecido. Fecha com o botão, com Esc ou clicando fora.
const box = document.querySelector(".stage-box");

if (box) {
  const backdrop = document.createElement("div");
  backdrop.className = "stage-backdrop";
  document.body.appendChild(backdrop);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-ampliar";
  btn.title = "Ampliar";
  btn.innerHTML = `
    <svg class="icone-abrir" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003140" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>
    </svg>
    <svg class="icone-fechar" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003140" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 6 6 18"/><path d="M6 6l12 12"/>
    </svg>
  `;
  box.appendChild(btn);

  let placeholder = null;

  // O 3D precisa de ajustar o tamanho do canvas (main.js ouve este evento)
  function redimensionar3D() {
    const modo3D = document.getElementById("modo-3d");
    if (modo3D && !modo3D.classList.contains("oculto")) {
      window.dispatchEvent(new Event("ativar-modo-3d"));
    }
  }

  function estaAmpliado() {
    return box.classList.contains("ampliado");
  }

  function abrir() {
    // mantém o espaço da caixa na página para o resto não "saltar"
    placeholder = document.createElement("div");
    placeholder.style.height = box.offsetHeight + "px";
    box.parentNode.insertBefore(placeholder, box);

    box.classList.add("ampliado");
    backdrop.classList.add("aberto");
    document.body.style.overflow = "hidden";
    btn.title = "Fechar";
    redimensionar3D();
  }

  function fechar() {
    box.classList.remove("ampliado");
    backdrop.classList.remove("aberto");
    document.body.style.overflow = "";
    btn.title = "Ampliar";
    if (placeholder) {
      placeholder.remove();
      placeholder = null;
    }
    redimensionar3D();
  }

  btn.addEventListener("click", () => (estaAmpliado() ? fechar() : abrir()));
  backdrop.addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && estaAmpliado()) fechar();
  });
  window.addEventListener("resize", () => {
    if (estaAmpliado()) redimensionar3D();
  });
}