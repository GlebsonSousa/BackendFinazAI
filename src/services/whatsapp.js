const axios = require("axios");

// Envia a resposta para o gateway do WhatsApp, que entrega a mensagem ao usuário
async function enviarRespostaMsgWhats(numero, mensagem) {
  if (!process.env.URL_WHATS_API) {
    console.warn("⚠️  URL_WHATS_API não definida: a resposta não foi enviada pelo WhatsApp.");
    return;
  }

  const url = `${process.env.URL_WHATS_API}/enviar`;
  console.log(`➡️  Enviando resposta para o Gateway: ${url}`);

  try {
    await axios.post(url, { numero, mensagem });
    console.log("✅ Resposta enviada com sucesso para o Gateway.");
  } catch (erro) {
    console.error("❌ Erro ao enviar mensagem para o Gateway:", erro.response ? erro.response.data : erro.message);
  }
}

module.exports = { enviarRespostaMsgWhats };
