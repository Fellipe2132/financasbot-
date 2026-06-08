require('dotenv').config();
const express = require('express');
const path = require('path');
const { processarMensagem } = require('./handler');
const { queries } = require('./database');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ─────────────────────────────────────────
// WEBHOOK — Z-API manda as mensagens aqui
// ─────────────────────────────────────────
app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;

    // Ignora mensagens enviadas pelo próprio bot
    if (body.fromMe) return res.sendStatus(200);

    // Ignora mensagens de grupos
    if (body.isGroup) return res.sendStatus(200);

    const telefone = body.phone;
    const nome = body.senderName || body.pushName || telefone;
    const texto = body.text?.message || body.text || '';

    if (!telefone || !texto) return res.sendStatus(200);

    // Processa em background pra não travar o webhook
    processarMensagem(telefone, nome, texto).catch(err => {
      console.error('Erro no processamento:', err);
    });

    res.sendStatus(200);
  } catch (err) {
    console.error('Erro no webhook:', err);
    res.sendStatus(500);
  }
});

// ─────────────────────────────────────────
// API DO DASHBOARD
// ─────────────────────────────────────────
function autenticar(req, res, next) {
  const senha = req.headers['x-dashboard-password'] || req.query.senha;
  if (senha !== process.env.DASHBOARD_PASSWORD) {
    return res.status(401).json({ erro: 'Senha incorreta' });
  }
  next();
}

app.get('/api/resumo', autenticar, (req, res) => {
  const resumo = queries.getResumoGeral.get();
  res.json(resumo);
});

app.get('/api/transacoes', autenticar, (req, res) => {
  const transacoes = queries.getAllTransacoes.all();
  res.json(transacoes);
});

app.get('/api/usuarios', autenticar, (req, res) => {
  const usuarios = queries.getAllUsuarios.all();
  res.json(usuarios);
});

app.get('/api/usuario/:telefone', autenticar, (req, res) => {
  const telefone = req.params.telefone;
  const resumo = queries.getResumoMes.get(telefone);
  const categorias = queries.getGastosPorCategoria.all(telefone);
  const transacoes = queries.getTransacoes.all(telefone);
  res.json({ resumo, categorias, transacoes });
});

// ─────────────────────────────────────────
// INICIA O SERVIDOR
// ─────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 FinançasBot rodando na porta ${PORT}`);
  console.log(`📡 Webhook: http://localhost:${PORT}/webhook`);
  console.log(`📊 Dashboard: http://localhost:${PORT}\n`);
});
