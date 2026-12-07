import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function connectPostgres() {
    if (!process.env.DATABASE_URL) {
        console.warn('DATABASE_URL não definida nas variáveis de ambiente. Conexão com PostgreSQL ignorada.');
        return;
    }

    try {
        await prisma.$connect();
        console.log('PostgreSQL conectado!');
    } catch (error) {
        console.error('Erro ao conectar no PostgreSQL:', error.message);
    }
}

export { prisma, connectPostgres };
