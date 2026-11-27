import type PessoaDTO from "../dto/PessoaDTO.js";
import { DatabaseModel } from "./DatabaseModel.js";

const database = new DatabaseModel().pool;

class Pessoa {
    private id: number = 0;

    constructor(
        private cpf: string,
        private nome: string,
        private sobrenome: string,
        private email: string,
        private cidade: string,
        private pais: string
    ) { }

    // ID (não está no construtor)
    getId(): number {
        return this.id;
    }
    setId(id: number): void {
        this.id = id;
    }

    // CPF
    getCpf(): string {
        return this.cpf;
    }
    setCpf(cpf: string): void {
        this.cpf = cpf;
    }

    // Nome
    getNome(): string {
        return this.nome;
    }
    setNome(nome: string): void {
        this.nome = nome;
    }

    // Sobrenome
    getSobrenome(): string {
        return this.sobrenome;
    }
    setSobrenome(sobrenome: string): void {
        this.sobrenome = sobrenome;
    }

    // Email
    getEmail(): string {
        return this.email;
    }
    setEmail(email: string): void {
        this.email = email;
    }

    // Cidade
    getCidade(): string {
        return this.cidade;
    }
    setCidade(cidade: string): void {
        this.cidade = cidade;
    }

    // País
    getPais(): string {
        return this.pais;
    }
    setPais(pais: string): void {
        this.pais = pais;
    }

    static async listarPessoas(): Promise<Array<PessoaDTO> | null> {
        try {
            const chave = process.env.CPF_ENCRYPTION_KEY;
            if (!chave) throw new Error('CPF_ENCRYPTION_KEY não configurada');

            // pgp_sym_decrypt devolve o CPF original apenas durante a consulta.
            // RIGHT(..., 2) mantém visíveis somente os 2 últimos caracteres.
            // Não retornar cpf_criptografado nem o CPF completo na API.
            const sql = `
            SELECT id_pessoa, nome, sobrenome, email, cidade, pais,
                   '***.***.***-' || RIGHT(pgp_sym_decrypt(cpf_criptografado, $1), 2) AS cpf
            FROM pessoa ORDER BY id_pessoa
        `;
            const respostaBD = await database.query<PessoaDTO>(sql, [chave]);
            return respostaBD.rows;
        } catch (erro) {
            console.error('Erro ao listar pessoas:', erro);
            return null;
        }
    }
}

export default Pessoa;