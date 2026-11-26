const mongoose = require('mongoose');

// Conexão com o MongoDB (a string de conexão vem do .env, nunca do código)
async function conectarDB() {
  if (mongoose.connection.readyState === 1) return; // já conectado

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Variável MONGODB_URI não definida. Copie o .env.example para .env e preencha.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log('✅ Conectado ao DB!');
}

module.exports = { conectarDB };
