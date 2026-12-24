/* CONTEÚDO DO APP: edite este arquivo para mudar textos, valores e datas. */
const CONFIG = {
  atualizadoEm: "24 de dezembro de 2026",

  // OFERTA DO EBOOK
  // Cole o link de venda entre as aspas. Precisa começar com https://
  // Enquanto estiver vazio, a oferta não aparece no app.
  linkEbook: "",
  precoEbook: "", // opcional, por exemplo: "R$ 29,90"
  textoEbook: "Quero o ebook",
  tituloEbook: "CNPJ Técnico na Reforma Tributária",
  itensEbook: [
    "Oito casos práticos explicados",
    "Exemplo completo de um mês de trabalho, com as contas",
    "Perguntas para fazer ao contador",
    "Roteiro de atendimento e mensagem pronta, para contadores",
  ],
  // Frase de abertura da oferta, conforme o resultado do teste
  chamadaEbook: {
    inicio: "O guia completo, em linguagem simples",
    sim: "Você precisa do CNPJ técnico. Prepare-se com o guia completo",
    nao: "Quer entender melhor as regras?",
    atencao: "Entenda as regras antes de decidir",
  },

  // WHATSAPP: o link do app entra sozinho no fim da mensagem.
  mensagemIndicar: "Descubra se você precisa do CNPJ técnico da reforma tributária. O teste é gratuito e rápido:",
};

const VALORES = {
  cbs: 10.4,              // % em 2027
  ibs: 0.1,               // % em 2027
  limiteNano: 55000,      // por ano
  fatorAplicativo: 0.25,  // parte da receita de aplicativo que conta
  limiteMEI: 110000,      // por ano, em 2027
  limiteSimples: 4800000, // por ano
  limiteRural: 3600000,   // por ano
  aluguelImoveis: 3,      // precisa ter MAIS que isso
  aluguelReceita: 260500, // ano anterior (referência: out/2026)
  aluguelReceitaAno: 312600, // limite + 20%, no próprio ano
  inicioCobranca: "2027-03-01",
  issMinimo: 2, issMaximo: 5, // % (LC 116/2003)
};

const ATIVIDADES = [
  { id: "geral", nome: "Regra geral", reducao: 0 },
  { id: "regulamentada", nome: "Redução de 30%: profissão regulamentada", reducao: 30 },
  { id: "saude", nome: "Redução de 60%: serviço de saúde", reducao: 60 },
  { id: "aluguel", nome: "Redução de 70%: aluguel de imóveis", reducao: 70 },
];

const DATAS = [
  ["30/11/2026", "A Receita abriu a inscrição das pessoas físicas"],
  ["1º/1/2027", "Obrigatoriedade da inscrição no texto do decreto"],
  ["1º/3/2027", "Começa a cobrança da CBS e das novas alíquotas do IBS"],
  ["Março de 2027", "Previsão para o sistema permitir a baixa do cadastro"],
  ["31/12/2028", "Fim da dispensa temporária de alguns grupos"],
  ["2029 a 2032", "ICMS e ISS diminuem aos poucos"],
  ["2033", "ICMS e ISS deixam de existir"],
];

/* Parte das alíquotas atuais de ICMS e ISS que vale em cada ano (art. 128 do ADCT) */
const TRANSICAO = [["2027 e 2028", "100%"], ["2029", "90%"], ["2030", "80%"], ["2031", "70%"], ["2032", "60%"], ["2033", "Extintos"]];

const LINK_INSCRICAO = "https://www.gov.br/pt-br/servicos/inscrever-ou-atualizar-cnpj-de-pessoa-fisica-com-atividade-economica";

/* t = tema, q = pergunta, a = resposta, k = outras palavras para a busca, c = nota para o contador */
const DUVIDAS = [
  { t: "Básico", q: "O que é o CNPJ técnico?", a: "É um cadastro gratuito para pessoas físicas que pagam os novos tributos sobre o consumo, a CBS e o IBS. Funciona como a placa de um táxi: o motorista continua sendo a mesma pessoa, e a placa só identifica que aquele carro está trabalhando. No site da Receita, o nome é CNPJ Pessoa Física com Atividade Econômica (PFAE).", k: "significado pfae definição serve", c: "Natureza jurídica 413-8, criada pelo ADE Cocad nº 96/2026. O produtor rural pessoa física usa a 412-0 e tem fluxo próprio de inscrição." },
  { t: "Básico", q: "Vou virar empresa?", a: "Não. Você continua sendo pessoa física. Também não precisa de contrato social nem de Junta Comercial.", k: "abrir empresa pessoa jurídica pj contrato", c: "Os efeitos do cadastro se limitam à CBS e ao IBS (art. 105, § 4º, do Decreto 12.955/2026). Não há equiparação a pessoa jurídica." },
  { t: "Básico", q: "Meu CPF deixa de valer?", a: "Não. Ele segue como seu documento principal.", k: "substitui cpf documento" },
  { t: "Básico", q: "É a mesma coisa que MEI?", a: "Não. São cadastros diferentes, com regras diferentes. No MEI, CBS e IBS entram em um valor fixo dentro da guia mensal. No CNPJ técnico, você paga um percentual sobre o que recebe, com direito a créditos.", k: "microempreendedor diferença" },
  { t: "Básico", q: "O que são CBS e IBS?", a: "São os dois principais tributos da reforma. A CBS vai para o governo federal e substitui PIS e Cofins. O IBS vai para estados e municípios e substitui ICMS e ISS aos poucos, entre 2029 e 2033. Até o fim de 2032, os antigos e os novos convivem.", k: "imposto tributo reforma pis cofins icms iss" },
  { t: "Básico", q: "O que é crédito?", a: "É o tributo das compras do trabalho que reduz o valor a pagar. Uma padaria, por exemplo, desconta o que já pagou na farinha e recolhe só a diferença.", k: "desconto abater compras", c: "O crédito depende de documento fiscal eletrônico idôneo (art. 47 da LC 214/2025)." },
  { t: "Quem precisa", q: "Quem precisa do CNPJ técnico?", a: "A pessoa física que é contribuinte da CBS e do IBS. Merecem atenção: profissionais liberais, autônomos de maior renda, alguns donos de imóveis e titulares de cartório. Faça o teste para ver o seu caso.", k: "obrigado obrigatório devo ter preciso", c: "Ponto de partida: art. 21 da LC 214/2025. Exclusões: art. 26. Imóveis: art. 251." },
  { t: "Quem precisa", q: "Só recebo salário ou aposentadoria. Preciso?", a: "Não. Salário e aposentadoria não contam. Se você também trabalha por conta própria, avalie essa outra atividade.", k: "empregado clt carteira assinada aposentado inss" },
  { t: "Quem precisa", q: "Tenho emprego com carteira e atendo por fora. Preciso?", a: "O salário não conta. Avalie só a atividade por conta própria, usando o teste.", k: "clt bico extra freelancer" },
  { t: "Quem precisa", q: "Só tenho investimentos, como ações e CDB. Preciso?", a: "Não. Quem apenas recebe rendimentos de aplicações não se enquadra na regra.", k: "investidor bolsa renda fixa dividendos poupança" },
  { t: "Quem precisa", q: "O que é um nanoempreendedor?", a: "É quem trabalha por conta própria em pequena escala e não é MEI. Em 2027, precisa cumprir todas as condições: receber menos de R$ 55 mil no ano, sem descontar os gastos; exercer uma ocupação permitida ao MEI; não ser MEI; e não ter os impedimentos do MEI, como ser sócio de empresa.", k: "nano pequeno dispensa 55 mil", c: "Art. 26, IV, da LC 214/2025. A dispensa cadastral vem do Ato Conjunto RFB/CGIBS nº 6/2026." },
  { t: "Quem precisa", q: "Sou médico, advogado, contador, engenheiro ou psicólogo e ganho pouco. Preciso?", a: "Se você atua no próprio CPF, sim. Essas profissões não podem ser MEI, e a dispensa do nanoempreendedor exige uma ocupação permitida ao MEI. Por isso, a renda baixa não libera.", k: "profissional liberal médica advogada contadora psicóloga dentista" },
  { t: "Quem precisa", q: "Sou motorista ou entregador de aplicativo. Preciso?", a: "Só 25% do valor bruto entra na conta do limite de R$ 55 mil. Quem recebe R$ 120 mil no ano soma R$ 30 mil e, cumprindo as outras condições, fica dispensado.", k: "uber 99 ifood app moto" },
  { t: "Quem precisa", q: "Já sou MEI. Preciso?", a: "Em regra, não para a atividade que você exerce como MEI. Se você tem outra atividade no CPF, faça o teste para ela.", k: "microempreendedor" },
  { t: "Quem precisa", q: "Sou sócio de uma empresa. Posso ter o CNPJ técnico?", a: "Sim. Participar de empresa não impede a inscrição, mas pode impedir a condição de nanoempreendedor.", k: "sociedade cotista" },
  { t: "Quem precisa", q: "Sou produtor rural. Preciso?", a: "Com receita abaixo de R$ 3,6 milhões por ano, você está dispensado até 31/12/2028, se não optar pelo regime regular. A dispensa é temporária.", k: "fazenda agricultor sítio agro", c: "Art. 26, VI, da LC 214/2025 e Ato Conjunto RFB/CGIBS nº 8/2026." },
  { t: "Quem precisa", q: "Sou transportador autônomo de carga. Preciso?", a: "Você está dispensado até 31/12/2028, se não for contribuinte nem optar pelo regime regular.", k: "caminhoneiro frete caminhão", c: "Art. 26, VII, da LC 214/2025 e Ato Conjunto RFB/CGIBS nº 8/2026." },
  { t: "Quem precisa", q: "Sou titular ou interino de cartório. Preciso?", a: "Sim.", k: "tabelião registrador notário" },
  { t: "Imóveis", q: "Alugo imóveis. Preciso?", a: "Só se as duas condições ocorrerem juntas: 4 ou mais imóveis alugados e mais de R$ 260,5 mil recebidos no ano. Quem aluga até 3 imóveis, em regra, não precisa, qualquer que seja o valor.", k: "aluguel locação locador proprietário casa apartamento inquilino", c: "Art. 251 da LC 214/2025. Observa-se o ano anterior, mas o excesso superior a 20% do limite (cerca de R$ 312,6 mil) enquadra no próprio ano. O limite é corrigido pela inflação; o valor tem como referência outubro de 2026." },
  { t: "Imóveis", q: "Vendi imóveis. Preciso?", a: "Precisa quem, no ano anterior, vendeu mais de 3 imóveis comprados há menos de 5 anos, ou quem vendeu mais de 1 imóvel que construiu nos últimos 5 anos.", k: "venda casa apartamento construir construção terreno", c: "Art. 251 da LC 214/2025." },
  { t: "Inscrição", q: "Quanto custa a inscrição?", a: "Nada. A Receita não cobra taxa. Desconfie de quem cobrar “taxa da Receita”.", k: "preço valor gratuito grátis pagar taxa" },
  { t: "Inscrição", q: "Como faço a inscrição?", a: "Pela internet, no Portal de Serviços da Receita Federal. Você pode fazer ou autorizar um procurador. Veja a aba Passos para seguir cada etapa.", k: "inscrever cadastrar fazer cadastro onde site gov.br" },
  { t: "Inscrição", q: "Posso me inscrever só por garantia?", a: "Não é recomendado. Ao se inscrever, você declara estar ciente de que entra no regime em que se paga CBS e IBS. Quem é dispensado pode assumir obrigações que não tinha.", k: "precaução prevenir risco" },
  { t: "Inscrição", q: "Quando começa?", a: "A cobrança começa em 1º de março de 2027. A inscrição está aberta desde 30 de novembro de 2026. Sobre a data em que a inscrição passa a ser obrigatória há divergência: o decreto fala em 1º de janeiro, e o governo entende que também passou para março. O caminho seguro é estar com tudo pronto em 1º de janeiro.", k: "prazo data março janeiro adiamento stf", c: "Art. 105, § 4º-A, do Decreto 12.955/2026, incluído pelo Decreto 13.075/2026. O acordo homologado no STF em 21/12/2026 ainda depende de referendo do plenário." },
  { t: "Inscrição", q: "Posso mudar os dados depois?", a: "Endereço, telefone e e-mail, sim. A forma de atuação, quando a categoria permite. A ocupação, não: é preciso dar baixa e fazer outra inscrição.", k: "alterar atualizar trocar errei ocupação" },
  { t: "Inscrição", q: "Como cancelo o CNPJ técnico?", a: "Ainda não dá. A baixa está prevista para março de 2027.", k: "baixa encerrar cancelar fechar sair" },
  { t: "Inscrição", q: "O que acontece se eu não me inscrever?", a: "Quem é obrigado e não se inscreve fica sem conseguir emitir a nota exigida e pode ser multado. O cliente empresa também perde o crédito por falta de nota.", k: "multa penalidade punição", c: "Análise publicada pela Legal Cloud aponta multa de 10 UPF, a partir de R$ 2 mil, para a falta de inscrição no prazo (art. 341-G, I), além de multa própria pela falta de nota." },
  { t: "Inscrição", q: "Posso ter mais de um CNPJ técnico?", a: "Sim, em categorias ou estabelecimentos diferentes, mas não com a mesma ocupação e o mesmo endereço. Baixar um não encerra os outros.", k: "dois vários" },
  { t: "Inscrição", q: "Como evito golpes?", a: "Desconfie de quem cobra taxa, ameaça bloquear seu CPF ou pede sua senha do gov.br. Digite o endereço do site no navegador, em vez de clicar em links recebidos.", k: "fraude golpe senha boleto" },
  { t: "Impostos e notas", q: "Quanto vou pagar em 2027?", a: "Antes dos créditos: 10,5% na regra geral; 7,35% nas profissões regulamentadas com redução de 30%; 4,2% nos serviços de saúde com redução de 60%; e 3,15% no aluguel de imóveis. Nem toda profissão tem desconto. ISS ou ICMS são cobrados além disso, até 2032. Use o simulador para calcular.", k: "alíquota percentual porcentagem valor imposto", c: "Em 2027, CBS de 10,4% e IBS de 0,1%. Reduções das profissões regulamentadas: art. 127 da LC 214/2025, com serviço ligado à habilitação." },
  { t: "Impostos e notas", q: "Meu Imposto de Renda ou INSS muda?", a: "Não por causa do cadastro. Imposto de Renda, INSS e ISS continuam sendo calculados à parte.", k: "irpf ir carnê-leão previdência", c: "Seguem o carnê-leão, o livro-caixa e a contribuição previdenciária como contribuinte individual." },
  { t: "Impostos e notas", q: "Quem paga: eu ou o cliente?", a: "CBS e IBS são somados ao preço e aparecem separados na nota. Você pode somar os tributos ao preço ou manter o total e receber menos. Cliente empresa no regime regular, em regra, usa o valor como crédito. Para pessoa física, é custo. Antes de mudar o preço, veja o contrato.", k: "repassar preço aumentar honorários" },
  { t: "Impostos e notas", q: "Que nota preciso emitir?", a: "Para serviços, a NFS-e. Pergunte à prefeitura se deve usar o Emissor Nacional ou o sistema local.", k: "nota fiscal nfs-e nfse emitir recibo", c: "A inscrição federal não substitui o cadastro municipal. Verifique as exigências da prefeitura para NFS-e e ISS." },
  { t: "Impostos e notas", q: "Quais gastos geram crédito?", a: "As compras do trabalho com nota emitida no seu CNPJ técnico, e não no CPF. Gastos pessoais não geram crédito.", k: "despesas compras abater aluguel sala" },
  { t: "Impostos e notas", q: "O que é apuração assistida?", a: "É a conta que o Fisco monta com as notas para você conferir. Verifique se as notas e os créditos estão corretos antes de pagar.", k: "apuração guia pagamento mensal", c: "O Ato Conjunto RFB/CGIBS nº 15/2026 criou, para 2027, um pagamento estimado no mês seguinte e um acerto no segundo mês. O ato é anterior ao adiamento: confirme o calendário em vigor." },
  { t: "Impostos e notas", q: "ICMS e ISS continuam existindo?", a: "Sim, até 31/12/2032. Em 2027 e 2028, valem por inteiro. De 2029 a 2032, caem para 90%, 80%, 70% e 60% das alíquotas atuais. Em 2033, deixam de existir. Até lá, precisam entrar na formação do seu preço, junto com a CBS e o IBS.", k: "icms iss transição 2032 2033 acabar extinção municipal estadual", c: "Proporções no art. 128 do ADCT, incluído pela EC 132/2023." },
  { t: "Impostos e notas", q: "Pago CBS e IBS em cima do ISS ou do ICMS?", a: "Não. Até o fim de 2032, a lei tira o ICMS e o ISS da conta da CBS e do IBS. Se você cobra R$ 10.000 e R$ 500 são de ISS, a CBS e o IBS são calculados sobre R$ 9.500.", k: "base cálculo imposto sobre imposto cascata bitributação", c: "Art. 12, § 2º, V, da LC 214/2025, de 1º/1/2026 a 31/12/2032." },
  { t: "Impostos e notas", q: "ISS e ICMS são cobrados sobre a CBS e o IBS?", a: "Ainda há disputa. Vários estados e a prefeitura de São Paulo defendem que sim a partir de 2027, e contribuintes discutem isso na Justiça. No simulador, você pode ver os dois resultados. Confirme a posição do seu estado ou da sua cidade.", k: "base cálculo disputa justiça prefeitura estado", c: "A LC 214/2025 trata da exclusão do ICMS e do ISS da base da CBS e do IBS, mas não resolve o sentido contrário. Acompanhe os atos do fisco local, o Judiciário e o PLP 16/2025." },
  { t: "Impostos e notas", q: "Como formo meu preço em 2027?", a: "Some os gastos do trabalho, o que você quer que sobre e o ISS ou ICMS. Esse é o seu preço. Depois, some a CBS e o IBS para chegar ao total que o cliente paga. No simulador, escolha “Formar meu preço”.", k: "calcular preço custo custos margem lucro honorários cobrar" },
  { t: "Outros", q: "Meus dados pessoais ficarão públicos?", a: "A consulta pública mostra apenas o que a lei prevê. O sigilo fiscal continua protegido.", k: "privacidade endereço exposto" },
  { t: "Outros", q: "Posso virar MEI ou abrir empresa depois?", a: "Em princípio, sim, se cumprir as regras. Planeje a data com um contador, porque a baixa do cadastro ainda não está disponível.", k: "migrar mudar trocar" },
  { t: "Outros", q: "Vale mais a pena CNPJ técnico, MEI ou empresa no Simples?", a: "Depende da atividade e da renda. Em 2027, o MEI vai até R$ 110 mil por ano, e o Simples, até R$ 4,8 milhões. O CNPJ técnico não tem limite. Compare a carga total com um contador.", k: "melhor comparar simples nacional", c: "Inclua IRPF, contribuição previdenciária, ISS, honorários e o perfil dos clientes. Limites do MEI (R$ 110 mil em 2027 e R$ 140 mil a partir de 2028): LC 238/2026." },
];

const PASSOS = [
  ["Confirme que você precisa", "Faça o teste deste app e também o teste “Preciso de CNPJ?”, da Receita."],
  ["Acesse o serviço", "Procure por Inscrever ou Atualizar CNPJ de Pessoa Física com Atividade Econômica no gov.br. Não escolha a opção de abrir empresa."],
  ["Escolha a categoria", "São quatro: profissional liberal ou autônomo, operações com imóveis, titular de cartório e demais pessoas físicas."],
  ["Informe a ocupação", "Escolha com calma, porque ela não pode ser trocada depois no mesmo CNPJ."],
  ["Diga como você atua", "Conforme a categoria, pode ser em local fixo, pela internet ou no endereço do cliente."],
  ["Preencha contatos e endereços", "Confira os dados que o sistema já traz."],
  ["Leia as declarações", "Uma delas trata da entrada no regime da CBS e do IBS. Outra, da regularidade no conselho."],
  ["Revise, assine e guarde o comprovante", "Anote também o número do CNPJ."],
];

const LEVAR_AO_CONTADOR = [
  "Quanto recebeu em 2026, mês a mês",
  "Quanto veio de pessoas físicas e quanto veio de empresas",
  "Lista dos gastos do trabalho, com as notas",
  "Outras rendas: salário, aluguel ou participação em empresa",
  "Quantidade de imóveis alugados ou vendidos, se houver",
  "Contratos em vigor com clientes",
];

const TAREFAS_MES = [
  ["Emitir a nota de cada serviço", "Para serviços, o documento é a NFS-e."],
  ["Guardar as notas das compras do trabalho", "Peça a nota com o CNPJ técnico, não com o CPF."],
  ["Conferir e pagar", "Verifique se as notas e os créditos da apuração assistida estão corretos."],
];

const GLOSSARIO = [
  ["Alíquota", "Percentual usado para calcular o tributo"],
  ["Apuração assistida", "Conta que o Fisco monta com as notas, para o contribuinte conferir"],
  ["Baixa", "Encerramento de um cadastro"],
  ["Carnê-leão", "Recolhimento mensal do Imposto de Renda de quem recebe de pessoas físicas"],
  ["Contribuinte", "Quem tem a obrigação de pagar o tributo"],
  ["Crédito", "Tributo das compras do trabalho que reduz o valor a pagar"],
  ["Fisco", "Órgãos que cobram e fiscalizam tributos"],
  ["NFS-e", "Nota fiscal eletrônica de serviço"],
  ["PFAE", "Pessoa Física com Atividade Econômica, o nome oficial do CNPJ técnico"],
  ["Regime regular", "Regime em que se calcula e paga CBS e IBS, com direito a créditos"],
];
