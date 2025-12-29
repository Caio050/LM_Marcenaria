import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('https://lm-marcenaria.onrender.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (response.ok && data.logado) {
        // Guarda os dados do usuário (incluindo o 'tipo' atualizado pelo Back-end)
        localStorage.setItem('lm_user', JSON.stringify(data.usuario));
        
        Swal.fire({
          icon: 'success',
          title: 'Bem-vindo!',
          text: `Olá, ${data.usuario.nome}!`,
          timer: 2000,
          showConfirmButton: false
        });

        // LÓGICA DE REDIRECIONAMENTO:
        // Se o usuário logou como admin (usando a senha mestre ou já sendo um),
        // podemos mandá-lo direto para o Admin. Se for cliente, vai para a Home.
        if (data.usuario.tipo === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }

      } else {
        Swal.fire({
          icon: 'error',
          title: 'Erro no Login',
          text: data.message || 'E-mail ou senha incorretos.',
        });
      }
    } catch (_error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro de Conexão',
        text: 'Não foi possível conectar ao servidor.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
        <div className="bg-stone-800 py-8 text-center">
          <h1 className="text-2xl font-black tracking-tighter cursor-pointer text-white" onClick={() => navigate('/')}>
            LM <span className="text-amber-600">MARCENARIA</span>
          </h1>
          <p className="text-stone-400 text-sm mt-2">Acesse sua conta para orçamentos</p>
        </div>

        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">E-mail</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 outline-none transition"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">Senha</label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 outline-none transition"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-amber-600 text-white py-3 rounded-lg font-bold hover:bg-amber-700 transition shadow-lg shadow-amber-900/20"
          >
            Entrar 
          </button>
        </form>

        <div className="bg-stone-50 p-6 text-center border-t border-stone-200">
          <p className="text-sm text-stone-600">
            Ainda não tem conta?{' '}
            <button
              onClick={() => navigate('/cadastro')}
              className="text-amber-700 font-bold hover:underline"
            >
              Cadastre-se aqui
            </button>
          </p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 text-xs text-stone-400 hover:text-stone-600 transition"
          >
            Voltar para a Vitrine
          </button>
        </div>
      </div>
    </div>
  );
}