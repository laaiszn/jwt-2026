import { type Request, type Response } from 'express';
import Usuario from '../model/Usuario.js';

class UsuarioController {
    /** Cadastro público. A API ignora qualquer role enviada pelo cliente. */
    static async cadastrar(req: Request, res: Response): Promise<Response> {
        const { nome, username, senha } = req.body ?? {};
        if (typeof nome !== 'string' || !nome.trim() || nome.length > 100 ||
            typeof username !== 'string' || !/^[a-zA-Z0-9_.-]{3,100}$/.test(username) ||
            typeof senha !== 'string' || senha.length < 12 || senha.length > 72) {
            return res.status(400).json({
                message: 'Informe nome, username (mínimo 3 caracteres) e senha de 12 a 72 caracteres'
            });
        }
        try {
            const novoUsuario = await Usuario.cadastrar({ nome, username, senha });
            return res.status(201).json(novoUsuario);
        } catch (erro: unknown) {
            // PostgreSQL: 23505 = violação de chave única.
            if ((erro as { code?: string }).code === '23505') {
                return res.status(409).json({ message: 'Username já cadastrado' });
            }
            console.error('Erro ao cadastrar usuário:', erro);
            return res.status(500).json({ message: 'Erro interno do servidor' });
        }
    }

    /** Somente administradores conseguem acessar esta ação. */
    static async todos(_req: Request, res: Response): Promise<Response> {
        try {
            return res.status(200).json(await Usuario.listar());
        } catch (erro) {
            console.error('Erro ao listar usuários:', erro);
            return res.status(500).json({ message: 'Erro interno do servidor' });
        }
    }
}

export default UsuarioController;