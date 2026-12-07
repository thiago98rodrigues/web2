import mongoose from 'mongoose';

async function connectMongoDB() {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        console.warn('MONGODB_URI não definida nas variáveis de ambiente. Conexão com MongoDB ignorada.');
        return;
    }

    try {
        mongoose.set('strictQuery', true);
        await mongoose.connect(mongoUri);
        console.log('MongoDB conectado!');
    } catch (error) {
        console.error('Erro ao conectar no MongoDB:', error.message);
    }
}

export default connectMongoDB;
