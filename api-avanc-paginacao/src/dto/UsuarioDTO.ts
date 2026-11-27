/** Dados recebidos para criar uma conta. Não existe campo role. */
export interface CadastroUsuarioDTO {
    nome: string;
    username: string;
    senha: string;
}

/** Informações públicas: nunca retornar senha_hash. */
export interface UsuarioDTO {
    id_usuario: number;
    nome: string;
    username: string;
    role: 'admin' | 'user';
}