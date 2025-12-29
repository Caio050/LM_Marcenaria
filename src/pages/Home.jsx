import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Home() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [produtos, setProdutos] = useState([]); 
  const [whatsappEmpresa, setWhatsappEmpresa] = useState('');
  const [menuAberto, setMenuAberto] = useState(false);
  const menuRef = useRef();

  // URL do seu Back-end no Render
  const API_URL = "https://lm-marcenaria.onrender.com";

  useEffect(() => {
    const userGuardado = localStorage.getItem('lm_user');
    if (userGuardado) setUsuario(JSON.parse(userGuardado));

    // Chamada para buscar produtos no Render
    fetch(`${API_URL}/produtos`)
      .then(res => res.json())
      .then(data => setProdutos(data))
      .catch(err => console.error("Erro ao carregar produtos:", err));

    // Chamada para buscar configuração do WhatsApp no Render
    fetch(`${API_URL}/config/whatsapp_empresa`)
      .then(res => res.json())
      .then(data => {
        if (data && data.valor) setWhatsappEmpresa(data.valor);
      })
      .catch(err => console.error("Erro ao buscar zap:", err));

    const fecharMenuFora = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuAberto(false);
    };
    document.addEventListener('mousedown', fecharMenuFora);
    return () => document.removeEventListener('mousedown', fecharMenuFora);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('lm_user');
    setUsuario(null);
    setMenuAberto(false);
    navigate('/');
  };

  const contatarWhatsApp = (produtoNome) => {
    if (!usuario) {
      Swal.fire({
        title: 'Acesso Restrito',
        text: 'Para solicitar um orçamento, você precisa estar logado.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Fazer Login',
        cancelButtonText: 'Depois'
      }).then((result) => { if (result.isConfirmed) navigate('/login'); });
    } else if (!whatsappEmpresa) {
      Swal.fire('Ops!', 'O WhatsApp da empresa não está configurado.', 'error');
    } else {
      const mensagem = encodeURIComponent(`Olá! Sou ${usuario.nome}. Gostaria de solicitar um orçamento para o móvel: ${produtoNome}.`);
      window.open(`https://wa.me/${whatsappEmpresa}?text=${mensagem}`, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* NAVBAR */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-black tracking-tighter cursor-pointer" onClick={() => navigate('/')}>
            LM <span className="text-amber-600">MARCENARIA</span>
          </h1>
          
          <div className="flex items-center gap-4">
            {usuario ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuAberto(!menuAberto)} className="flex flex-col items-end">
                  <span className="text-[10px] text-stone-400 font-bold cursor-pointer">Meu Perfil</span>
                  <span className="text-sm text-stone-600">
                    Olá, <span className="font-bold text-stone-800">{usuario.nome.split(' ')[0]}</span>
                  </span>
                </button>

                {menuAberto && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-stone-200 rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                    {usuario.tipo === 'admin' && (
                      <button 
                        onClick={() => { navigate('/admin'); setMenuAberto(false); }} 
                        className="w-full text-left px-4 py-3 text-sm font-bold text-amber-700 hover:bg-amber-50 flex items-center gap-2 border-b border-stone-100"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                        Painel Administrativo
                      </button>
                    )}
                    <button onClick={() => { navigate('/perfil'); setMenuAberto(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-stone-50 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Editar Perfil
                    </button>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => navigate('/login')} className="bg-stone-800 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-amber-600 transition duration-300 cursor-pointer ">
                Entrar
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* HEADER HERO */}
      <header className="bg-stone-800 text-white py-20 px-6 text-center shadow-inner">
        <div className="container mx-auto">
          <h2 className="text-4xl md:text-6xl font-black mb-6 italic text-amber-500 tracking-tighter uppercase">
            Transformando madeira em sonhos
          </h2>
          <p className="text-stone-400 max-w-2xl mx-auto text-lg">
            Móveis planejados com a qualidade que sua casa merece. Visualize nosso catálogo abaixo e solicite seu orçamento.
          </p>
        </div>
      </header>

      {/* CATALOGO */}
      <main className="container mx-auto px-6 py-16">
        <div className="flex items-center gap-4 mb-12">
          <div className="h-1 w-12 bg-amber-600"></div>
          <h3 className="text-3xl font-black text-stone-800 uppercase tracking-widest">Nosso Catálogo</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {produtos.length > 0 ? (
            produtos.map((p) => {
              const primeiraImg = p.img ? p.img.split(',')[0].trim() : '';

              return (
                <div key={p.id} className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden group flex flex-col hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                  <Link to={`/produto/${p.id}`} className="overflow-hidden h-64 relative block">
                    <img src={primeiraImg} alt={p.nome} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                    <div className="absolute top-4 left-4">
                      <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase text-stone-800 shadow-sm">Ver Detalhes</span>
                    </div>
                  </Link>
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <Link to={`/produto/${p.id}`}>
                      <h4 className="text-xl font-black text-stone-800 mb-2 uppercase tracking-tight leading-tight hover:text-amber-600 transition-colors">
                        {p.nome}
                      </h4>
                    </Link>
                    
                    <p className="text-stone-500 text-sm mb-6 line-clamp-3 italic min-h-[60px]">
                      {p.descricao || "Acabamento de alto padrão, feito sob medida para o seu ambiente."}
                    </p>
                    
                    <div className="mt-auto pt-4 border-t border-stone-100">
                      <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Investimento a partir de</p>
                      <div className="flex items-baseline gap-1 mb-6">
                        <span className="text-amber-600 font-bold text-sm">R$</span>
                        <span className="text-3xl font-black text-amber-900 font-mono italic">{p.precoBase}</span>
                      </div>
                      
                      <button 
                        onClick={() => contatarWhatsApp(p.nome)} 
                        className="w-full bg-green-600 text-white py-4 rounded-2xl font-black hover:bg-green-700 transition flex items-center justify-center cursor-pointer gap-2 shadow-lg shadow-green-200 active:scale-95">
                        Pedir Orçamento
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-20 border-2 border-dashed border-stone-200 rounded-3xl">
              <p className="text-stone-400 italic text-lg tracking-wide">Preparando nosso estoque de obras de arte...</p>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t py-12 text-center">
        <div className="container mx-auto px-6">
          <p className="text-stone-400 text-sm font-bold tracking-widest uppercase mb-2 italic">Qualidade em cada detalhe</p>
          <p className="text-stone-600 font-bold">© 2025 LM Marcenaria - Todos os direitos reservados</p>
        </div>
      </footer>
    </div>
  );
}