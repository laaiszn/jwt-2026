import { useEffect, useState } from 'react';
import Navegacao from '../../components/Navegacao/Navegacao';
import CardPessoa from '../../components/CardPessoa/CardPessoa';
import PessoaRequests from '../../fetch/PessoaRequests';
import type PessoaDTO from '../../dto/PessoaDTO';
import styles from './PPessoa.module.css';

function PPessoa() {
    // Guarda a lista completa e o texto digitado em estados separados.
    const [pessoas, setPessoas] = useState<PessoaDTO[]>([]);
    const [busca, setBusca] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        async function carregarPessoas() {
            try {
                const lista = await PessoaRequests.listarPessoas();

                // A requisição pode retornar null em caso de falha.
                if (Array.isArray(lista)) {
                    setPessoas(lista);
                } else {
                    setErro(true);
                }
            } catch {
                setErro(true);
            } finally {
                setCarregando(false);
            }
        }

        // Carrega os dados ao abrir a tela. A digitação usa essa lista em memória.
        void carregarPessoas();
    }, []);

    // Remove espaços das extremidades e compara os nomes em minúsculas.
    const texto = busca.trim().toLowerCase();

    // A cada renderização, calcula a lista visível a partir da lista completa.
    // startsWith('') é verdadeiro para qualquer nome.
    const pessoasFiltradas = pessoas.filter(pessoa =>
        pessoa.nome.toLowerCase().startsWith(texto)
    );

    return (
        <>
            <Navegacao />

            <main className="container mt-3">
                <label htmlFor="busca-pessoas" className="form-label">
                    Buscar pelo início do nome
                </label>

                <input
                    id="busca-pessoas"
                    type="search"
                    className="form-control"
                    value={busca}
                    onChange={evento => setBusca(evento.target.value)}
                />

                {carregando && <p role="status">Carregando pessoas...</p>}
                {erro && <p role="alert">Não foi possível carregar as pessoas.</p>}
                {!carregando && !erro && pessoasFiltradas.length === 0 && (
                    <p role="status">Nenhuma pessoa encontrada.</p>
                )}

                <div className={styles.cardsContainer}>
                    {pessoasFiltradas.map(pessoa => (
                        <CardPessoa key={pessoa.id} pessoa={pessoa} />
                    ))}
                </div>
            </main>
        </>
    );
}

export default PPessoa;