const axios = require('axios');

const CATEGORIAS = [
  'alimentação', 'transporte', 'moradia', 'saúde', 'educação',
  'lazer', 'roupas', 'tecnologia', 'salário', 'freelance',
  'investimento', 'presente', 'outros'
];

async function interpretarMensagem(mensagem) {
  const prompt = `Você é um assistente financeiro. Analise a mensagem abaixo e extraia informações financeiras.

Mensagem: "${mensagem}"

Responda SOMENTE com um JSON válido, sem explicações. Formato:
{
  "tipo": "gasto" | "receita" | "consulta" | "outro",
  "valor": número ou null,
  "descricao": "descrição curta do item" ou null,
  "categoria": uma das categorias abaixo ou null
}

Categorias disponíveis: ${CATEGORIAS.join(', ')}

Exemplos:
- "gastei 50 no uber" → {"tipo":"gasto","valor":50,"descricao":"Uber","categoria":"transporte"}
- "recebi 1500 de salário" → {"tipo":"receita","valor":1500,"descricao":"Salário","categoria":"salário"}
- "paguei 35 reais no mcdonalds" → {"tipo":"gasto","valor":35,"descricao":"McDonald's","categoria":"alimentação"}
- "quanto gastei esse mês?" → {"tipo":"consulta","valor":null,"descricao":null,"categoria":null}
- "oi tudo bem" → {"tipo":"outro","valor":null,"descricao":null,"categoria":null}

Responda SOMENTE com o JSON:`;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        max_tokens: 200,
        messages: [{ role: 'user', content: prompt }]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const texto = response.data.choices[0].message.content.trim();
    const clean = texto.replace(/```json|```/g, '').trim();
    const json = JSON.parse(clean);
    return json;
  } catch (err) {
    console.error('Erro ao interpretar mensagem:', err.message);
    return { tipo: 'outro', valor: null, descricao: null, categoria: null };
  }
}

module.exports = { interpretarMensagem };
