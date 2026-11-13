import AuthRequests from './AuthRequests';

class PessoaRequests {
    private serverUrl = 'http://localhost:3333';
    private endpointListarPessoas = '/api/pessoas';

    async listarPessoas() {
        const token = AuthRequests.getToken();
        if (!token || !AuthRequests.checkTokenExpiry()) {
            AuthRequests.removeToken();
            return null;
        }
        try {
            const response = await fetch(
                `${this.serverUrl}${this.endpointListarPessoas}`,
                { headers: { 'x-access-token': token } }
            );
            if (response.status === 401) {
                AuthRequests.removeToken();
                window.location.href = '/login';
                return null;
            }
            if (!response.ok) throw new Error('Não foi possível listar pessoas');
            return response.json();
        } catch (erro) {
            console.error('Erro na consulta:', erro);
            return null;
        }
    }
}

export default new PessoaRequests();