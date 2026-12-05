import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Campo from '../components/Campo.jsx';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { cadastrarEstudante, entrar, listarEscolas } from '../api/endpoints.js';

const VAZIO = { nome: '', matriculaEscolar: '', senha: '', escolaId: '' };

function validar(f) {
  const e = {};
  if (!f.nome.trim()) e.nome = 'Informe o seu nome';
  if (!f.matriculaEscolar.trim()) e.matriculaEscolar = 'Informe a sua matrícula';
  if (f.senha.length < 6) e.senha = 'A senha deve ter pelo menos 6 caracteres';
  if (!f.escolaId) e.escolaId = 'Escolha a sua escola';
  return e;
}

// Cadastro do aluno: só nome, matrícula, senha e escola. Depois de criar a conta, ele entra com a matrícula.
export default function Cadastro() {
  const { sessao, login } = useAuth();
  const [form, setForm] = useState(VAZIO);
  const [escolas, setEscolas] = useState([]);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [recemCadastrado, setRecemCadastrado] = useState(false);

  useEffect(() => {
    listarEscolas()
      .then(setEscolas)
      .catch((e) => setErroGeral(e.message));
  }, []);

  if (sessao) {
    // Quem acabou de criar a conta preenche "Saúde e Alergias" antes de ir para a Home.
    const destino = sessao.tipo === 'escola' ? '/escola/estoque' : recemCadastrado ? '/aluno/saude' : '/aluno';
    return <Navigate to={destino} replace />;
  }

  const mudar = (campo) => (evento) => setForm((f) => ({ ...f, [campo]: evento.target.value }));

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const problemas = validar(form);
    setErros(problemas);
    if (Object.keys(problemas).length > 0) return;

    setEnviando(true);
    try {
      await cadastrarEstudante({
        nome: form.nome.trim(),
        senha: form.senha,
        matriculaEscolar: form.matriculaEscolar.trim(),
        escolaId: Number(form.escolaId),
      });
      // Conta criada: já entra no sistema (o login devolve o token que a API exige).
      const dados = await entrar(form.matriculaEscolar.trim(), form.senha);
      setRecemCadastrado(true);
      login(dados);
    } catch (e) {
      setErroGeral(e.message);
      setEnviando(false);
    }
  }

  return (
    <div className="tela-auth">
      <Logo />
      <h1>Crie sua conta</h1>
      <p className="subtitulo">Preencha os dados para começar</p>

      <form onSubmit={enviar} noValidate>
        <Campo rotulo="Nome" value={form.nome} onChange={mudar('nome')} placeholder="Digite seu nome" erro={erros.nome} autoComplete="name" />
        <Campo rotulo="Matrícula" value={form.matriculaEscolar} onChange={mudar('matriculaEscolar')} placeholder="Digite sua matrícula" dica="É o número de matrícula que a sua escola deu a você." erro={erros.matriculaEscolar} />
        <Campo rotulo="Senha" tipo="senha" value={form.senha} onChange={mudar('senha')} placeholder="Crie uma senha" erro={erros.senha} autoComplete="new-password" />

        <div className="campo">
          <label>
            <span className="campo-rotulo">Escola</span>
            <div className="campo-caixa">
              <select value={form.escolaId} onChange={mudar('escolaId')}>
                <option value="">Selecione a sua escola</option>
                {escolas.map((e) => (
                  <option key={e.id} value={e.id}>{e.nome}</option>
                ))}
              </select>
            </div>
          </label>
          {erros.escolaId && <span className="campo-erro">{erros.escolaId}</span>}
        </div>

        {erroGeral && <p className="erro-geral" role="alert">{erroGeral}</p>}

        <button className="botao botao-bloco" disabled={enviando}>
          {enviando ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>

      <p className="rodape-auth">
        Já tem conta? <Link to="/login">Faça login</Link>
      </p>

      <div className="troca-cadastro">
        <span>É uma escola?</span>
        <Link to="/cadastro/escola" className="botao contorno">Cadastrar minha escola</Link>
      </div>
    </div>
  );
}
