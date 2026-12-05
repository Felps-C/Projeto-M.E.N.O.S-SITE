import { useEffect, useState } from 'react';
import CardCardapio from '../../components/CardCardapio.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { cardapiosDeHoje } from '../../api/endpoints.js';
import { hojeISO, inicial } from '../../utils.js';

// Home do aluno: só o prato do dia. As enquetes ficam todas na aba "Enquetes".
export default function Home() {
  const { sessao } = useAuth();
  const [cardapios, setCardapios] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    cardapiosDeHoje(sessao.escolaId, hojeISO())
      .then((lista) => ativo && setCardapios(lista))
      .catch((e) => ativo && setErro(e.message));
    return () => {
      ativo = false;
    };
  }, [sessao.escolaId]);

  return (
    <>
      <header className="aluno-cabecalho">
        <div className="avatar">{inicial(sessao.nome)}</div>
        <div>
          <h1>Olá, {sessao.nome}!</h1>
          <p>Confira o cardápio de hoje</p>
        </div>
      </header>

      <div className="aluno-conteudo">
        <h2>Cardápio de hoje</h2>
        {erro && <p className="erro-geral">{erro}</p>}
        {!erro && cardapios === null && <p className="detalhe">Carregando...</p>}
        {cardapios && cardapios.length === 0 && (
          <p className="detalhe">A escola ainda não publicou o cardápio de hoje.</p>
        )}
        {(cardapios || []).map((c) => (
          <CardCardapio key={c.id} cardapio={c} estudanteId={sessao.id} />
        ))}
      </div>
    </>
  );
}
