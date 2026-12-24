/* REGRAS: perguntas do teste, conta do simulador e busca. Os valores vêm de dados.js. */
const reais = (n, casas = 2) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: casas, maximumFractionDigits: casas });

const lerValor = (txt) => {
  let s = String(txt).replace(/[^\d.,]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (!/^\d+\.\d{1,2}$/.test(s)) s = s.replace(/\./g, "");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
};

const SIM_NAO = [["sim", "Sim"], ["nao", "Não"]];

const PERGUNTAS = {
  atividade: { p: "De onde vem o dinheiro que você quer avaliar?", d: "Tem mais de uma fonte de renda? Faça uma de cada vez.", o: [
    ["salario", "Só salário, aposentadoria ou investimentos"],
    ["autonomo", "Trabalho por conta própria no CPF"],
    ["aplicativo", "Motorista ou entregador de aplicativo"],
    ["aluguel", "Aluguel de imóveis"],
    ["venda", "Venda de imóveis"],
    ["rural", "Produção rural"],
    ["carga", "Transporte autônomo de carga"],
    ["cartorio", "Titular ou interino de cartório"]] },
  mei: { p: "Você já é MEI nessa atividade?", o: SIM_NAO },
  ocupacao: { p: "Sua ocupação é permitida ao MEI?", d: "Médicos, advogados, contadores, engenheiros e psicólogos não podem ser MEI. Pintor e eletricista podem.", o: [["sim", "Sim"], ["nao", "Não"], ["naosei", "Não sei"]] },
  receita: { p: "Quanto você recebe por ano nessa atividade?", d: "Some tudo o que entra, sem descontar os gastos.", valor: true },
  impedimento: { p: "Você tem algum impedimento para ser MEI?", d: "O mais comum é ser sócio de uma empresa.", o: [["sim", "Sim"], ["nao", "Não"], ["naosei", "Não sei"]] },
  imoveis: { p: "Quantos imóveis você aluga?", o: [["ate3", "Até 3"], ["4mais", "4 ou mais"]] },
  aluguelAnterior: { p: "Quanto recebeu de aluguel no ano passado?", d: "Some todos os imóveis.", valor: true },
  aluguelAtual: { p: "E neste ano, quanto já recebeu de aluguel?", d: "Se ainda não recebeu nada, coloque 0.", valor: true },
  vendeuRecentes: { p: "No ano passado, vendeu mais de 3 imóveis comprados há menos de 5 anos?", o: SIM_NAO },
  vendeuConstruidos: { p: "Vendeu mais de 1 imóvel que você construiu nos últimos 5 anos?", o: SIM_NAO },
  receitaRural: { p: "Sua receita rural fica abaixo de R$ 3,6 milhões por ano?", o: SIM_NAO },
  optouRural: { p: "Você optou pelo regime regular de CBS e IBS?", o: SIM_NAO },
  optouCarga: { p: "Você já é contribuinte de CBS e IBS ou optou pelo regime regular?", o: SIM_NAO },
};

const R = (tipo, titulo, motivo, passo, legal) => ({ resultado: { tipo, titulo, motivo, passo, legal } });

/* Recebe as respostas e devolve { proxima: "pergunta" } ou { resultado }. */
function avaliar(r) {
  const V = VALORES, falta = (k) => r[k] === undefined;
  const PASSO_SIM = "Veja a aba Passos para fazer a inscrição e confirme o enquadramento com um contador.";
  const PASSO_NAO = "Não faça o cadastro só por garantia. Se a sua situação mudar, refaça o teste.";
  if (falta("atividade")) return { proxima: "atividade" };

  switch (r.atividade) {
    case "salario":
      return R("nao", "Não precisa", "Salário, aposentadoria e rendimentos de investimentos não entram na regra.", PASSO_NAO);
    case "cartorio":
      return R("sim", "Precisa", "Titulares e interinos de cartório precisam do CNPJ técnico.", PASSO_SIM);
    case "aluguel":
      if (falta("imoveis")) return { proxima: "imoveis" };
      if (r.imoveis === "ate3") return R("nao", "Em regra, não precisa", "Quem aluga até 3 imóveis fica de fora, qualquer que seja o valor.", PASSO_NAO, "Art. 251 da LC 214/2025.");
      if (falta("aluguelAnterior")) return { proxima: "aluguelAnterior" };
      if (r.aluguelAnterior > V.aluguelReceita) return R("sim", "Precisa", `Você aluga 4 imóveis ou mais e recebeu mais de ${reais(V.aluguelReceita, 0)} no ano passado. As duas condições ocorreram juntas.`, PASSO_SIM, "Art. 251 da LC 214/2025. O limite é corrigido pela inflação; o valor tem como referência outubro de 2026.");
      if (falta("aluguelAtual")) return { proxima: "aluguelAtual" };
      if (r.aluguelAtual > V.aluguelReceitaAno) return R("sim", "Precisa", `A receita deste ano passou o limite em mais de 20% (cerca de ${reais(V.aluguelReceitaAno, 0)}). Isso enquadra você já no próprio ano.`, PASSO_SIM, "Art. 251 da LC 214/2025.");
      return R("nao", "Não precisa por enquanto", "Você tem 4 imóveis ou mais, mas a receita não passou do limite.", "Acompanhe os valores recebidos no ano e refaça o teste se eles aumentarem.", "Art. 251 da LC 214/2025. O exame usa o ano anterior, salvo excesso superior a 20% no próprio ano.");
    case "venda":
      if (falta("vendeuRecentes")) return { proxima: "vendeuRecentes" };
      if (r.vendeuRecentes === "sim") return R("sim", "Precisa", "Você vendeu mais de 3 imóveis comprados há menos de 5 anos.", PASSO_SIM, "Art. 251 da LC 214/2025.");
      if (falta("vendeuConstruidos")) return { proxima: "vendeuConstruidos" };
      if (r.vendeuConstruidos === "sim") return R("sim", "Precisa", "Você vendeu mais de 1 imóvel que construiu nos últimos 5 anos.", PASSO_SIM, "Art. 251 da LC 214/2025.");
      return R("nao", "Não precisa", "Suas vendas não passaram dos limites.", PASSO_NAO, "Art. 251 da LC 214/2025.");
    case "rural":
      if (falta("receitaRural")) return { proxima: "receitaRural" };
      if (r.receitaRural === "nao") return R("atencao", "Fale com um contador", "Com essa receita, você não entra na dispensa do pequeno produtor. O produtor rural tem um fluxo próprio de inscrição.", "Leve sua receita anual e suas notas para a análise.", "Produtor rural pessoa física: natureza jurídica 412-0. Exclusão: art. 26, VI, da LC 214/2025.");
      if (falta("optouRural")) return { proxima: "optouRural" };
      return r.optouRural === "sim"
        ? R("atencao", "A dispensa não vale para você", "Quem opta pelo regime regular sai da dispensa. O produtor rural tem um fluxo próprio de inscrição.", "Confirme com um contador qual cadastro usar.", "Produtor rural pessoa física: natureza jurídica 412-0.")
        : R("nao", "Dispensado até 31/12/2028", "Sua receita fica abaixo de R$ 3,6 milhões e você não optou pelo regime regular.", "A dispensa é temporária. Refaça o teste perto do fim do prazo.", "Art. 26, VI, da LC 214/2025 e Ato Conjunto RFB/CGIBS nº 8/2026.");
    case "carga":
      if (falta("optouCarga")) return { proxima: "optouCarga" };
      return r.optouCarga === "sim"
        ? R("sim", "Precisa", "A dispensa vale só para quem não é contribuinte nem optou pelo regime regular.", PASSO_SIM, "Art. 26, VII, da LC 214/2025.")
        : R("nao", "Dispensado até 31/12/2028", "O transportador autônomo de carga que não é contribuinte tem dispensa temporária.", "Refaça o teste perto do fim do prazo.", "Art. 26, VII, da LC 214/2025 e Ato Conjunto RFB/CGIBS nº 8/2026.");
  }

  // Autônomo e aplicativo
  const app = r.atividade === "aplicativo";
  const LEGAL = "Arts. 21 e 26, IV, da LC 214/2025. Dispensa cadastral do nanoempreendedor: Ato Conjunto RFB/CGIBS nº 6/2026.";
  if (falta("mei")) return { proxima: "mei" };
  if (r.mei === "sim") return R("nao", "Dispensado", "Para essa atividade, você já trabalha como MEI. CBS e IBS entram no valor fixo da guia mensal.", "Se você tem outra atividade no CPF, faça o teste para ela.");
  if (!app) {
    if (falta("ocupacao")) return { proxima: "ocupacao" };
    if (r.ocupacao === "nao") return R("sim", "Precisa", "Sua ocupação não é permitida ao MEI. Por isso, você não pode usar a dispensa do nanoempreendedor, mesmo recebendo pouco.", PASSO_SIM, LEGAL);
  }
  if (falta("receita")) return { proxima: "receita" };
  const conta = app ? r.receita * V.fatorAplicativo : r.receita;
  const explica = app ? `Só 25% do valor bruto entra na conta: ${reais(conta, 0)} por ano. ` : "";
  if (conta >= V.limiteNano) {
    const cabeMEI = r.ocupacao !== "naosei" && r.receita <= V.limiteMEI;
    return R("sim", cabeMEI ? "Precisa. Mas compare com o MEI" : "Precisa", `${explica}O limite da dispensa é receber menos de ${reais(V.limiteNano, 0)} por ano, e o seu valor chega a esse limite ou passa dele.`,
      cabeMEI ? `Sua receita cabe no limite do MEI em 2027, de ${reais(V.limiteMEI, 0)}. Se você cumprir as outras regras, compare essa opção antes de se inscrever.` : PASSO_SIM, LEGAL);
  }
  if (r.ocupacao === "naosei") return R("atencao", "Falta confirmar a sua ocupação", "Sua receita está abaixo do limite. Se a ocupação for permitida ao MEI e você não tiver impedimentos, fica dispensado. Se não for, precisa do CNPJ técnico.", "Consulte a lista de ocupações do MEI no gov.br ou pergunte a um contador. Depois, refaça o teste.", LEGAL);
  if (falta("impedimento")) return { proxima: "impedimento" };
  if (r.impedimento === "sim") return R("sim", "Precisa", "Quem tem impedimento para ser MEI não pode usar a dispensa do nanoempreendedor.", PASSO_SIM, LEGAL);
  if (r.impedimento === "naosei") return R("atencao", "Falta confirmar os impedimentos", "Sua receita está dentro do limite, mas a dispensa só vale para quem não tem os impedimentos do MEI.", "Verifique, por exemplo, se você é sócio de alguma empresa. Depois, refaça o teste.", LEGAL);
  return R("nao", "Dispensado: nanoempreendedor", `${explica}Você recebe menos de ${reais(V.limiteNano, 0)} por ano, tem ocupação permitida ao MEI e não tem impedimentos.`, PASSO_NAO, LEGAL);
}

const centavos = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/* Conta mensal. "Preço" já inclui ISS ou ICMS, mas não CBS e IBS.
   modo "formar": valor = quanto deve sobrar.  "somar": valor = preço de hoje.  "manter": valor = total pago pelo cliente.
   local: "iss" ou "icms" (percentual por dentro do preço), "fixo" (ISS em reais por mês) ou "nenhum".
   Até 2032, ISS e ICMS ficam fora da base da CBS e do IBS (LC 214/2025, art. 12, § 2º, V).
   baseMaior = true: ISS ou ICMS também incidem sobre CBS e IBS (posição de alguns fiscos, em disputa). */
function simular({ atividade, modo, valor, despesas = 0, outros = 0, local = "nenhum", aliqLocal = 0, fixo = 0, creditoIcms = 0, baseMaior = false }) {
  const cheia = VALORES.cbs + VALORES.ibs;
  const red = ATIVIDADES.find((x) => x.id === atividade).reducao;
  const aliquota = +(cheia * (1 - red / 100)).toFixed(4), t = aliquota / 100;
  const temPercentual = local === "iss" || local === "icms";
  const a = temPercentual ? aliqLocal / 100 : 0, m = baseMaior ? 1 : 0;
  const issFixo = local === "fixo" ? fixo : 0, credLocal = local === "icms" ? creditoIcms : 0;
  const custos = despesas + outros;

  let preco;
  if (modo === "formar") preco = Math.max(0, valor + custos + issFixo - credLocal) * (1 + m * a * t) / (1 - a);
  else if (modo === "manter") preco = m ? valor * (1 + t * a) / (1 + t) : valor / (1 + t * (1 - a));
  else preco = valor;
  preco = centavos(preco);

  const tributos = centavos(t * preco * (1 - a) / (1 + m * t * a));
  const clientePaga = modo === "manter" ? centavos(valor) : centavos(preco + tributos);
  const tributosNota = centavos(clientePaga - preco);
  const impostoLocal = centavos(a * (preco + m * tributosNota) + issFixo);
  const ibs = centavos(tributosNota * VALORES.ibs / cheia);
  // O ICMS das compras também fica fora da base do crédito de CBS e IBS.
  const credito = centavos(Math.max(0, despesas - credLocal) * cheia / 100);
  return {
    aliquota, preco, clientePaga, impostoLocal, credLocal, custos, credito,
    baseNova: centavos(preco - (temPercentual ? impostoLocal : 0)),
    tributos: tributosNota, ibs, cbs: centavos(tributosNota - ibs),
    pagar: centavos(Math.max(0, tributosNota - credito)),
    sobraCredito: centavos(Math.max(0, credito - tributosNota)),
    sobra: centavos(preco - impostoLocal + credLocal - custos),
  };
}

const limpar = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ");
const VAZIAS = new Set("a o as os um uma de do da dos das e ou que se eu me meu minha no na nos nas em para pra por com como qual quais quando sou tenho ser ter vou preciso precisa cnpj tecnico tem fazer faco posso ganho recebo".split(" "));

function buscar(texto) {
  const todas = limpar(texto).split(/\s+/).filter(Boolean);
  const termos = todas.filter((p) => !VAZIAS.has(p) && p.length > 1);
  if (!termos.length) return todas.length ? DUVIDAS.filter((d) => limpar(d.q).includes(todas.join(" "))) : DUVIDAS;
  const raiz = (p) => (p.length > 5 ? p.slice(0, -2) : p.length > 4 ? p.slice(0, -1) : p);
  const bate = (campo, t) => limpar(campo).split(/\s+/).some((p) => p === t || (t.length > 2 && p.startsWith(raiz(t))));
  return DUVIDAS.map((d) => ({ d, n: termos.reduce((s, t) => s + (bate(d.q, t) ? 4 : bate(d.k || "", t) ? 3 : bate(d.a, t) ? 1 : 0), 0) }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => x.d);
}

if (typeof module !== "undefined") module.exports = { avaliar, simular, buscar, lerValor };
