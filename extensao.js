// Exemplo da extensão: o logo abre e fecha o quadro, como no anúncio de verdade.
(() => {
  const logo = document.getElementById("ext-logo"), caixa = document.getElementById("ext-caixa"), dicas = document.getElementById("ext-dicas");
  const fechar = caixa.querySelector(".min");
  const alternar = aberto => { caixa.hidden = !aberto; logo.hidden = dicas.hidden = aberto; (aberto ? fechar : logo).focus({ preventScroll: true }); };
  logo.addEventListener("click", () => alternar(true));
  fechar.addEventListener("click", () => alternar(false));
})();
