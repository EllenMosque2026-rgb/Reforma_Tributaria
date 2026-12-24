# CNPJ Técnico: teste, simulador e dúvidas

App gratuito e em linguagem simples sobre o CNPJ técnico na reforma tributária. Funciona no celular e no computador, pode ser instalado na tela inicial e abre sem internet depois do primeiro acesso.

## O que o app faz

- **Teste:** poucas perguntas para saber se a pessoa precisa do CNPJ técnico.
- **Simulador:** formação do preço e estimativa mensal de CBS, IBS e ISS ou ICMS em 2027, com créditos.
- **Dúvidas:** respostas com busca, glossário e notas para contadores.
- **Passos:** lista para marcar durante a inscrição.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Clique em **Add file > Upload files** e envie todos os arquivos desta pasta, sem criar subpastas.
3. Clique em **Commit changes**.
4. Abra **Settings > Pages**.
5. Em **Source**, escolha **Deploy from a branch**. Depois selecione **main** e **/ (root)** e salve.
6. Aguarde alguns minutos. O endereço será `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Como atualizar

| Para mudar | Arquivo |
| --- | --- |
| Textos, valores, datas e link do ebook | `dados.js` |
| Perguntas do teste e contas | `regras.js` |
| Cores e aparência | `style.css` |
| Telas | `app.js` |

## Oferta do ebook e WhatsApp

No começo de `dados.js`, cole o link de venda em `linkEbook`. O link precisa começar com `https://`. A oferta passa a aparecer na tela inicial e no resultado do teste. Enquanto o campo estiver vazio, ela não aparece. O preço, em `precoEbook`, é opcional.

Os botões de WhatsApp já funcionam: a pessoa escolhe para quem enviar. O link do app entra sozinho na mensagem.

## Cuidado ao mudar valores

Alguns valores também aparecem escritos nas respostas e perguntas. Ao mudar um limite, procure o valor antigo em `dados.js` e `regras.js`.

## Privacidade

O app não tem cadastro nem servidor próprio. As respostas ficam salvas só no aparelho da pessoa, a menos que ela escolha enviar o resultado pelo WhatsApp.

## Aviso

Conteúdo educativo, atualizado até 24 de dezembro de 2026. Não substitui a análise de um contador ou advogado. As regras podem mudar.

## Fontes tipográficas

DM Sans e Playfair Display, sob a licença SIL Open Font License 1.1.
