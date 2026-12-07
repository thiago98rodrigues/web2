import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../database/postgres.js';
import { getJwtSecret } from '../utils/jwt.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
const SALT_ROUNDS = 10;

function normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

const AuthController = {
    async register(req, res) {
        try {
            const { name, email, password } = req.body ?? {};
            const trimmedName = typeof name === 'string' ? name.trim() : '';
            const normalizedEmail = normalizeEmail(email);

            if (!trimmedName || !normalizedEmail || typeof password !== 'string' || !password) {
                return res.status(400).json({
                    error: 'Nome, e-mail e senha são obrigatórios.',
                });
            }

            if (!EMAIL_REGEX.test(normalizedEmail)) {
                return res.status(400).json({
                    error: 'Formato de e-mail inválido.',
                });
            }

            if (password.length < MIN_PASSWORD_LENGTH) {
                return res.status(400).json({
                    error: `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
                });
            }

            const existingUser = await prisma.user.findUnique({
                where: { email: normalizedEmail },
                select: { id: true },
            });

            if (existingUser) {
                return res.status(409).json({
                    error: 'Já existe uma conta cadastrada com este e-mail.',
                });
            }

            const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

            const user = await prisma.user.create({
                data: {
                    name: trimmedName,
                    email: normalizedEmail,
                    password: passwordHash,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                },
            });

            return res.status(201).json({
                message: 'Usuário cadastrado com sucesso.',
                user,
            });
        } catch (error) {
            if (error?.code === 'P2002') {
                return res.status(409).json({
                    error: 'Já existe uma conta cadastrada com este e-mail.',
                });
            }

            console.error('Erro no cadastro de usuário:', error.message);
            return res.status(500).json({
                error: 'Erro interno ao cadastrar usuário.',
            });
        }
    },

    async login(req, res) {
        try {
            const { email, password } = req.body ?? {};
            const normalizedEmail = normalizeEmail(email);

            if (!normalizedEmail || typeof password !== 'string' || !password) {
                return res.status(400).json({
                    error: 'E-mail e senha são obrigatórios.',
                });
            }

            if (!EMAIL_REGEX.test(normalizedEmail)) {
                return res.status(401).json({
                    error: 'Credenciais inválidas.',
                });
            }

            let secret;
            try {
                secret = getJwtSecret();
            } catch (configError) {
                console.error(configError.message);
                return res.status(500).json({
                    error: 'Erro interno de configuração de autenticação.',
                });
            }

            const user = await prisma.user.findUnique({
                where: { email: normalizedEmail },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    password: true,
                },
            });

            if (!user) {
                return res.status(401).json({
                    error: 'Credenciais inválidas.',
                });
            }

            const passwordMatches = await bcrypt.compare(password, user.password);
            if (!passwordMatches) {
                return res.status(401).json({
                    error: 'Credenciais inválidas.',
                });
            }

            const token = jwt.sign(
                { sub: String(user.id) },
                secret,
                { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
            );

            return res.status(200).json({
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                },
            });
        } catch (error) {
            console.error('Erro no login:', error.message);
            return res.status(500).json({
                error: 'Erro interno ao autenticar usuário.',
            });
        }
    },

    async me(req, res) {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            });

            if (!user) {
                return res.status(401).json({
                    error: 'Usuário não autenticado.',
                });
            }

            return res.status(200).json({
                id: user.id,
                name: user.name,
                email: user.email,
            });
        } catch (error) {
            console.error('Erro ao buscar usuário autenticado:', error.message);
            return res.status(500).json({
                error: 'Erro interno ao consultar usuário autenticado.',
            });
        }
    },
};

export default AuthController;
