require("dotenv").config({ quiet: true });
const app = require("./app");
const { conectarDB } = require("./config/database");

const PORT = process.env.PORT || 3000;

// Variáveis sem as quais o servidor não funciona
const VARIAVEIS_OBRIGATORIAS = ["MONGODB_URI", "OPENAI_API_KEY"];

// Conecta no banco e só depois inicia o servidor
async function startServer() {
  try {
    const faltando = VARIAVEIS_OBRIGATORIAS.filter((nome) => !process.env[nome]);
    if (faltando.length > 0) {
      throw new Error(`Variáveis não definidas: ${faltando.join(", ")}. Copie o .env.example para .env e preencha.`);
    }

    await conectarDB();
    app.listen(PORT, () => {
      console.log(`🚀 API Backend rodando em http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Erro ao iniciar o servidor:", err.message);
    process.exit(1);
  }
}

startServer();
