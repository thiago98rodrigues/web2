import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectPostgres } from './database/postgres.js';
import connectMongoDB from './database/mongodb.js';
import routes from './routes/routes.js';

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());

connectPostgres();
connectMongoDB();

if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    console.warn('JWT_SECRET não definida nas variáveis de ambiente. Rotas autenticadas retornarão erro até a configuração.');
}

app.use('/api', routes);

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'JSON inválido no corpo da requisição.' });
    }
    return next(err);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Servidor ativo na porta ${port}`);
});
