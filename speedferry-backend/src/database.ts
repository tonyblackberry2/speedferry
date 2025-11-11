// Carrega variáveis de ambiente do arquivo .env
import * as dotenv from 'dotenv';
dotenv.config();

import { MongoClient, ServerApiVersion } from 'mongodb';
const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!uri) {
  throw new Error('MONGO_URI ou MONGODB_URI não está definido nas variáveis de ambiente');
}

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function connectDB() {
  try {
    // Connect the client to the server (optional starting in v4.7)
    await client.connect();
    
    // Send a ping to confirm a successful connection
    await client.db('admin').command({ ping: 1 });
    
    console.log('✅ Conexão bem-sucedida ao MongoDB Atlas!');
    
    // Retorna a instância do cliente para que a aplicação possa acessá-la
    return client;
  } catch (error) {
    console.error('❌ Falha ao conectar ao MongoDB:', error);
    // Opcional: throw error; ou process.exit(1);
    throw error;
  }
}

// Exporta a função e o cliente para uso em outros módulos
export { connectDB, client };

