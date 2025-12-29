import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Perfil() {
  const navigate = useNavigate();
  // Iniciamos os estados vazios
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const userGuardado = localStorage.getItem('lm_user');
    
    if (!userGuardado) {
      // Se não houver usuário no localStorage, manda para o login
      navigate('/login');
    } else {
      const user = JSON.parse(userGuardado);
      setUserId(user.id);
      setNome(user.nome || "");
      setWhatsapp(user.whatsapp || "");
    }
  }, [navigate]);

  const salvar = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`https://lm-marcenaria.onrender.com/perfil/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, whatsapp })
      });

      if (res.ok) {
        // Atualiza o localStorage mantendo o 'tipo' (admin ou user)
        const userAntigo = JSON.parse(localStorage.getItem('lm_user'));
        const novoUser = { ...userAntigo, nome, whatsapp };
        localStorage.setItem('lm_user', JSON.stringify(novoUser));

        Swal.fire('Sucesso', 'Perfil atualizado!', 'success');
        navigate('/');
      } else {
        Swal.fire('Erro', 'Não foi possível atualizar o perfil', 'error');
      }
    } catch (_error) { 
      Swal.fire('Erro', 'Falha na conexão com o servidor', 'error'); 
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center">
      <form onSubmit={salvar} className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-stone-800">Meu Perfil</h2>
        
        <label className="text-xs font-bold text-stone-500 uppercase">Nome Completo</label>
        <input 
          value={nome} 
          onChange={e => setNome(e.target.value)} 
          className="w-full p-3 border rounded mb-4 mt-1" 
          placeholder="Nome" 
          required
        />

        <label className="text-xs font-bold text-stone-500 uppercase">WhatsApp</label>
        <input 
          value={whatsapp} 
          onChange={e => setWhatsapp(e.target.value)} 
          className="w-full p-3 border rounded mb-6 mt-1" 
          placeholder="WhatsApp" 
          required
        />

        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-amber-600 text-white py-3 rounded font-bold hover:bg-amber-700 transition">
            Salvar
          </button>
          <button type="button" onClick={() => navigate('/')} className="flex-1 bg-stone-200 py-3 rounded font-bold hover:bg-stone-300 transition">
            Voltar
          </button>
        </div>
      </form>
    </div>
  );
}