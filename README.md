# Finanz AI — Back-end

Assistente financeiro no WhatsApp. O usuário manda mensagens do jeito que fala no dia a dia, e a IA entende e registra tudo:

> "gastei 20 no uber" · "recebi meu salário 2000" · "corrige o arroz de 10 para 12" · "relatório do mês"

Este repositório é a API que recebe a mensagem, conversa com a IA (OpenAI), executa os comandos no MongoDB e devolve a resposta para o gateway do WhatsApp.

## Como funciona

```
WhatsApp ──► Gateway ──► POST /recebe-mensagem
                               │
                               ▼
                    IA interpreta a mensagem
                    e devolve comandos em JSON
                               │
              ┌────────────────┴────────────────┐
              ▼                                 ▼
     precisa de dados?                  comandos finais
     consulta o banco e                 (adicionar, corrigir,
     volta para a IA                    remover, relatório)
                               │
                               ▼
                 resposta enviada ao gateway
```

- **Comandos:** adicionar gasto, adicionar receita, corrigir gasto, remover gasto e relatórios diário, semanal, mensal e anual.
- **Categorização automática:** Transporte, Moradia, Lazer, Alimentação etc.
- **Fluxo em etapas:** para corrigir ou remover, a IA primeiro busca os registros no banco, mostra ao usuário e só executa depois da confirmação.
- **Contexto:** as últimas 10 trocas de mensagem de cada usuário vão junto para a IA.

## Tecnologias

Node.js · Express · OpenAI API · MongoDB (Mongoose) · Axios

## Estrutura

```
src/
├── server.js              # valida o .env, conecta no banco e sobe o servidor
├── app.js                 # rotas do Express
├── config/database.js     # conexão com o MongoDB
├── models/Registro.js     # modelo de gasto/receita
├── ia/
│   ├── cliente.js         # chamada à OpenAI
│   └── prompt.txt         # instruções da IA
└── services/
    ├── conversa.js        # orquestra a conversa entre usuário, IA e banco
    ├── comandos.js        # executa os comandos devolvidos pela IA
    ├── registros.js       # operações no banco
    ├── historico.js       # histórico de conversa por usuário
    └── whatsapp.js        # envio da resposta ao gateway
```

## Como rodar

Requisitos: Node.js 18+ e um banco MongoDB (pode ser o gratuito do MongoDB Atlas).

```bash
npm install
cp .env.example .env   # preencha com os seus dados
npm run dev            # ou: npm start
```

Variáveis do `.env`:

| Variável | Descrição |
|---|---|
| `MONGODB_URI` | String de conexão do MongoDB (obrigatória) |
| `OPENAI_API_KEY` | Chave da API da OpenAI (obrigatória) |
| `MODEL` | Modelo usado (padrão: `gpt-4o-mini`) |
| `URL_WHATS_API` | URL do gateway que envia as mensagens no WhatsApp |
| `PORT` | Porta do servidor (padrão: 3000) |

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Verifica se a API está no ar |
| POST | `/recebe-mensagem` | Recebe `{ "usuarioId": "5511999999999", "mensagem": "gastei 20 no uber" }` |
| POST | `/testaBanco` | Executa comandos direto no banco (só fora de produção) |

Exemplo:

```bash
curl -X POST http://localhost:3000/recebe-mensagem \
  -H "Content-Type: application/json" \
  -d '{"usuarioId": "5511999999999", "mensagem": "gastei 20 no uber"}'
```

## Autor

Glebson Sousa — [GitHub](https://github.com/GlebsonSousa) · [LinkedIn](https://www.linkedin.com/in/glebsonsousa)
