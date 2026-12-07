import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwt.js';

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
    }

    let secret;
    try {
        secret = getJwtSecret();
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ error: 'Erro interno de configuração de autenticação.' });
    }

    try {
        const decoded = jwt.verify(token, secret);
        const userId = Number(decoded.sub);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({ error: 'Token inválido ou expirado.' });
        }

        req.userId = userId;
        return next();
    } catch {
        return res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
}

export default authMiddleware;
