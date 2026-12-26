// Mesma tabela de TabelaEnvio.cs: até quantos kg, frete até 18,99; 48,99; 78,99; 99,99; 119,99; 149,99; 199,99; acima.
const TABELA = [
  [0.3,5.65,6.85,8.15,12.95,14.95,16.95,19.05,21.65],
  [0.5,5.95,6.95,8.25,13.85,16.15,18.15,20.45,23.25],
  [1,6.05,7.15,8.45,14.45,16.85,19.05,21.35,24.45],
  [1.5,6.15,7.35,8.65,14.75,17.15,19.45,21.75,25.45],
  [2,6.25,7.45,8.75,15.05,17.65,19.85,22.25,25.55],
  [3,6.35,8.65,9.15,16.45,19.15,21.65,24.35,27.05],
  [4,6.45,8.75,9.75,17.85,20.75,23.35,26.35,29.25],
  [5,6.55,8.85,10.25,19.75,22.85,26.05,29.25,32.45],
  [6,6.65,8.95,10.35,25.95,29.15,33.35,36.45,40.85],
  [7,6.75,9.05,10.45,27.55,31.65,36.75,40.85,45.25],
  [8,6.85,9.25,10.55,29.45,34.35,39.25,44.15,49.35],
  [9,6.95,9.35,10.65,30.25,35.25,40.35,45.35,50.75],
  [10,7.05,9.45,10.85,38.25,45.05,51.95,58.75,65.85],
  [11,7.05,9.65,11.05,41.65,48.55,55.45,62.35,69.35],
  [13,7.15,10.05,11.45,42.55,49.75,56.85,63.85,70.95],
  [15,7.25,10.25,11.65,45.55,52.95,60.55,68.15,75.65],
  [17,7.35,10.45,11.85,48.95,56.55,64.05,71.35,79.35],
  [20,7.45,10.65,12.05,55.15,64.35,73.55,82.75,91.95],
  [25,7.65,11.05,12.25,64.55,75.75,85.45,96.25,106.85],
  [30,7.75,11.25,12.45,66.45,76.05,86.25,97.15,107.85],
];
const DEGRAUS = [19,49,79,100,120,150,200];
const campo = i => document.getElementById(i);
const brl = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const pct = v => (v*100).toLocaleString("pt-BR",{maximumFractionDigits:1}) + "%";
const r2 = x => Math.round(x*100 + 1e-7)/100;

function fretePeloPeso(preco, gramas) {
  const linha = TABELA.find(l => gramas <= l[0]*1000 + 1e-6);
  const valor = linha[1 + DEGRAUS.filter(d => preco >= d).length];
  return preco < 19 ? Math.min(valor, r2(preco/2)) : valor;
}
function vender(preco, v) {
  const comissao = r2(preco*v.comissao/100), imposto = r2(preco*v.imposto/100), ads = r2(preco*v.ads/100);
  const frete = v.frete ?? fretePeloPeso(preco, v.peso), custo = r2(v.custo*v.qtd);
  const repasse = r2(preco - comissao - v.tarifa - frete);
  return { preco, comissao, imposto, ads, frete, custo, repasse, lucro: r2(repasse - imposto - ads - custo - v.outros) };
}
// Menor preço com a margem: testa cada faixa de frete, da mais barata para a mais cara.
function precoParaMargem(margem, v) {
  const sobra = 1 - (v.comissao + v.imposto + v.ads)/100 - margem;
  if (sobra <= 1e-9) return null;
  const serve = p => { const r = vender(p, v); return r.lucro >= margem*p - 1e-9 ? r : null; };
  const faixas = v.frete === null ? [0.01, ...DEGRAUS] : [0.01];
  for (let i = 0; i < faixas.length; i++) {
    const teto = faixas[i+1] ? r2(faixas[i+1] - 0.01) : Infinity;
    if (teto === 18.99) { for (let c = 1; c <= 1899; c++) if (serve(c/100)) return serve(c/100); continue; }
    const base = (v.custo*v.qtd + v.outros + v.tarifa + (v.frete ?? fretePeloPeso(faixas[i], v.peso)))/sobra;
    // Começa alguns centavos antes por causa dos arredondamentos.
    const inicio = Math.max(faixas[i], Math.floor(base*100 - 2/sobra)/100);
    for (let k = 0, p = r2(inicio); k < 4000 && p <= teto; k++, p = r2(p + 0.01)) if (serve(p)) return serve(p);
  }
  return null;
}

function calcular() {
  const kit = campo("kit").checked, porMargem = document.querySelector("[name=modo]:checked").value === "margem";
  document.querySelectorAll(".so-kit").forEach(e => e.hidden = !kit);
  document.querySelectorAll(".so-margem").forEach(e => e.hidden = !porMargem);
  document.querySelectorAll(".so-preco").forEach(e => e.hidden = porMargem);
  campo("t-preco").textContent = kit ? "Preço do kit (R$)" : "Preço de venda (R$)";
  campo("t-custo").textContent = kit ? "Custo de cada unidade (R$)" : "Custo do produto (R$)";
  campo("t-lucro").textContent = kit ? "Lucro por kit" : "Lucro";

  // Campo vazio vale zero, menos preço, custo, peso e unidades; texto inválido vira NaN.
  const ler = i => campo(i).validity.badInput ? NaN : campo(i).value === "" ? 0 : Number(campo(i).value);
  const v = Object.fromEntries(["custo","comissao","tarifa","imposto","ads","outros","peso"].map(i => [i, ler(i)]));
  v.qtd = kit ? ler("qtd") : 1;
  v.frete = campo("frete").value === "" && !campo("frete").validity.badInput ? null : ler("frete");
  const preco = ler("preco"), margem = ler("margem");
  const erro =
    kit && !(Number.isInteger(v.qtd) && v.qtd >= 2 && v.qtd <= 100) ? "Digite quantas unidades vão no kit, de 2 a 100."
    : !porMargem && !(preco > 0 && preco < 1e6) ? "Digite o preço de venda."
    : porMargem && !(margem >= 0 && margem < 100) ? "Digite a margem entre 0 e 99."
    : campo("custo").value === "" ? "Digite o custo do produto (0 se não tem)."
    : [v.custo,v.comissao,v.tarifa,v.imposto,v.ads,v.outros,v.frete ?? 0].some(x => !(x >= 0 && x < 1e6)) ? "Há um número inválido. Use só valores positivos."
    : v.comissao + v.imposto + v.ads >= 100 ? "Os percentuais somam 100% ou mais."
    : v.frete === null && !(v.peso > 0 && v.peso <= 30000) ? "Digite o peso em gramas, de 1 até 30000 (30 kg), ou o frete que você paga."
    : "";
  const r = erro ? null : porMargem ? precoParaMargem(margem/100, v) : vender(r2(preco), v);
  campo("erro").textContent = erro || (r ? "" : "Não existe preço que dê essa margem com essas taxas. Tente uma margem menor.");
  campo("erro").hidden = !!r;
  campo("saida").hidden = !r;
  if (!r) return;

  campo("r-preco").textContent = brl(r.preco);
  campo("r-repasse").textContent = brl(r.repasse);
  campo("r-lucro").textContent = brl(r.lucro);
  campo("r-margem").textContent = pct(r.lucro/r.preco);
  campo("r-roi").textContent = r.custo ? pct(r.lucro/r.custo) : "-";
  campo("m-lucro").classList.toggle("negativo", r.lucro < 0);
  campo("r-contas").textContent = [["Preço",r.preco],["comissão",r.comissao],["tarifa fixa",v.tarifa],["frete",r.frete],["imposto",r.imposto],
    ["publicidade",r.ads],[kit ? `custo das ${v.qtd} unidades` : "custo",r.custo],["embalagem e outros",v.outros]]
    .filter(([,x], i) => !i || x).map(([n, x]) => `${n} ${brl(x)}`).join(" − ") + ` = ${brl(r.lucro)}`;

  // O preço repartido em fatias. Com prejuízo não sobra fatia de lucro, e a barra mostra só os custos.
  const fatias = [["Produto",r.custo,"produto"],["Comissão e tarifa",r2(r.comissao + v.tarifa),"comissao"],["Frete",r.frete,"frete"],["Imposto",r.imposto,"imposto"],
    ["Publicidade",r.ads,"ads"],["Embalagem",v.outros,"embalagem"],["Lucro",r.lucro,"lucro"]].filter(([,x]) => x > 0);
  const total = fatias.reduce((s, [,x]) => s + x, 0);
  campo("fatias").innerHTML = fatias.map(([,x,c]) => `<span class="f-${c}" style="width:${100*x/total}%"></span>`).join("");
  campo("fatias").setAttribute("aria-label", fatias.map(([n,x]) => `${n} ${brl(x)}`).join(", "));
  campo("legenda").innerHTML = fatias.map(([n,x,c]) => `<li class="f-${c}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${c}"/></svg><span>${n}<b>${brl(x)}</b></span></li>`).join("");

  // Logo abaixo de uma faixa de frete dá para ganhar mais cobrando menos.
  const melhor = v.frete !== null || porMargem ? null : DEGRAUS.map(d => r2(d - 0.01)).filter(p => p < r.preco && p >= r.preco*0.9)
    .map(p => vender(p, v)).filter(x => x.lucro > r.lucro).sort((a, b) => b.lucro - a.lucro)[0];
  campo("r-dica").hidden = !melhor;
  if (melhor) campo("r-dica").textContent = `Por ${brl(melhor.preco)} você ganha mais: ${brl(melhor.lucro)}, porque o frete cai para ${brl(melhor.frete)}.`;

  campo("r-kit").hidden = !(kit && v.frete === null);
  if (kit && v.frete === null) {
    const un = r2(r.preco/v.qtd), envioKit = r2(r.frete + v.tarifa), avulsas = r2((fretePeloPeso(un, v.peso/v.qtd) + v.tarifa)*v.qtd), dif = r2(avulsas - envioKit);
    campo("r-kit").textContent = `Envio do kit: ${brl(envioKit)}. Envio de ${v.qtd} unidades avulsas a ${brl(un)}: ${brl(avulsas)}. ` +
      (dif > 0 ? `O kit rende ${brl(dif)} a mais que vender as mesmas unidades avulsas.`
      : dif < 0 ? `O kit rende ${brl(-dif)} a menos que vender as mesmas unidades avulsas.${r.preco >= 79 ? " A partir de R$ 79 o frete sobe bastante." : ""}`
      : "Dá na mesma.");
  }
}
campo("calc").addEventListener("input", calcular);
calcular();
