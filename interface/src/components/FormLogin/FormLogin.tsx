import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthRequests from '../../fetch/AuthRequests';

function FormLogin() {
    const [username, setUsername] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (evento: FormEvent<HTMLFormElement>) => {
        evento.preventDefault(); // Evita recarregar a página.
        setErro('');
        try {
            const sucesso = await AuthRequests.login({ username, senha });
            if (sucesso) navigate('/pessoas');
            else setErro('Usuário ou senha incorretos');
        } catch {
            setErro('Não foi possível conectar ao servidor');
        }
    };

    return (
        <main className="container mt-4" style={{ maxWidth: 440 }}>
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <label className="form-label">Usuário</label>
                <input className="form-control mb-3" value={username}
                    onChange={e => setUsername(e.target.value)} required />
                <label className="form-label">Senha</label>
                <input className="form-control mb-3" type="password" value={senha}
                    onChange={e => setSenha(e.target.value)} required />
                {erro && <p role="alert" className="text-danger">{erro}</p>}
                <button className="btn btn-primary" type="submit">Entrar</button>
            </form>
            <p className="mt-3">Não possui conta? <Link to="/cadastro">Cadastre-se</Link></p>
        </main>
    );
}

export default FormLogin;