-- Executar no Query Tool já conectado ao banco aula-autenticacao.
-- Este roteiro pressupõe que o banco ainda está vazio.

BEGIN;

-- Habilita funções crypt/gen_salt e pgp_sym_encrypt/pgp_sym_decrypt.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabela de contas: NÃO existe coluna senha em texto puro.
CREATE TABLE usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    CONSTRAINT usuarios_role_check CHECK (role IN ('admin', 'user'))
);

-- CPF fica criptografado em BYTEA
CREATE TABLE pessoa (
    id_pessoa SERIAL PRIMARY KEY,
    cpf_criptografado BYTEA NOT NULL,
    nome VARCHAR(50) NOT NULL,
    sobrenome VARCHAR(50) NOT NULL,
    email VARCHAR(50),
    cidade VARCHAR(50),
    pais VARCHAR(50)
);

-- Usuários de teste: a função crypt cria o hash bcrypt.
-- gen_salt('bf', 12) gera salt aleatório e usa fator de custo 12.
-- Os valores abaixo são senhas apenas do ambiente didático.
INSERT INTO usuarios (nome, username, senha_hash, role) VALUES
('Administrador do Sistema', 'admin', crypt('Admin@123456', gen_salt('bf', 12)), 'admin'),
('Ana Silva', 'ana', crypt('Ana@12345678', gen_salt('bf', 12)), 'user'),
('Bruno Costa', 'bruno', crypt('Bruno@123456', gen_salt('bf', 12)), 'user'),
('Carla Souza', 'carla', crypt('Carla@123456', gen_salt('bf', 12)), 'user');

-- Cadastro inicial de dez pessoas fictícias.
-- pgp_sym_encrypt recebe o CPF original e a chave e devolve bytes
-- criptografados; a tabela NÃO armazena o CPF legível.
-- CHAVE_DIDATICA_CPF_TROCAR_ANTES_DA_AULA no mundo real colocar um valor aleatório e de grande quantidade de caracteres, 
--
INSERT INTO pessoa (cpf_criptografado, nome, sobrenome, email, cidade, pais)
SELECT
    pgp_sym_encrypt(d.cpf, 'StarWars'),
    d.nome, d.sobrenome, d.email, d.cidade, d.pais
FROM (VALUES
    ('10100000126', 'Lucas', 'Ferreira', 'lucas.exemplo@teste.invalid', 'Sertãozinho', 'Brasil'),
    ('10100000207', 'Mariana', 'Oliveira', 'mariana.exemplo@teste.invalid', 'Ribeirão Preto', 'Brasil'),
    ('10100000398', 'Pedro', 'Santos', 'pedro.exemplo@teste.invalid', 'Campinas', 'Brasil'),
    ('10100000479', 'Juliana', 'Almeida', 'juliana.exemplo@teste.invalid', 'Araraquara', 'Brasil'),
    ('10100000550', 'Rafael', 'Lima', 'rafael.exemplo@teste.invalid', 'São Carlos', 'Brasil'),
    ('10100000630', 'Beatriz', 'Rocha', 'beatriz.exemplo@teste.invalid', 'Franca', 'Brasil'),
    ('10100000711', 'Gabriel', 'Pereira', 'gabriel.exemplo@teste.invalid', 'Jaboticabal', 'Brasil'),
    ('10100000800', 'Camila', 'Martins', 'camila.exemplo@teste.invalid', 'Bauru', 'Brasil'),
    ('10100000983', 'Felipe', 'Ribeiro', 'felipe.exemplo@teste.invalid', 'Piracicaba', 'Brasil'),
    ('10100001017', 'Larissa', 'Gomes', 'larissa.exemplo@teste.invalid', 'São Paulo', 'Brasil')
) AS d(cpf, nome, sobrenome, email, cidade, pais);

COMMIT;
