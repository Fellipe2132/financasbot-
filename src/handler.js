const { interpretarMensagem } = require('./ia');
const { enviarMensagem } = require('./zapi');
const { queries } = require('./database');

function formatarValor(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(dataStr) {
  const d = new Date(dataStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const EMOJIS_CATEGORIA = {
  alimentação: '🍔', transporte: '🚗', moradia: '🏠', saúde: '💊',
  educação: '📚', lazer: '🎉', roupas: '👕', tecnologia: '💻',
  salário: '💰', freelance: '💼', investimento: '📈', presente: '🎁', outros: '📌'
};

async function processarMensagem(telefone, nome, textoBruto) {
  console.log(`📩 [${telefone}] ${textoBruto}`);

  // Garante que o usuário existe no banco
  queries.upsertUsuario.run(telefone, nome || telefone);

  const interpretacao = await interpretarMensagem(textoBruto);
  console.log(`🤖 Interpretação:`, interpretacao);

  let resposta = '';

  if (interpretacao.tipo === 'gasto' && interpretacao.valor) {
    queries.inserirTransacao.run(
      telefone,
      'gasto',
      interpretacao.valor,
      interpretacao.descricao,
      interpretacao.categoria || 'outros',
      textoBruto
    );

    const emoji = EMOJIS_CATEGORIA[interpretacao.categoria] || '📌';
    resposta = `✅ *Gasto anotado!*\n\n` +
      `${emoji} *${interpretacao.descricao || 'Gasto'}*\n` +
      `💸 Valor: *${formatarValor(interpretacao.valor)}*\n` +
      `📂 Categoria: ${interpretacao.categoria || 'outros'}\n\n` +
      `_Digite "resumo" para ver seu saldo do mês._`;

  } else if (interpretacao.tipo === 'receita' && interpretacao.valor) {
    queries.inserirTransacao.run(
      telefone,
      'receita',
      interpretacao.valor,
      interpretacao.descricao,
      interpretacao.categoria || 'outros',
      textoBruto
    );

    resposta = `✅ *Receita anotada!*\n\n` +
      `💰 *${interpretacao.descricao || 'Receita'}*\n` +
      `💵 Valor: *${formatarValor(interpretacao.valor)}*\n` +
      `📂 Categoria: ${interpretacao.categoria || 'outros'}\n\n` +
      `_Digite "resumo" para ver seu saldo do mês._`;

  } else if (interpretacao.tipo === 'consulta' || /resumo|saldo|extrato|quanto/i.test(textoBruto)) {
    const resumo = queries.getResumoMes.get(telefone);
    const categorias = queries.getGastosPorCategoria.all(telefone);
    const ultimas = queries.getTransacoesPeriodo.all(telefone).slice(0, 5);

    const receitas = resumo?.total_receitas || 0;
    const gastos = resumo?.total_gastos || 0;
    const saldo = receitas - gastos;

    let linhasCategorias = categorias.map(c => {
      const emoji = EMOJIS_CATEGORIA[c.categoria] || '📌';
      return `  ${emoji} ${c.categoria}: *${formatarValor(c.total)}*`;
    }).join('\n');

    let ultimasLinhas = ultimas.map(t => {
      const sinal = t.tipo === 'gasto' ? '➖' : '➕';
      return `  ${sinal} ${t.descricao || t.tipo} — *${formatarValor(t.valor)}*`;
    }).join('\n');

    const mes = new Date().toLocaleString('pt-BR', { month: 'long' });

    resposta = `📊 *Resumo de ${mes}*\n\n` +
      `💚 Receitas: *${formatarValor(receitas)}*\n` +
      `🔴 Gastos: *${formatarValor(gastos)}*\n` +
      `${saldo >= 0 ? '🟢' : '🔴'} Saldo: *${formatarValor(saldo)}*\n`;

    if (linhasCategorias) {
      resposta += `\n📂 *Gastos por categoria:*\n${linhasCategorias}\n`;
    }

    if (ultimasLinhas) {
      resposta += `\n🕐 *Últimas transações:*\n${ultimasLinhas}\n`;
    }

  } else if (/ajuda|help|oi|olá|ola|menu/i.test(textoBruto)) {
    resposta = `👋 Olá! Sou seu assistente financeiro.\n\n` +
      `📝 *Como usar:*\n` +
      `• _"gastei 50 no mercado"_\n` +
      `• _"paguei 120 de conta de luz"_\n` +
      `• _"recebi 2000 de salário"_\n` +
      `• _"ganhei 500 de freela"_\n\n` +
      `📊 *Comandos:*\n` +
      `• _"resumo"_ — ver saldo do mês\n` +
      `• _"extrato"_ — últimas transações\n\n` +
      `Pode escrever naturalmente, eu entendo! 😊`;

  } else {
    resposta = `Não entendi muito bem 😅\n\n` +
      `Tente assim:\n` +
      `• _"gastei 80 no uber"_\n` +
      `• _"recebi 1500 de salário"_\n` +
      `• _"resumo"_ para ver seu saldo\n\n` +
      `Digite *ajuda* para ver todos os comandos.`;
  }

  await enviarMensagem(telefone, resposta);
}

module.exports = { processarMensagem };
