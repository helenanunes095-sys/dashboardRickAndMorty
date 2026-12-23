import { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [tela, setTela] = useState('personagens');
  const [itens, setItens] = useState([]);
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    async function buscarDados() {
      setCarregando(true);
      setErro('');

      const tipo = tela === 'personagens' ? 'character' : 'episode';

      try {
        const resposta = await fetch(
          `https://rickandmortyapi.com/api/${tipo}?page=${pagina}&name=${encodeURIComponent(busca)}`
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
          if (resposta.status === 404) {
            if (ativo) {
              setItens([]);
              setTotalPaginas(1);
            }
            return;
          }

          throw new Error('Erro ao consultar a API.');
        }

        if (ativo) {
          setItens(dados.results || []);
          setTotalPaginas(dados.info?.pages || 1);
        }
      } catch (error) {
        if (ativo) {
          setItens([]);
          setErro('Não foi possível carregar os dados. Verifique sua conexão.');
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    buscarDados();

    return () => {
      ativo = false;
    };
  }, [tela, busca, pagina]);

  function mudarTela(novaTela) {
    setTela(novaTela);
    setBusca('');
    setPagina(1);
  }

  function pesquisar(valor) {
    setBusca(valor);
    setPagina(1);
  }

  return (
    <>
      <h1>Rick and Morty</h1>

      <div style={{ textAlign: 'center', marginBottom: '25px' }}>
        <button onClick={() => mudarTela('personagens')}>
          Personagens
        </button>

        <button onClick={() => mudarTela('episodios')}>
          Episódios
        </button>
      </div>

      <input
        placeholder={
          tela === 'personagens'
            ? 'Buscar personagem'
            : 'Buscar episódio'
        }
        value={busca}
        onChange={e => pesquisar(e.target.value)}
      />

      {carregando && <p>Carregando...</p>}

      {erro && <p>{erro}</p>}

      {!carregando && !erro && itens.length === 0 && (
        <p>Nenhum resultado encontrado.</p>
      )}

      {!carregando && !erro && (
        <ul>
          {itens.map(item => (
            <li key={item.id}>
              {tela === 'personagens' ? (
                <>
                  <img src={item.image} alt={item.name} width="150" />
                  <h3>{item.name}</h3>
                  <p>Status: {item.status}</p>
                  <p>Espécie: {item.species}</p>
                  <p>Gênero: {item.gender}</p>
                  <p>Origem: {item.origin.name}</p>
                  <p>Localização: {item.location.name}</p>
                </>
              ) : (
                <>
                  <h3>{item.name}</h3>
                  <p>Código: {item.episode}</p>
                  <p>Data de exibição: {item.air_date}</p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div style={{ textAlign: 'center', margin: '30px' }}>
        <button
          disabled={pagina === 1 || carregando}
          onClick={() => setPagina(pagina - 1)}
        >
          Anterior
        </button>

        <span style={{ margin: '15px' }}>
          Página {pagina} de {totalPaginas}
        </span>

        <button
          disabled={pagina === totalPaginas || carregando || itens.length === 0}
          onClick={() => setPagina(pagina + 1)}
        >
          Próxima
        </button>
      </div>
    </>
  );
}
