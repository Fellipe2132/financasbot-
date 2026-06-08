const axios = require('axios');

const BASE_URL = `https://api.z-api.io/instances/${process.env.ZAPI_INSTANCE_ID}/token/${process.env.ZAPI_TOKEN}`;

async function enviarMensagem(telefone, mensagem) {
  try {
    const response = await axios.post(
      `${BASE_URL}/send-text`,
      {
        phone: telefone,
        message: mensagem
      },
      {
        headers: {
          'Client-Token': process.env.ZAPI_CLIENT_TOKEN,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log(`✅ Mensagem enviada para ${telefone}`);
    return response.data;
  } catch (err) {
    console.error(`❌ Erro ao enviar mensagem para ${telefone}:`, err.response?.data || err.message);
    throw err;
  }
}

module.exports = { enviarMensagem };
