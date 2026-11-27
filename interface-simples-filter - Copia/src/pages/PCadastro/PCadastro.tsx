import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Navegacao from '../../components/Navegacao/Navegacao';
import AuthRequests from '../../fetch/AuthRequests';

export default function PCadastro() {
    const [nome, setNome] = useState('');
    const [username, setUsername] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const navigate = useNavigate();

    const cadastrar = async (evento: FormEvent<HTMLFormElement>) => {
        evento.preventDefault();
        setErro('');
        try {
            // Não enviamos role: a API atribui 'user' obrigatoriamente.
            await AuthRequests.cadastrar({ nome, username, senha });
            alert('Cadastro realizado. Faça login para continuar.');
            navigate('/login');
        } catch (falha) {
            setErro(falha instanceof Error ? falha.message : 'Falha no cadastro');
        }
    };

    return <>
        <Navegacao />
        <main className="container mt-4" style={{ maxWidth: 440 }}>
            <h2>Cadastrar usuário</h2>
            <form onSubmit={cadastrar}>
                <label className="form-label">Nome</label>
                <input className="form-control mb-3" value={nome}
                    onChange={e => setNome(e.target.value)} maxLength={100} required />
                <label className="form-label">Usuário</label>
                <input className="form-control mb-3" value={username}
                    onChange={e => setUsername(e.target.value)} minLength={3} required />
                <label className="form-label">Senha (mínimo 12 caracteres)</label>
                <input className="form-control mb-3" type="password" value={senha}
                    onChange={e => setSenha(e.target.value)} minLength={12} required />
                {erro && <p role="alert" className="text-danger">{erro}</p>}
                <button type="submit" className="btn btn-primary">Cadastrar</button>
            </form>
        </main>
    </>;
}