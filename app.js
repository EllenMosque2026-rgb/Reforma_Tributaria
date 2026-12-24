/* TELAS */
const $ = (s, el = document) => el.querySelector(s);
const tela = $("#conteudo");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const guardar = {
  ler(k, padrao) { try { return JSON.parse(localStorage.getItem("cnpjt-" + k)) ?? padrao; } catch { return padrao; } },
  por(k, v) { try { localStorage.setItem("cnpjt-" + k, JSON.stringify(v)); } catch { /* sem armazenamento: segue sem salvar */ } },
};

const contador = (t) => (t ? `<details class="contador"><summary>Para o contador</summary><p>${esc(t)}</p></details>` : "");
const botaoEbook = () => (/^https:\/\//.test(CONFIG.linkEbook) ? `<a class="botao" href="${esc(CONFIG.linkEbook)}" target="_blank" rel="noopener">${esc(CONFIG.textoEbook)}</a>` : "");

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
    <a href="#simulador"><strong>Simular quanto vou pagar</strong><span>CBS e IBS do mês, com créditos</span></a>
    <a href="#duvidas"><strong>Tirar uma dúvida</strong><span>${DUVIDAS.length} respostas com busca</span></a>
    <a href="#guia"><strong>Fazer a inscrição</strong><span>${PASSOS.length} passos para marcar</span></a>
  </div>
  <h2>O essencial</h2>
  <p>O CNPJ técnico é um cadastro gratuito para pessoas físicas que pagam a CBS e o IBS. <strong>Ele não abre empresa e não substitui o CPF.</strong></p>
  <p class="alerta">Não faça o cadastro “só por garantia”.</p>
  <h2>As datas que importam</h2>
  <dl class="datas">${DATAS.map(([q, o]) => `<div><dt>${q}</dt><dd>${o}</dd></div>`).join("")}</dl>
  ${botaoEbook()}`;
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
function simulador() {
  const s = guardar.ler("simulacao", { atividade: "regulamentada", valor: "10.000", despesas: "1.500", modo: "somar" });
  tela.innerHTML = `
  <h1>Simulador de CBS e IBS</h1>
  <p>Estimativa de um mês em 2027. Os números iniciais são só um exemplo: troque pelos seus.</p>
  <form id="fsim">
    <label for="atividade">Tipo de atividade</label>
    <select id="atividade">${ATIVIDADES.map((a) => `<option value="${a.id}"${a.id === s.atividade ? " selected" : ""}>${a.nome}</option>`).join("")}</select>
    <p class="ajuda">Nem toda profissão tem redução. Se não tiver certeza, use a regra geral.</p>
    <label for="valor">Quanto você cobra no mês</label>
    <div class="dinheiro"><span>R$</span><input id="valor" inputmode="decimal" autocomplete="off" value="${esc(s.valor)}"></div>
    <label for="despesas">Gastos do trabalho que geram crédito</label>
    <div class="dinheiro"><span>R$</span><input id="despesas" inputmode="decimal" autocomplete="off" value="${esc(s.despesas)}" aria-describedby="ajd"></div>
    <p class="ajuda" id="ajd">Só gastos com nota no CNPJ técnico e alíquota cheia. Use o valor antes de CBS e IBS.</p>
    <fieldset><legend>Como fica o seu preço?</legend>
      <label class="radio"><input type="radio" name="modo" value="somar"${s.modo !== "manter" ? " checked" : ""}><span>Somar os tributos ao preço</span></label>
      <label class="radio"><input type="radio" name="modo" value="manter"${s.modo === "manter" ? " checked" : ""}><span>Manter o total que o cliente paga hoje</span></label>
    </fieldset>
  </form>
  <section id="saida" aria-live="polite"></section>`;
  const f = $("#fsim");
  const calc = () => {
    const e = { atividade: $("#atividade").value, valor: $("#valor").value, despesas: $("#despesas").value, modo: f.elements.modo.value };
    guardar.por("simulacao", e);
    saida({ ...e, valor: lerValor(e.valor), despesas: lerValor(e.despesas) });
  };
  mascara($("#valor")); mascara($("#despesas"));
  f.oninput = calc; f.onsubmit = (e) => e.preventDefault();
  calc();
}
function saida(e) {
  const r = simular(e), ano = e.valor * 12, pct = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
  if (!e.valor) { $("#saida").innerHTML = `<p class="nota">Digite quanto você cobra no mês para ver o resultado.</p>`; return; }
  const linha = (a, b, c = "") => `<tr class="${c}"><th scope="row">${a}</th><td>${b}</td></tr>`;
  $("#saida").innerHTML = `
  <div class="total"><p>CBS e IBS a pagar no mês</p><strong>${reais(r.pagar)}</strong></div>
  ${r.sobraCredito ? `<p class="nota">Os créditos passaram dos tributos em ${reais(r.sobraCredito)}. Veja com um contador como usar esse saldo.</p>` : ""}
  <table>
    ${linha("O cliente paga", reais(r.clientePaga))}
    ${linha(`CBS`, reais(r.cbs))}
    ${linha(`IBS`, reais(r.ibs))}
    ${linha(`Total na nota (${pct(r.aliquota)})`, reais(r.tributos))}
    ${linha("Crédito dos gastos", "− " + reais(r.credito))}
    ${linha("A pagar", reais(r.pagar), "forte")}
    ${linha("Fica com você, antes dos créditos e dos outros tributos", reais(r.base))}
  </table>
  <p class="nota">Imposto de Renda, INSS e ISS são calculados à parte.${e.atividade === "aluguel" ? " No aluguel, pode haver reduções na base de cálculo, que não entram nesta conta." : ""}</p>
  ${e.atividade === "aluguel" ? "" : comparar(ano, e.atividade)}`;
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
