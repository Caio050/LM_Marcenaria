import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Cadastro() {
  const [dados, setDados] = useState({ 
    nome: '', 
    whatsapp: '', 
    email: '', 
    senha: '', 
    confirmarSenha: '' 
  });
  const navigate = useNavigate();

  // URL do seu Back-end no Render
  const API_URL = "https://lm-marcenaria.onrender.com";

  const handleCadastro = async (e) => {
    e.preventDefault();

    // Validação de segurança no Front-end
    if (dados.senha !== dados.confirmarSenha) {
      return Swal.fire('Erro', 'As senhas não coincidem!', 'error');
    }

    try {
      // Chamada para o endpoint de cadastro no Render
      const response = await fetch(`${API_URL}/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: dados.nome,
          whatsapp: dados.whatsapp,
          email: dados.email,
          senha: dados.senha
        }),
      });

      if (response.ok) {
        Swal.fire({
          title: 'Sucesso!',
          text: 'Conta criada com sucesso!',
          icon: 'success',
          confirmButtonColor: '#d97706' // cor amber-600
        });
        navigate('/login');
      } else {
        const errorData = await response.json();
        Swal.fire('Erro', errorData.error || 'Não foi possível realizar o cadastro.', 'error');
      }
    } catch (err) {
      Swal.fire('Erro', 'Falha na conexão com o servidor.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-stone-200 p-8">
        <h1 className="text-2xl font-black tracking-tighter cursor-pointer" onClick={() => navigate('/')}>
            LM <span className="text-amber-600">MARCENARIA</span>
          </h1>
        <p className="text-stone-500 text-sm text-center mb-8">
          Junte-se a nós e acompanhe seus projetos.
        </p>
        
        <form onSubmit={handleCadastro} className="space-y-4">
          <input type="text" placeholder="Nome Completo" required 
            className="w-full p-3 border rounded-lg outline-amber-500 bg-stone-50" 
            onChange={e => setDados({...dados, nome: e.target.value})} />
          
          <input type="text" placeholder="WhatsApp (DDD + Número)" required 
            className="w-full p-3 border rounded-lg outline-amber-500 bg-stone-50" 
            onChange={e => setDados({...dados, whatsapp: e.target.value})} />
          
          <input type="email" placeholder="E-mail" required 
            className="w-full p-3 border rounded-lg outline-amber-500 bg-stone-50" 
            onChange={e => setDados({...dados, email: e.target.value})} />
          
          <div className="grid grid-cols-1 gap-4">
            <input type="password" placeholder="Crie uma Senha" required 
              className="w-full p-3 border rounded-lg outline-amber-500 bg-stone-50" 
              onChange={e => setDados({...dados, senha: e.target.value})} />

            <input type="password" placeholder="Confirme sua Senha" required 
              className="w-full p-3 border rounded-lg outline-amber-500 bg-stone-50" 
              onChange={e => setDados({...dados, confirmarSenha: e.target.value})} />
          </div>

          <button type="submit" 
            className="w-full bg-stone-800 text-white py-4 rounded-lg font-bold hover:bg-stone-700 transition shadow-lg mt-4">
            Finalizar Cadastro
          </button>

          <p className="text-center text-sm text-stone-500 mt-4">
            Já tem uma conta? 
            <button type="button" onClick={() => navigate('/login')} className="ml-1 text-amber-600 font-bold hover:underline">
              Entrar
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}