import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { type Request, type Response, type NextFunction } from 'express';
import Usuario from '../model/Usuario.js';

// Chave carregada do ambiente: nunca escrever a chave real no código.
function obterSegredo(): string {
    const segredo = process.env.JWT_SECRET;
    if (!segredo || segredo.length < 32) {
        throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres');
    }
    return segredo;
}

export class Auth {
    /** POST /api/login: verifica o hash, sem comparar senhas no SQL. */
    static async validacaoUsuario(req: Request, res: Response): Promise<void> {
        const { username, senha } = req.body ?? {};
        if (typeof username !== 'string' || typeof senha !== 'string') {
            res.status(400).json({ message: 'Informe usuário e senha' });
            return;
        }

        try {
            const encontrado = await Usuario.buscarPorUsername(username.trim());
            // Mesmo que não exista conta, não revelamos qual campo falhou.
            const senhaValida = encontrado
                ? await bcrypt.compare(senha, encontrado.senha_hash)
                : false;
            if (!encontrado || !senhaValida) {
                res.status(401).json({ auth: false, message: 'Credenciais inválidas' });
                return;
            }

            const usuario = {
                id_usuario: encontrado.id_usuario,
                nome: encontrado.nome,
                username: encontrado.username,
                role: encontrado.role
            };

            // A role é consultada novamente no banco em cada rota protegida.
            const duracao = process.env.JWT_EXPIRES_IN || '30m';
            // Define o tempo de validade do token.
            // Se JWT_EXPIRES_IN não estiver configurado,
            // será utilizado o tempo padrão de 1 hora.
            const tempoExpiracao: NonNullable<SignOptions['expiresIn']> =
                (process.env.JWT_EXPIRES_IN || '1h') as NonNullable<SignOptions['expiresIn']>;

            // Configura as opções de geração do JWT.
            const opcoes: SignOptions = {
                expiresIn: tempoExpiracao,
                algorithm: 'HS256'
            };
            const token = jwt.sign({ role: usuario.role }, obterSegredo(), {
                ...opcoes,
                subject: String(usuario.id_usuario)
            });
            res.status(200).json({ auth: true, token, usuario });
        } catch (erro) {
            console.error('Erro no login:', erro);
            res.status(500).json({ message: 'Erro interno do servidor' });
        }
    }

    /** Middleware: token ausente, adulterado ou expirado gera HTTP 401. */
    static async verifyToken(req: Request, res: Response, next: NextFunction): Promise<void> {
        // Mantém x-access-token para ser compatível com a aula original.
        const token = req.headers['x-access-token'];
        if (typeof token !== 'string' || !token) {
            res.status(401).json({ auth: false, message: 'Token não informado' });
            return;
        }
        try {
            const decoded = jwt.verify(token, obterSegredo(), {
                algorithms: ['HS256']
            }) as JwtPayload;
            const id = Number(decoded.sub);
            if (!Number.isSafeInteger(id) || id <= 0) {
                res.status(401).json({ message: 'Token inválido' });
                return;
            }
            // Permite revogar acesso quando a conta é excluída ou a role muda.
            const usuario = await Usuario.buscarPorId(id);
            if (!usuario) {
                res.status(401).json({ message: 'Usuário não encontrado' });
                return;
            }
            res.locals.usuario = usuario;
            next();
        } catch (erro) {
            if (erro instanceof jwt.TokenExpiredError) {
                res.status(401).json({ auth: false, message: 'Sessão expirada' });
                return;
            }
            if (erro instanceof jwt.JsonWebTokenError) {
                res.status(401).json({ auth: false, message: 'Token inválido' });
                return;
            }
            console.error('Falha na autenticação:', erro);
            res.status(500).json({ message: 'Erro interno do servidor' });
        }
    }

    /** Middleware de autorização: autenticado não significa autorizado. */
    static permitirRoles(...roles: Array<'admin' | 'user'>) {
        return (_req: Request, res: Response, next: NextFunction): void => {
            const usuario = res.locals.usuario as { role?: string } | undefined;
            if (!usuario || !roles.includes(usuario.role as 'admin' | 'user')) {
                res.status(403).json({ message: 'Acesso não permitido para seu perfil' });
                return;
            }
            next();
        };
    }
}