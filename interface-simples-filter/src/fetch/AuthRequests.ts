interface UsuarioLogado {
    id_usuario: number;
    nome: string;
    username: string;
    role: 'admin' | 'user';
}

class AuthRequests {
    private serverUrl = 'http://localhost:3333';

    async login(login: { username: string; senha: string }): Promise<boolean> {
        const resposta = await fetch(`${this.serverUrl}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(login)
        });
        if (!resposta.ok) return false;
        const dados = await resposta.json();
        // Armazena apenas informações necessárias à interface.
        sessionStorage.setItem('token', dados.token);
        sessionStorage.setItem('usuario', JSON.stringify(dados.usuario));
        return true;
    }

    async cadastrar(dados: { nome: string; username: string; senha: string }) {
        const resposta = await fetch(`${this.serverUrl}/api/usuarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });
        const corpo = await resposta.json();
        if (!resposta.ok) throw new Error(corpo.message ?? 'Erro no cadastro');
        return corpo;
    }

    getToken(): string | null {
        return sessionStorage.getItem('token');
    }

    /** Decodificação local para interface, NÃO substitui verificação no servidor. */
    checkTokenExpiry(): boolean {
        const token = this.getToken();
        if (!token) return false;
        try {
            const parte = token.split('.')[1];
            if (!parte) return false;
            const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(atob(base64));
            return typeof payload.exp === 'number' &&
                payload.exp > Math.floor(Date.now() / 1000);
        } catch {
            return false;
        }
    }

    getUsuario(): UsuarioLogado | null {
        if (!this.checkTokenExpiry()) return null;
        try {
            const texto = sessionStorage.getItem('usuario');
            return texto ? JSON.parse(texto) as UsuarioLogado : null;
        } catch {
            return null;
        }
    }

    /** Ao sair, remove credenciais da aba atual. */
    removeToken(): void {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
    }
}

export default new AuthRequests();