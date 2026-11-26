const OpenAI = require("openai");
const fs = require("fs");
const path = require("path");

// Prompt principal da IA (o {{dataAtual}} é preenchido a cada mensagem)
const promptPrincipal = fs.readFileSync(path.join(__dirname, "prompt.txt"), "utf-8");

// O cliente só é criado no primeiro uso, depois que o .env já foi carregado
let openai = null;
function clienteOpenAI() {
  if (!openai) openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openai;
}

function montarPrompt() {
  const dataAtual = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  return promptPrincipal.replaceAll("{{dataAtual}}", dataAtual);
}

// Às vezes o modelo devolve o JSON dentro de ```json ... ```; isso remove a cerca
function extrairJson(texto) {
  return texto.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
}

async function processarMensagemIA(mensagem) {
  if (!mensagem) {
    throw new Error("Mensagem é obrigatória.");
  }

  if (typeof mensagem !== "string") {
    mensagem = JSON.stringify(mensagem);
  }

  const response = await clienteOpenAI().chat.completions.create({
    model: process.env.MODEL || "gpt-4o-mini",
    temperature: 0.6,
    messages: [
      { role: "system", content: montarPrompt() },
      { role: "user", content: mensagem },
    ],
  });

  const output = response.choices[0].message.content;

  let json;
  try {
    json = JSON.parse(extrairJson(output));
  } catch (parseError) {
    console.error("Erro ao parsear JSON da IA:", parseError.message);
    throw new Error("Resposta da IA não está em formato JSON válido.");
  }

  if (typeof json.mensagem === "string") {
    json.mensagem = json.mensagem.trim();
  }

  return json;
}

module.exports = {
  processarMensagemIA,
};
