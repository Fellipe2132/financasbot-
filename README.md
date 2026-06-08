# 💸 FinançasBot — Bot financeiro para WhatsApp

Bot que registra gastos e receitas pelo WhatsApp, com dashboard de controle.

---

## 🚀 Como subir no Railway (passo a passo)

### 1. Criar conta no Railway
- Acesse **railway.app** e crie uma conta gratuita (pode entrar com GitHub)

### 2. Subir o código
- Crie uma conta no **github.com** se não tiver
- Crie um repositório novo chamado `financasbot`
- Suba todos esses arquivos para o repositório
- No Railway, clique em **New Project → Deploy from GitHub Repo**
- Selecione seu repositório

### 3. Configurar as variáveis de ambiente
No Railway, vá em **Variables** e adicione:

```
ANTHROPIC_API_KEY    = (sua chave em console.anthropic.com)
ZAPI_INSTANCE_ID     = (do painel da Z-API)
ZAPI_TOKEN           = (do painel da Z-API)
ZAPI_CLIENT_TOKEN    = (do painel da Z-API)
DASHBOARD_PASSWORD   = (senha que você quiser para o dashboard)
PORT                 = 3000
```

### 4. Pegar a URL do servidor
- Depois de subir, o Railway vai te dar uma URL tipo: `https://financasbot-production.up.railway.app`
- Guarde essa URL

### 5. Configurar o Webhook na Z-API
- No painel da Z-API, vá em **Webhooks**
- No campo de webhook de mensagens recebidas, coloque:
  ```
  https://SUA-URL.up.railway.app/webhook
  ```

### 6. Pronto! 🎉
Agora qualquer mensagem que chegar no seu número vai ser processada pelo bot.

---

## 📱 Como usar no WhatsApp

O cliente manda mensagem normalmente:

| Mensagem | O que faz |
|----------|-----------|
| `gastei 50 no uber` | Registra gasto de R$50 em transporte |
| `paguei 120 de luz` | Registra gasto de R$120 em moradia |
| `recebi 2000 de salário` | Registra receita de R$2000 |
| `ganhei 500 de freela` | Registra receita de R$500 |
| `resumo` | Mostra saldo e gastos do mês |
| `ajuda` | Mostra os comandos disponíveis |

---

## 📊 Dashboard

Acesse `https://SUA-URL.up.railway.app` no navegador, coloque a senha que você definiu e veja:
- Receitas, gastos e saldo do mês
- Gastos por categoria com gráfico
- Todas as transações de todos os usuários

---

## 🔑 Onde pegar as chaves

**Anthropic (Claude IA):**
1. Acesse console.anthropic.com
2. Crie uma conta
3. Vá em **API Keys** e crie uma chave

**Z-API:**
1. Acesse z-api.io e faça login
2. Crie uma instância
3. Escaneie o QR Code com seu WhatsApp
4. Instance ID e Token ficam na página da instância
5. Client Token fica em Configurações da conta

---

## ⚠️ Atenção

- Use um número de WhatsApp dedicado para o bot (não o seu pessoal)
- A Z-API tem plano gratuito de teste por 7 dias, depois é ~R$97/mês
- O Railway tem plano gratuito com $5 de crédito por mês (suficiente para começar)
