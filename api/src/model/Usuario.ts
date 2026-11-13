import bcrypt from 'bcryptjs';
import { DatabaseModel } from './DatabaseModel.js';
import type { CadastroUsuarioDTO, UsuarioDTO } from '../dto/UsuarioDTO.js';

const database = new DatabaseModel().pool;

class Usuario {
    /** Procura um usuário pelo login; o hash é usado apenas no servidor. */
    static async buscarPorUsername(username: string) {
        const sql = `SELECT id_usuario, nome, username, senha_hash, role
                     FROM usuarios WHERE username = $1`;
        const resultado = await database.query(sql, [username]);
        return resultado.rows[0] ?? null;
    }

    /** Consulta a role atual, para não confiar apenas na role do token. */
    static async buscarPorId(id: number): Promise<UsuarioDTO | null> {
        const sql = `SELECT id_usuario, nome, username, role
                     FROM usuarios WHERE id_usuario = $1`;
        const resultado = await database.query<UsuarioDTO>(sql, [id]);
        return resultado.rows[0] ?? null;
    }

    /** Cria conta com permissão fixa user, independentemente do cliente. */
    static async cadastrar(dados: CadastroUsuarioDTO): Promise<UsuarioDTO> {
        // A senha nunca deve ser inserida diretamente no banco.
        const senhaHash = await bcrypt.hash(dados.senha, 12);
        const sql = `INSERT INTO usuarios (nome, username, senha_hash, role)
                     VALUES ($1, $2, $3, 'user')
                     RETURNING id_usuario, nome, username, role`;
        const resultado = await database.query<UsuarioDTO>(sql, [
            dados.nome.trim(), dados.username.trim(), senhaHash
        ]);
        return resultado.rows[0]!;
    }

    /** Consulta administrativa: exclui o hash da senha. */
    static async listar(): Promise<UsuarioDTO[]> {
        const sql = `SELECT id_usuario, nome, username, role
                     FROM usuarios ORDER BY id_usuario`;
        const resultado = await database.query<UsuarioDTO>(sql);
        return resultado.rows;
    }
}

export default Usuario;