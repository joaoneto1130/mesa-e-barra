# Ligar o assistente do Mesa e Barra no Gemini

Guia para criar uma chave gratuita da API do Gemini, testar no terminal e usar no app.
Tempo: uns 15 minutos.

## Antes de começar

- **O Gemini não funciona dentro do claude.ai.** A página publicada no Claude bloqueia acesso a sites externos, então lá o assistente continua usando o Claude. O Gemini funciona no app aberto pelo computador (`app/index.html`) e, mais tarde, no app hospedado.
- **Contas novas não usam o 2.5.** O Google mantém os modelos 2.5 só para contas que já os usavam; para as outras, a API responde "no longer available to new users". Por isso o app e os comandos abaixo usam o `gemini-3.5-flash-lite`, que foi testado e responde em poucos segundos. O `gemini-3.8-flash` é mais capaz, mas às vezes fica sobrecarregado (erro 503). Se a sua conta for antiga e você quiser o 2.5, troque o nome do modelo.
- **O projeto da chave precisa estar no plano gratuito ou ter saldo.** Se o projeto tiver faturamento pré-pago vinculado e o saldo for zero, toda chamada falha com o erro 402 ("Your prepayment credits are depleted"). Veja o passo 1.1.
- **No plano gratuito, o Google pode usar o que você envia para melhorar os produtos dele.** Nos testes, use dados fictícios (nome, peso e rotina inventados). O plano pago não usa os dados; veja o passo 6.

## 1. Criar a chave (grátis, sem cartão)

1. Abra <https://aistudio.google.com> e entre com sua conta Google.
2. No menu, procure **Get API key** (ou "Chaves de API").
3. Na primeira vez, o AI Studio já cria um projeto e uma chave. Se não criar, clique em **Create API key** e siga a janela.
4. Copie a chave. Chaves antigas começam com `AIza`; as novas começam com `AQ.`. As duas funcionam.

Trate a chave como uma senha: não mande por mensagem, não coloque no código e não suba para o GitHub. Se ela vazar, apague no AI Studio e crie outra.

### 1.1 Conferir se o projeto está no plano gratuito

No AI Studio, abra **Projects** (<https://ai.studio/projects>) e veja o plano do projeto da chave.

- **Free tier (gratuito):** pode seguir.
- **Prepay (pré-pago) com saldo zero:** as chamadas falham com o erro 402. O projeto não volta sozinho para o gratuito. Há dois caminhos:
  - **Continuar grátis:** desvincule o faturamento do projeto (Billing > remover a conta de faturamento) ou crie um projeto novo sem faturamento e gere a chave nele.
  - **Pagar:** compre crédito na página Billing do AI Studio (mínimo de US$ 5). Depois de existir saldo, créditos elegíveis do Google Cloud são usados primeiro.

## 2. Primeiro teste no terminal

**PowerShell** (no Windows):

```powershell
$env:GEMINI_API_KEY = "cole-sua-chave-aqui"
$body = '{"contents":[{"role":"user","parts":[{"text":"Responda em uma frase: qual a melhor hora para treinar?"}]}]}'
$r = Invoke-RestMethod -Method Post `
  -Uri "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent" `
  -Headers @{ "x-goog-api-key" = $env:GEMINI_API_KEY } `
  -ContentType "application/json" -Body $body
$r.candidates[0].content.parts[0].text
```

**Git Bash** (ou Mac/Linux):

```bash
export GEMINI_API_KEY="cole-sua-chave-aqui"
curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent" \
  -H "x-goog-api-key: $GEMINI_API_KEY" -H "Content-Type: application/json" \
  -d '{"contents":[{"role":"user","parts":[{"text":"Responda em uma frase: qual a melhor hora para treinar?"}]}]}'
```

Se aparecer uma frase em português, a chave funciona.

### Teste com resposta em JSON (é assim que o app conversa com o Gemini)

```powershell
$body = '{"contents":[{"role":"user","parts":[{"text":"Estime kcal e macros de 150 g de arroz e 120 g de frango grelhado. Formato: {\"kcal\":n,\"p\":n,\"c\":n,\"g\":n}"}]}],"generationConfig":{"responseMimeType":"application/json"}}'
$r = Invoke-RestMethod -Method Post `
  -Uri "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent" `
  -Headers @{ "x-goog-api-key" = $env:GEMINI_API_KEY } `
  -ContentType "application/json" -Body $body
$r.candidates[0].content.parts[0].text
```

A resposta deve ser só um objeto como `{"kcal":390,"p":40,"c":42,"g":5}`.

## 3. Abrir o app no computador

O app para uso fora do Claude fica em `app/index.html`, gerado a partir da `v6-mesa-e-barra.html`. Sempre que a v6 mudar, gere de novo:

```bash
node build-local.js
```

Abra o app por um servidor local, não com dois cliques no arquivo:

```bash
npx serve app
```

Abra o endereço que aparecer, normalmente <http://localhost:3000>. Se tiver Python, `python -m http.server 3000 --directory app` também serve.

**Para testar no celular:** com o celular no mesmo Wi-Fi, abra o endereço "Network" que o `npx serve` mostra (algo como `http://192.168.0.10:3000`).

Fora do claude.ai, os perfis ficam salvos só no navegador do aparelho.

## 4. Ligar o Gemini no app

1. Abra a aba **Assistente** e toque em **Configurações do assistente**. A mesma tela também abre pelo círculo do perfil, em "Configurações: assistente e recursos".
2. Em **Assistente**, deixe **Automático**. Fora do claude.ai ele usa o Gemini.
3. Em **Gemini**, escolha **Chave neste aparelho** e cole a chave.
4. Em **Modelo**, deixe **Gemini 3.5 Flash-Lite**. Para planos completos, o **3.8 Flash** é mais capaz. Escolha um 2.5 só se a sua conta for antiga.
5. Toque em **Salvar e testar conexão**. Se der certo, aparece "Funcionou com Gemini 3.5 Flash-Lite: …".

## 5. Roteiro de testes

Crie um perfil com dados fictícios. Em "Começar com", escolha **Plano montado pelo assistente** e espere o plano aparecer. Depois, mande estas mensagens, uma por vez:

| Mensagem | O que deve acontecer |
|---|---|
| Vou comer pizza no jantar hoje. Ajusta o resto do dia. | Aviso "Hoje está ajustado" na aba Hoje. A pizza entra no jantar e as refeições que faltam ficam menores. |
| Hoje não consigo ir à academia. Monta um treino em casa. | O treino de hoje vira um treino sem aparelhos. Os outros dias não mudam. |
| Coloque vídeos curtos mostrando a execução de cada exercício na aba de treinos. | O recurso "Vídeos de execução" liga. Cada exercício ganha o botão "▶ Ver vídeos de execução". |
| Adicione dicas de execução nos exercícios. | Cada exercício ganha "Dicas de execução", que abre ao tocar. |
| Quero lembretes no celular para beber água. | O assistente diz que isso ainda não existe e sugere algo parecido. O pedido aparece em Configurações, em "Pedidos que o app ainda não tem". |

Depois de cada mudança, teste o botão **Desfazer** na conversa. Em Configurações, a linha "Hoje neste aparelho" mostra quantos pedidos e tokens você já gastou no dia.

### Sobre os vídeos

O assistente não inventa links de vídeo, porque modelos de IA costumam criar endereços do YouTube que não existem. Ele preenche termos de busca, e o botão abre a busca no YouTube. Para fixar um vídeo específico, edite o exercício (Editar, depois Editar no exercício) e cole o link no campo "Vídeo". No app aberto fora do claude.ai, o vídeo passa a tocar dentro da ficha.

## 6. Sair do plano gratuito com os créditos do Google AI Pro

O Google AI Pro dá US$ 10 por mês em créditos do Google Cloud, que podem pagar a API do Gemini. Com o faturamento ativo, o Google não usa seus dados para melhorar os produtos dele.

1. Ative os benefícios no Google Developer Program: <https://developers.google.com/program>. É preciso entrar com a mesma conta do AI Pro.
2. Vincule os créditos a uma conta de faturamento do Google Cloud.
3. No AI Studio, abra o projeto da chave e ative o faturamento.
4. No Google Cloud Console, em Faturamento > Orçamentos e alertas, crie um alerta de US$ 5 para não ter surpresa.
5. Confira em Faturamento > Créditos se o crédito aparece aplicado à API do Gemini. Há relatos de quem não conseguiu usar o crédito na API.

Para referência, com duas pessoas usando todo dia: o 2.5 Flash ficaria em torno de US$ 1,50 por mês. O 3.8 Flash custa mais por token; confira o preço atual em <https://ai.google.dev/gemini-api/docs/pricing> antes de colocar crédito. O 3.5 Flash-Lite é a opção mais barata.

## 7. Próximo passo: servidor intermediário (antes de passar o app para outra pessoa)

No modo "chave neste aparelho", a chave fica no navegador e pode ser copiada por quem usa o aparelho. Para um app usado por outras pessoas, a chave deve ficar num servidor. O arquivo `gemini-proxy/worker.js` já está pronto para o Cloudflare Workers, que tem plano gratuito:

1. Crie uma conta em <https://dash.cloudflare.com> e abra **Workers & Pages**.
2. Crie um Worker (por exemplo, `mesa-e-barra-ia`), abra o editor, apague o código de exemplo, cole o conteúdo de `gemini-proxy/worker.js` e publique (**Deploy**).
3. Nas configurações do Worker, em variáveis e segredos, crie:
   - `GEMINI_API_KEY` (segredo): a sua chave;
   - `APP_TOKEN` (segredo): uma senha qualquer, que você vai digitar no app;
   - `ALLOWED_ORIGIN` (texto): `http://localhost:3000` por enquanto. Depois, troque pelo endereço onde o app estiver hospedado.
4. Publique de novo e copie o endereço do Worker (algo como `https://mesa-e-barra-ia.seu-nome.workers.dev`).
5. No app, em Configurações > Gemini, escolha **Servidor intermediário**, cole o endereço e a senha, e toque em **Salvar e testar conexão**.

A senha do app ainda fica no aparelho, então ela só afasta curiosos. Para um app público, o passo seguinte é login de verdade (por exemplo, Firebase Authentication), com o servidor conferindo quem está chamando.

## Problemas comuns

| O que aparece | Causa provável | O que fazer |
|---|---|---|
| "O Gemini recusou a chave" | Chave copiada errada ou apagada | Copie de novo no AI Studio, sem espaços |
| "Sua conta do Gemini não tem acesso a esse modelo" (erro 404) | Os modelos 2.5 não estão liberados para contas novas | Em Configurações, escolha Gemini 3.5 Flash-Lite ou 3.8 Flash |
| "O modelo do Gemini está sobrecarregado agora" (erro 503) | Alta demanda no Google, comum no 3.8 Flash | Tente de novo em minutos ou troque para o 3.5 Flash-Lite |
| "O projeto da sua chave está no modo pré-pago e o saldo acabou" (erro 402) | Faturamento pré-pago vinculado ao projeto, com saldo zero | Passo 1.1: desvincule o faturamento ou coloque crédito |
| "Muitas mensagens em pouco tempo…" (erro 429) | Limite do plano gratuito por minuto ou por dia | Espere alguns minutos. Os limites do seu projeto aparecem no AI Studio |
| "Não deu para conectar ao Gemini" | App aberto dentro do claude.ai, sem internet, ou aberto direto do arquivo | Use `npx serve app` e abra pelo `localhost` |
| "A resposta veio num formato que o app não entendeu" | A resposta foi cortada ou veio fora do JSON | Peça menos coisas por vez, ou use o 3.8 Flash para planos completos |
| O teste funciona, mas o app diz "Assistente desligado" | Opção "Sempre Claude" marcada fora do claude.ai | Em Configurações, escolha Automático ou Sempre Gemini |

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `v6-mesa-e-barra.html` | O app (é o mesmo publicado no Claude) |
| `build-local.js` | Gera `app/index.html` para abrir fora do Claude |
| `app/index.html` | O app para computador, celular ou hospedagem |
| `gemini-proxy/worker.js` | O servidor intermediário que guarda a chave |
