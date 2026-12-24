/* TELAS */
const $ = (s, el = document) => el.querySelector(s);
const tela = $("#conteudo");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const guardar = {
  ler(k, padrao) { try { return JSON.parse(localStorage.getItem("cnpjt-" + k)) ?? padrao; } catch { return padrao; } },
  por(k, v) { try { localStorage.setItem("cnpjt-" + k, JSON.stringify(v)); } catch { /* sem armazenamento: segue sem salvar */ } },
};

const contador = (t) => (t ? `<details class="contador"><summary>Para o contador</summary><p>${esc(t)}</p></details>` : "");
const oferta = (tipo) => {
  const link = CONFIG.linkEbook.trim();
  if (!/^https:\/\//.test(link)) return "";
  return `<section class="oferta" aria-label="Ebook">
    <p class="chamada">${esc(CONFIG.chamadaEbook[tipo])}</p>
    <h2>${esc(CONFIG.tituloEbook)}</h2>
    <ul>${CONFIG.itensEbook.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
    ${CONFIG.precoEbook ? `<p class="preco">${esc(CONFIG.precoEbook)}</p>` : ""}
    <a class="botao" href="${esc(link)}" target="_blank" rel="noopener">${esc(CONFIG.textoEbook)}</a>
  </section>`;
};
const zap = (texto, rotulo) => `<a class="botao claro zap" href="https://wa.me/?text=${encodeURIComponent(texto + "\n" + location.origin + location.pathname)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>${rotulo}</a>`;

/* ---------- Início ---------- */
function inicio() {
  const [a, m, d] = VALORES.inicioCobranca.split("-").map(Number);
  const h = new Date();
  const dias = Math.round((Date.UTC(a, m - 1, d) - Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5);
  tela.innerHTML = `
  <section class="capa">
    <h1>Você precisa do CNPJ técnico?</h1>
    <p>Responda a poucas perguntas e descubra em linguagem simples.</p>
    <a class="botao" href="#teste">Fazer o teste</a>
  </section>
  <p class="prazo">${dias > 0 ? `<strong>${dias}</strong> ${dias === 1 ? "dia" : "dias"} para o início da cobrança de CBS e IBS, em 1º de março de 2027` : "A cobrança de CBS e IBS estava prevista para começar em 1º de março de 2027. Confira a situação atual no site da Receita."}</p>
  <div class="atalhos">
    <a href="#simulador"><strong>Formar meu preço e simular tributos</strong><span>CBS, IBS e ISS ou ICMS no seu preço</span></a>
    <a href="#duvidas"><strong>Tirar uma dúvida</strong><span>${DUVIDAS.length} respostas com busca</span></a>
    <a href="#guia"><strong>Fazer a inscrição</strong><span>${PASSOS.length} passos para marcar</span></a>
  </div>
  <h2>O essencial</h2>
  <p>O CNPJ técnico é um cadastro gratuito para pessoas físicas que pagam a CBS e o IBS. <strong>Ele não abre empresa e não substitui o CPF.</strong></p>
  <p class="alerta">Não faça o cadastro “só por garantia”.</p>
  <h2>As datas que importam</h2>
  <dl class="datas">${DATAS.map(([q, o]) => `<div><dt>${q}</dt><dd>${o}</dd></div>`).join("")}</dl>
  ${oferta("inicio")}
  ${zap(CONFIG.mensagemIndicar, "Indicar o app no WhatsApp")}`;
}

/* ---------- Teste ---------- */
let respostas = {}, ordem = [];
function teste() {
  const passo = avaliar(respostas);
  if (passo.resultado) return resultado(passo.resultado);
  const id = passo.proxima, q = PERGUNTAS[id];
  tela.innerHTML = `
  <p class="etapa">Pergunta ${ordem.length + 1}</p>
  <h1 id="pergunta" tabindex="-1">${q.p}</h1>
  ${q.d ? `<p>${q.d}</p>` : ""}
  ${q.valor
    ? `<form id="fvalor" novalidate><label for="valor">Valor em reais</label><div class="dinheiro"><span>R$</span><input id="valor" inputmode="decimal" autocomplete="off" placeholder="0" aria-describedby="erro"></div><p id="erro" class="erro" role="alert"></p><button class="botao">Continuar</button></form>`
    : `<div class="opcoes" role="group" aria-labelledby="pergunta">${q.o.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join("")}</div>`}
  ${ordem.length ? `<button class="texto" id="voltar">Voltar</button>` : ""}`;
  const responder = (v) => { respostas[id] = v; ordem.push(id); teste(); focar(); };
  tela.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => responder(b.dataset.v)));
  const f = $("#fvalor");
  if (f) {
    mascara($("#valor"));
    f.onsubmit = (e) => {
      e.preventDefault();
      const t = $("#valor").value;
      if (!/\d/.test(t)) { $("#erro").textContent = "Digite um valor. Pode ser aproximado."; $("#valor").focus(); return; }
      responder(lerValor(t));
    };
  }
  ligarVoltar();
}
function ligarVoltar() {
  const v = $("#voltar");
  if (v) v.onclick = () => { delete respostas[ordem.pop()]; teste(); focar(); };
}
function focar() { scrollTo(0, 0); $("h1", tela)?.focus({ preventScroll: true }); }

function resultado(r) {
  const nome = PERGUNTAS.atividade.o.find(([v]) => v === respostas.atividade)[1];
  const lista = guardar.ler("resultados", {});
  lista[respostas.atividade] = { nome, titulo: r.titulo, tipo: r.tipo };
  guardar.por("resultados", lista);
  const outros = Object.entries(lista).filter(([k]) => k !== respostas.atividade);
  tela.innerHTML = `
  <section class="resultado ${r.tipo}"><p>${nome}</p><h1 tabindex="-1">${r.titulo}</h1></section>
  <h2>Por quê</h2><p>${r.motivo}</p>
  <h2>O que fazer agora</h2><p>${r.passo}</p>
  ${contador(r.legal)}
  ${zap(`Fiz o teste do CNPJ técnico.\nAtividade: ${nome}\nResultado: ${r.titulo}\n\nO teste é uma orientação, não um parecer. Faça o seu:`, "Enviar resultado no WhatsApp")}
  ${oferta(r.tipo)}
  <p class="nota">Este teste é uma orientação, não um parecer.</p>
  <div class="acoes">
    <button class="botao" id="outra">Avaliar outra atividade</button>
    ${r.tipo === "sim" ? `<a class="botao claro" href="#simulador">Simular quanto vou pagar</a>` : ""}
    <button class="texto" id="voltar">Voltar</button>
  </div>
  ${outros.length ? `<h2>Suas outras atividades</h2><ul class="outros">${outros.map(([, o]) => `<li><span>${esc(o.nome)}</span><strong>${esc(o.titulo)}</strong></li>`).join("")}</ul><button class="texto" id="apagar">Apagar resultados salvos</button>` : ""}`;
  $("#outra").onclick = () => { respostas = {}; ordem = []; teste(); focar(); };
  ligarVoltar();
  const ap = $("#apagar");
  if (ap) ap.onclick = () => { guardar.por("resultados", {}); teste(); };
}

/* ---------- Simulador ---------- */
function mascara(i) {
  i.addEventListener("blur", () => { if (/\d/.test(i.value)) i.value = lerValor(i.value).toLocaleString("pt-BR", { maximumFractionDigits: 2 }); });
}
const MODOS = {
  formar: ["Formar meu preço a partir dos custos", "Quanto você quer que sobre no mês", "Depois dos gastos e do ISS ou ICMS, mas antes do Imposto de Renda e do INSS."],
  somar: ["Somar CBS e IBS ao preço que cobro hoje", "Quanto você cobra hoje no mês", "O valor com ISS ou ICMS já incluído."],
  manter: ["Manter o total que o cliente paga", "Total que o cliente paga no mês", "CBS, IBS e ISS ou ICMS saem de dentro desse valor."],
};
const LOCAIS = { iss: "ISS em percentual (serviços)", fixo: "ISS fixo (alguns autônomos)", icms: "ICMS (venda de mercadorias)", nenhum: "Nenhum dos dois" };

function simulador() {
  const s = { atividade: "regulamentada", modo: "somar", valor: "10.000", despesas: "1.500", outros: "0", local: "iss", aliqLocal: "5", fixo: "", creditoIcms: "0", baseMaior: false, ...guardar.ler("simulacao2", {}) };
  const dinheiro = (id, rotulo, ajuda) => `<div id="c-${id}"><label for="${id}">${rotulo}</label><div class="dinheiro"><span>R$</span><input id="${id}" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(s[id])}" aria-describedby="a-${id}"></div><p class="ajuda" id="a-${id}">${ajuda}</p></div>`;
  const opcoes = (l, atual) => l.map(([v, t]) => `<option value="${v}"${v === atual ? " selected" : ""}>${t}</option>`).join("");
  tela.innerHTML = `
  <h1>Simulador de preço e tributos</h1>
  <p>Estimativa de um mês em 2027, com CBS, IBS e ISS ou ICMS. Os números iniciais são só um exemplo: troque pelos seus.</p>
  <form id="fsim">
    <fieldset><legend>O que você quer fazer?</legend>
      ${Object.entries(MODOS).map(([v, [t]]) => `<label class="radio"><input type="radio" name="modo" value="${v}"${v === s.modo ? " checked" : ""}><span>${t}</span></label>`).join("")}
    </fieldset>
    <label for="atividade">Tipo de atividade</label>
    <select id="atividade">${opcoes(ATIVIDADES.map((a) => [a.id, a.nome]), s.atividade)}</select>
    <p class="ajuda">Nem toda profissão tem redução. Se não tiver certeza, use a regra geral.</p>
    ${dinheiro("valor", "", "")}
    <h2>Seus custos</h2>
    ${dinheiro("despesas", "Gastos que geram crédito", "Só gastos com nota no CNPJ técnico e alíquota cheia. Use o valor antes de CBS e IBS.")}
    ${dinheiro("outros", "Outros gastos do trabalho", "Os que não geram crédito, como compras sem nota no CNPJ técnico.")}
    <div id="c-local">
      <h2>ISS ou ICMS</h2>
      <label for="local">Qual deles você paga?</label>
      <select id="local">${opcoes(Object.entries(LOCAIS), s.local)}</select>
      <div id="c-aliqLocal"><label for="aliqLocal" id="r-aliq"></label><div class="dinheiro"><input id="aliqLocal" inputmode="decimal" autocomplete="off" value="${esc(s.aliqLocal)}" aria-describedby="a-aliq"><span class="pct">%</span></div><p class="ajuda" id="a-aliq"></p></div>
      ${dinheiro("fixo", "Valor do ISS por mês", "Se você paga por ano, divida por 12. Algumas cidades cobram assim de autônomos.")}
      ${dinheiro("creditoIcms", "Crédito de ICMS das compras", "O ICMS destacado nas notas de compra, se você puder usar.")}
      <label class="radio" id="c-base"><input type="checkbox" id="baseMaior"${s.baseMaior ? " checked" : ""}><span id="r-base"></span></label>
      <p class="ajuda" id="a-base">Esse ponto está em disputa. Marque e desmarque para comparar, e confirme com o seu estado ou a sua cidade.</p>
    </div>
  </form>
  <section id="saida" aria-live="polite"></section>`;
  const f = $("#fsim"), campos = ["valor", "despesas", "outros", "fixo", "creditoIcms", "aliqLocal"];
  const calc = () => {
    const e = { atividade: $("#atividade").value, modo: f.elements.modo.value, local: $("#local").value, baseMaior: $("#baseMaior").checked };
    campos.forEach((c) => (e[c] = $("#" + c).value));
    guardar.por("simulacao2", e);
    const aluguel = e.atividade === "aluguel", nome = e.local === "icms" ? "ICMS" : "ISS";
    if (aluguel) e.local = "nenhum";
    const pct = e.local === "iss" || e.local === "icms";
    $("#c-local").hidden = aluguel;
    $("#c-aliqLocal").hidden = $("#c-base").hidden = $("#a-base").hidden = !pct;
    $("#c-fixo").hidden = e.local !== "fixo";
    $("#c-creditoIcms").hidden = e.local !== "icms";
    $("label[for=valor]").textContent = MODOS[e.modo][1];
    $("#a-valor").textContent = aluguel && e.modo !== "formar" ? "Some todos os aluguéis do mês." : aluguel ? "Depois dos gastos, mas antes do Imposto de Renda." : MODOS[e.modo][2];
    $("#r-aliq").textContent = `Alíquota do ${nome}`;
    $("#a-aliq").textContent = e.local === "icms" ? "Muda conforme o estado e o produto. Confirme a sua." : "Vai de 2% a 5%, conforme a cidade e o serviço. Confirme na prefeitura.";
    $("#r-base").textContent = `Calcular o ${nome} também sobre CBS e IBS`;
    const n = { ...e };
    campos.forEach((c) => (n[c] = lerValor(e[c])));
    saida(n, nome);
  };
  campos.forEach((c) => mascara($("#" + c)));
  $("#local").addEventListener("change", () => { $("#aliqLocal").value = $("#local").value === "iss" ? "5" : ""; });
  f.oninput = calc; f.onchange = calc; f.onsubmit = (e) => e.preventDefault();
  calc();
}
function saida(e, nome) {
  const aviso = (t) => { $("#saida").innerHTML = `<p class="nota pede">${t}</p>`; };
  if (!e.valor) return aviso("Preencha o primeiro valor para ver o resultado.");
  if (e.local === "icms" && !e.aliqLocal) return aviso("Preencha a alíquota do ICMS para ver o resultado.");
  if (e.local === "iss" && (e.aliqLocal < VALORES.issMinimo || e.aliqLocal > VALORES.issMaximo)) return aviso(`A alíquota do ISS vai de ${VALORES.issMinimo}% a ${VALORES.issMaximo}%. Se você é isento, escolha “Nenhum dos dois”.`);
  if (e.aliqLocal > 40 && e.local === "icms") return aviso("Confira a alíquota do ICMS: ela parece alta demais.");
  const r = simular(e), temLocal = e.local !== "nenhum", pct = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
  const linha = (a, b, c = "") => `<tr class="${c}"><th scope="row">${a}</th><td>${b}</td></tr>`;
  $("#saida").innerHTML = `
  <div class="total"><p>O cliente paga no mês</p><strong>${reais(r.clientePaga)}</strong><p>${r.sobra < 0 ? "Faltam" : "Sobram"} ${reais(Math.abs(r.sobra))} para você, antes de Imposto de Renda${e.atividade === "aluguel" ? "" : " e INSS"}</p></div>
  ${r.sobra < 0 ? `<p class="alerta">Esse preço não cobre os seus custos.</p>` : ""}
  <h2>Como o preço se forma</h2>
  <table>
    ${linha("Gastos do trabalho", reais(r.custos))}
    ${temLocal ? linha(nome + (e.local === "fixo" ? " fixo" : ` (${pct(e.aliqLocal)})`), reais(r.impostoLocal)) : ""}
    ${r.credLocal ? linha("Crédito de ICMS das compras", "− " + reais(r.credLocal)) : ""}
    ${linha("O que sobra para você", (r.sobra < 0 ? "− " : "") + reais(Math.abs(r.sobra)))}
    ${linha("Seu preço, sem CBS e IBS", reais(r.preco), "forte")}
    ${linha("CBS", reais(r.cbs))}
    ${linha("IBS", reais(r.ibs))}
    ${linha("O cliente paga", reais(r.clientePaga), "forte")}
  </table>
  <h2>CBS e IBS a pagar</h2>
  <table>
    ${linha(`${pct(r.aliquota)} sobre ${reais(r.baseNova)}`, reais(r.tributos))}
    ${linha("Crédito dos gastos", "− " + reais(r.credito))}
    ${linha("A pagar", reais(r.pagar), "forte")}
  </table>
  ${r.sobraCredito ? `<p class="nota">Os créditos passaram dos tributos em ${reais(r.sobraCredito)}. Veja com um contador como usar esse saldo.</p>` : ""}
  ${e.local === "iss" || e.local === "icms" ? `<p class="nota">O ${nome} fica fora da conta da CBS e do IBS até o fim de 2032. Por isso, a base é menor que o preço.</p>` : ""}
  <p class="nota">${e.atividade === "aluguel" ? "O aluguel de imóveis não paga ISS nem ICMS. Pode haver reduções na base de cálculo, que não entram nesta conta. O Imposto de Renda é calculado à parte." : "Imposto de Renda e INSS são calculados à parte. O crédito é uma estimativa: vale o valor destacado na nota do fornecedor."}${e.local === "icms" ? " Substituição tributária e benefícios de ICMS não entram nesta conta." : ""}</p>
  ${contador("Base da CBS e do IBS sem ICMS e ISS até 31/12/2032: art. 12, § 2º, V, da LC 214/2025. A inclusão da CBS e do IBS na base do ICMS e do ISS está em disputa. O ISS fixo entra aqui como custo e não reduz a base da CBS e do IBS: confirme o tratamento no caso concreto.")}
  ${temLocal ? `<h2>O que muda até 2033</h2><p>Parte das alíquotas atuais de ICMS e ISS que vale em cada ano:</p><dl class="datas">${TRANSICAO.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p class="nota">Enquanto eles caem, o IBS sobe. As alíquotas do IBS a partir de 2029 ainda serão definidas, por isso o simulador calcula só 2027.</p>` : ""}
  ${e.atividade === "aluguel" ? "" : comparar(r.preco * 12, e.atividade)}`;
}
function comparar(ano, atv) {
  const V = VALORES;
  const cabe = (l) => (ano <= l ? `cabe no limite de ${reais(l, 0)}` : `passa do limite de ${reais(l, 0)}`);
  const mei = atv === "regulamentada" ? "em regra, profissões regulamentadas não podem ser MEI" : cabe(V.limiteMEI) + (ano <= V.limiteMEI ? ", se a ocupação for permitida" : "");
  return `<h2>Compare os caminhos</h2>
  <p>Mantendo esse valor, você cobra ${reais(ano, 0)} por ano.</p>
  <dl class="datas"><div><dt>MEI</dt><dd>Em 2027, ${mei}. Valor fixo na guia mensal.</dd></div>
  <div><dt>Simples</dt><dd>${cabe(V.limiteSimples).replace(/^./, (c) => c.toUpperCase())}. CBS e IBS, em regra, dentro da guia.</dd></div>
  <div><dt>CNPJ técnico</dt><dd>Sem limite. Percentual sobre o que recebe, com direito a créditos.</dd></div></dl>
  <p class="nota">Antes de decidir, compare a carga total com um contador, incluindo Imposto de Renda, INSS, ISS e honorários.</p>`;
}

/* ---------- Dúvidas ---------- */
let tema = "Todas";
function duvidas() {
  const temas = ["Todas", ...new Set(DUVIDAS.map((d) => d.t)), "Glossário"];
  tela.innerHTML = `
  <h1>Tire sua dúvida</h1>
  <label for="busca">Digite uma palavra ou a sua pergunta</label>
  <input id="busca" type="search" autocomplete="off" placeholder="Ex.: aluguel, multa, sou médica">
  <div class="temas" role="group" aria-label="Temas">${temas.map((t) => `<button data-t="${t}" aria-pressed="${t === tema}">${t}</button>`).join("")}</div>
  <p id="conta" class="nota" role="status"></p><div id="lista"></div>`;
  const listar = () => {
    const txt = $("#busca").value.trim();
    if (tema === "Glossário" && !txt) {
      $("#conta").textContent = "";
      $("#lista").innerHTML = `<dl class="datas">${GLOSSARIO.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
      return;
    }
    const l = buscar(txt).filter((d) => txt || tema === "Todas" || d.t === tema);
    $("#conta").textContent = !txt ? "" : l.length ? `${l.length} ${l.length === 1 ? "resposta encontrada" : "respostas encontradas"}` : "Não achei essa dúvida. Tente outra palavra, como “nota”, “MEI” ou “prazo”, ou leve a pergunta a um contador.";
    $("#lista").innerHTML = l.map((d, i) => `<details class="duvida"${txt && i === 0 ? " open" : ""}><summary>${d.q}</summary><p>${d.a}</p>${contador(d.c)}</details>`).join("");
  };
  $("#busca").oninput = listar;
  tela.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => {
    tema = b.dataset.t; $("#busca").value = "";
    tela.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    listar();
  }));
  listar();
}

/* ---------- Passos ---------- */
function guia() {
  const feitos = guardar.ler("passos", {});
  const item = (id, t, d = "") => `<label class="marcar"><input type="checkbox" data-id="${id}"${feitos[id] ? " checked" : ""}><span><strong>${t}</strong>${d ? `<small>${d}</small>` : ""}</span></label>`;
  tela.innerHTML = `
  <h1>Passo a passo</h1>
  <p>Só siga se o teste indicou que você precisa. A inscrição é gratuita.</p>
  <progress id="barra" max="${PASSOS.length}" aria-label="Passos da inscrição concluídos"></progress><p class="nota" id="andamento"></p>
  ${PASSOS.map(([t, d], i) => item("p" + i, `${i + 1}. ${t}`, d)).join("")}
  <a class="botao" href="${LINK_INSCRICAO}" target="_blank" rel="noopener">Abrir o serviço no gov.br</a>
  <p class="alerta">Ninguém da Receita cobra taxa nem pede sua senha do gov.br.</p>
  <h2>O que levar ao contador</h2>${LEVAR_AO_CONTADOR.map((t, i) => item("c" + i, t)).join("")}
  <h2>Depois da inscrição, todo mês</h2>
  <ol>${TAREFAS_MES.map(([t, d]) => `<li><strong>${t}.</strong> ${d}</li>`).join("")}</ol>
  <button class="texto" id="limpar">Desmarcar tudo</button>`;
  const andar = () => {
    const n = PASSOS.filter((_, i) => feitos["p" + i]).length;
    $("#barra").value = n; $("#andamento").textContent = `${n} de ${PASSOS.length} passos concluídos`;
  };
  tela.querySelectorAll("[data-id]").forEach((c) => (c.onchange = () => { feitos[c.dataset.id] = c.checked; guardar.por("passos", feitos); andar(); }));
  $("#limpar").onclick = () => { guardar.por("passos", {}); guia(); };
  andar();
}

/* ---------- Navegação ---------- */
const TELAS = { inicio, teste, simulador, duvidas, guia };
function navegar() {
  const id = location.hash.slice(1) || "inicio";
  if (!TELAS[id]) return;
  document.querySelectorAll(".menu a").forEach((a) => (a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  TELAS[id](); scrollTo(0, 0);
}
addEventListener("hashchange", navegar);
$(".pular").onclick = (e) => { e.preventDefault(); tela.focus(); };
$("#atualizado").textContent = CONFIG.atualizadoEm;
navegar();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
