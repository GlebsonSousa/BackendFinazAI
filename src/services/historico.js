const fs = require('fs').promises
const path = require('path')

// Quantidade máxima de pares (mensagem do usuário + resposta da IA) guardados por usuário
const MAX_PARES = 10

// O histórico fica em data/historico.json, fora do controle de versão
const filePath = path.join(__dirname, '..', '..', 'data', 'historico.json')

// Lê o arquivo inteiro; se ainda não existir, começa vazio
async function lerHistorico() {
  try {
    const data = await fs.readFile(filePath, 'utf-8')
    return data ? JSON.parse(data) : {}
  } catch (err) {
    if (err.code === 'ENOENT') return {}
    throw err
  }
}

async function salvarHistorico(historico) {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, JSON.stringify(historico, null, 2), 'utf-8')
}

function garantirUsuario(historico, usuarioId) {
  if (!historico[usuarioId]) {
    historico[usuarioId] = { id: usuarioId, conversas: [] }
  }
  return historico[usuarioId]
}

async function guarda_dados(usuarioId, mensagemUsuario, RespostaIA) {
  try {
    const historico = await lerHistorico()
    const usuario = garantirUsuario(historico, usuarioId)

    usuario.conversas.push({ usuario: mensagemUsuario, ia: RespostaIA })

    if (usuario.conversas.length > MAX_PARES) {
      usuario.conversas = usuario.conversas.slice(-MAX_PARES)
    }

    await salvarHistorico(historico)
    return usuario.conversas
  } catch (error) {
    console.log('Erro ao salvar o histórico: ', error)
    return []
  }
}

// Devolve o histórico do usuário em texto simples, pronto para ir no prompt da IA
async function ler_cache(usuarioId) {
  try {
    const historico = await lerHistorico()

    if (!historico[usuarioId]) {
      console.log(`Nenhum histórico encontrado para usuario ${usuarioId}`)
      return ''
    }

    return historico[usuarioId].conversas
      .map(item => `Usuário: ${item.usuario || ''}\nIA: ${item.ia || ''}`)
      .join('\n\n')
  } catch (err) {
    console.error('Erro ao buscar histórico:', err)
    return ''
  }
}

// Guarda os dados de uma ação em andamento (ex.: itens encontrados antes de remover)
async function salvar_contexto_temporario(usuarioId, contexto) {
  try {
    const historico = await lerHistorico()
    garantirUsuario(historico, usuarioId).contextoAcao = contexto
    await salvarHistorico(historico)
  } catch (error) {
    console.log('Erro ao salvar contexto temporário:', error)
  }
}

async function ler_e_limpar_contexto_temporario(usuarioId) {
  try {
    const historico = await lerHistorico()

    if (historico[usuarioId] && historico[usuarioId].contextoAcao) {
      const contexto = historico[usuarioId].contextoAcao
      delete historico[usuarioId].contextoAcao // Limpa o contexto após o uso
      await salvarHistorico(historico)
      return contexto
    }
    return null
  } catch (error) {
    console.log('Erro ao ler contexto temporário:', error)
    return null
  }
}

module.exports = {
  guarda_dados,
  ler_cache,
  salvar_contexto_temporario,
  ler_e_limpar_contexto_temporario
}
