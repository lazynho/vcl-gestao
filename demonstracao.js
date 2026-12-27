// Monta a mensagem do pedido de demonstração. Nada é enviado nem guardado por este site: quem envia é a pessoa, no WhatsApp.
(() => {
  const form = document.getElementById("demo"), botao = document.getElementById("demo-zap"), balao = document.getElementById("demo-msg"),
    campo = document.getElementById("demo-nome"), erro = document.getElementById("demo-erro");
  if (!form || !botao || !balao || !campo || !erro) return;
  const juntar = (l) => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);
  const montar = () => {
    const d = new FormData(form), nome = String(d.get("nome") ?? "").replace(/\s+/g, " ").trim(), lojas = d.getAll("loja"), pedidos = d.get("pedidos"), partes = d.getAll("parte");
    const linhas = [`Olá! ${nome ? `Meu nome é ${nome}. ` : ""}Quero ver uma demonstração do VCL Gestão de Lucro.`];
    if (lojas.length) linhas.push(`Vendo em: ${juntar(lojas)}.`);
    if (pedidos) linhas.push(`Pedidos por dia: ${pedidos}.`);
    if (partes.includes("tudo")) linhas.push("Quero ver todas as partes do programa.");
    else if (partes.length) linhas.push(`Mais me interessa: ${juntar(partes)}.`);
    const texto = linhas.join("\n");
    balao.textContent = texto;
    botao.href = "https://wa.me/5511943776485?text=" + encodeURIComponent(texto);
  };
  // O nome é obrigatório: sem ele o WhatsApp não abre, e o campo mostra o aviso escrito, além do vermelho.
  const conferir = () => {
    const falta = !campo.value.trim();
    campo.setAttribute("aria-invalid", String(falta));
    const aviso = falta ? "Preencha seu nome para continuar." : "";
    if (erro.textContent !== aviso) erro.textContent = aviso;
    return !falta;
  };
  form.addEventListener("input", (e) => {
    // "Quero ver tudo" e as partes soltas não ficam marcados juntos.
    if (e.target.name === "parte" && e.target.checked)
      for (const p of form.querySelectorAll('[name="parte"]')) if ((p.value === "tudo") !== (e.target.value === "tudo")) p.checked = false;
    if (campo.hasAttribute("aria-invalid")) conferir();
    montar();
  });
  botao.addEventListener("click", (e) => { if (!conferir()) { e.preventDefault(); campo.focus(); } });
  // Enter no nome não recarrega a página: leva ao botão.
  form.addEventListener("submit", (e) => { e.preventDefault(); (conferir() ? botao : campo).focus(); });
  montar();
})();
