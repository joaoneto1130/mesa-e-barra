# Mesa e Barra

App de dieta e treino com um assistente de IA que monta e ajusta o plano. Roda no claude.ai, no navegador e como app Android.

## Onde fica cada coisa

| Pasta ou arquivo | O que é |
|---|---|
| `src/js/` | O código, em módulos numerados. A ordem dos números é a ordem de carregamento, e todos compartilham o mesmo escopo |
| `src/css/` | Os estilos, também em ordem |
| `src/cabecalho.html`, `src/corpo.html`, `src/final.html` | O HTML ao redor do código |
| `build.js` | Junta tudo em `dist/mesa-e-barra.html`, o arquivo único publicado no Claude e embalado no APK |
| `tests/` | Testes automáticos dos cálculos |
| `mobile/` | Configuração do app Android (Capacitor). A pasta `android/` é gerada com `npx cap add android` |
| `gemini-proxy/worker.js` | Servidor intermediário para a chave do Gemini (ainda não está em uso) |
| `v1` a `v6-mesa-e-barra.html` | Versões antigas, guardadas para comparação. Não edite: o código atual está em `src/` |

### Módulos principais

| Módulo | Responsável por |
|---|---|
| `02-utilidades.js` | Formatação, datas, leitura do tempo de descanso |
| `04-normalizacao.js` | Limpeza dos dados vindos do assistente e dos formulários; cálculo das metas |
| `04a-progressao.js` | Histórico de cargas e sugestão da próxima carga |
| `10-treino.js` | Ficha de treino, cronômetro de descanso e alarme |
| `10b-modo-treino.js` | Modo treino em tela cheia |
| `15-boas-vindas-e-cadastro-em-etapas.js` | Primeira abertura e cadastro |
| `16-montagem-do-plano-inicial-pelo-assistente.js` | Montagem do plano em três partes, com conferência |
| `17-assistente.js` | Conversa com o assistente e as regras que ele segue |
| `18-fonte-da-ia.js` | Chamada ao Claude (dentro do claude.ai) ou ao Gemini (fora) |
| `20-lembretes-do-sistema.js` | Notificações de água, refeições e treino |

## Comandos

```bash
npm test                # testes dos cálculos
node build.js           # monta dist/mesa-e-barra.html
node build-local.js     # monta app/index.html, para abrir no navegador
node build-mobile.js    # monta mobile/www/index.html, com a chave de mobile/chave-gemini.txt
```

Para gerar o APK, no PowerShell, dentro de `mobile`:

```powershell
.\gerar-apk.ps1
```

O APK sai em `MesaEBarra.apk`. Antes de cada versão nova, aumente `versionCode` e `versionName` em `mobile/android/app/build.gradle` e `APP_VERSION` em `src/js/21-configuracoes.js`.

## Cuidados

- `mobile/chave-gemini.txt` e o APK contêm a chave do Gemini. Não publique nem compartilhe.
- O APK é assinado com `C:\Users\jn115\.android\debug.keystore`. Sem esse arquivo, as atualizações não instalam por cima.
