const express = require("express");
const cors = require("cors");
const { processarComandos } = require("./services/comandos");
const { processaMensagemRecebida } = require("./services/conversa");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json("API Backend rodando!");
});

app.post("/recebe-mensagem", async (req, res) => {
  const usuarioId = req.body.usuarioId;
  const mensagem = req.body.mensagem;

  console.log("-------------------------------------------------------------------");
  console.log("USUARIO ID", usuarioId);
  console.log("MENSAGEM", mensagem);
  console.log("-------------------------------------------------------------------");
  if (!usuarioId) {
    return res.status(400).json({ sucesso: false, erro: "usuarioId não pode ser vazio" });
  }
  if (!mensagem) {
    return res.status(400).json({ sucesso: false, erro: "mensagem não pode ser vazia" });
  }

  try {
    const respostaIa = await processaMensagemRecebida(usuarioId, mensagem);
    res.json({ sucesso: true, resposta: respostaIa });
  } catch (error) {
    console.error("❌ Erro ao receber mensagem:", error.message);
    res.status(500).json({ sucesso: false, erro: "Erro ao processar mensagem." });
  }
});

// Rota de teste do banco: só fica disponível fora de produção
if (process.env.NODE_ENV !== "production") {
  app.post("/testaBanco", async (req, res) => {
    try {
      const { usuarioId, ia: jsonIa } = req.body;
      if (!usuarioId || !jsonIa) {
        return res.status(400).json({ sucesso: false, erro: "Informe usuarioId e ia" });
      }
      const resultado = await processarComandos(usuarioId, jsonIa);
      res.json({ sucesso: true, resultado });
    } catch (err) {
      console.error(err);
      res.status(500).json({ sucesso: false, erro: err.message });
    }
  });
}

module.exports = app;
