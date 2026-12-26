// Monta a mensagem do pedido de demonstração. Nada é enviado nem guardado por este site: quem envia é a pessoa, no WhatsApp.
(() => {
  const form = document.getElementById("demo"), botao = document.getElementById("demo-zap"), balao = document.getElementById("demo-msg");
  if (!form || !botao || !balao) return;
  const juntar = (l) => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);
  const montar = () => {
    const d = new FormData(form), nome = String(d.get("nome") ?? "").replace(/\s+/g, " ").trim(), lojas = d.getAll("loja"), pedidos = d.get("pedidos");
    const linhas = [`Olá! ${nome ? `Meu nome é ${nome}. ` : ""}Quero ver uma demonstração do VCL Gestão de Lucro.`];
    if (lojas.length) linhas.push(`Vendo em: ${juntar(lojas)}.`);
    if (pedidos) linhas.push(`Pedidos por dia: ${pedidos}.`);
    const texto = linhas.join("\n");
    balao.textContent = texto;
    botao.href = "https://wa.me/5511943776485?text=" + encodeURIComponent(texto);
  };
  form.addEventListener("input", montar);
  // Enter no nome não recarrega a página: leva ao botão.
  form.addEventListener("submit", (e) => { e.preventDefault(); botao.focus(); });
  montar();
})();
