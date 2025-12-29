import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Admin() {
  const navigate = useNavigate();
  const [aba, setAba] = useState('produtos'); 
  const [produtos, setProdutos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [whatsappAtual, setWhatsappAtual] = useState('');

  const [novoProd, setNovoProd] = useState({ nome: '', precoBase: '', img: '', descricao: '' });
  const [novoPed, setNovoPed] = useState({ 
    cliente: '', 
    data_entrega: '', 
    valor: '', 
    status: 'Próximo' 
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('lm_user'));
    if (!user || user.tipo !== 'admin') {
      Swal.fire('Acesso Negado', 'Área restrita.', 'error');
      navigate('/');
      return;
    }
    carregarDados();
    buscarWhatsApp();
  }, [navigate]);

  const carregarDados = () => {
    fetch('https://lm-marcenaria.onrender.com').then(r => r.json()).then(setProdutos);
    fetch('https://lm-marcenaria.onrender.com').then(r => r.json()).then(setPedidos);
  };

  const buscarWhatsApp = () => {
    fetch('https://lm-marcenaria.onrender.com')
      .then(r => r.json())
      .then(data => setWhatsappAtual(data.valor || ''));
  };

  const atualizarWhatsApp = async () => {
    await fetch('https://lm-marcenaria.onrender.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chave: 'whatsapp_empresa', novoValor: whatsappAtual })
    });
    Swal.fire('Sucesso', 'WhatsApp atualizado!', 'success');
    buscarWhatsApp();
  };

  const editarProduto = async (id, dadosEditados) => {
    await fetch(`https://lm-marcenaria.onrender.com/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosEditados)
    });
    carregarDados();
  };

  // --- NOVA FUNÇÃO: EDITAR PEDIDO ---
  const editarPedido = async (id, dadosEditados) => {
    await fetch(`https://lm-marcenaria.onrender.com/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosEditados)
    });
    carregarDados();
  };

  const addProduto = async (e) => {
    e.preventDefault();
    await fetch('https://lm-marcenaria.onrender.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoProd)
    });
    Swal.fire('Sucesso', 'Produto Adicionado', 'success');
    setNovoProd({ nome: '', precoBase: '', img: '', descricao: '' });
    carregarDados();
  };

  const addPedido = async (e) => {
    e.preventDefault();
    await fetch('https://lm-marcenaria.onrender.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novoPed)
    });
    Swal.fire('Sucesso', 'Pedido Registrado', 'success');
    setNovoPed({ cliente: '', data_entrega: '', valor: '', status: 'Próximo' });
    carregarDados();
  };

  const mudarStatus = async (id, novoStatus) => {
    await fetch(`https://lm-marcenaria.onrender.com/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: novoStatus })
    });
    carregarDados();
  };

  const excluirPedido = async (id) => {
    const resultado = await Swal.fire({
      title: 'Excluir Pedido?',
      text: "Esta ação não pode ser desfeita!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, excluir!',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      await fetch(`https://lm-marcenaria.onrender.com/${id}`, { method: 'DELETE' });
      Swal.fire('Deletado!', 'O pedido foi removido.', 'success');
      carregarDados();
    }
  };

  const verificarAtraso = (dataEntrega, status) => {
    if (status === 'Concluído' || !dataEntrega) return false;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const prazo = new Date(dataEntrega);
    return hoje > prazo;
  };

  const getStatusColor = (status) => {
    if (status === 'Próximo') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    if (status === 'Em andamento') return 'bg-blue-100 text-blue-700 border-blue-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  return (
    <div className="min-h-screen bg-stone-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* CABEÇALHO */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b-4 border-amber-600 pb-4">
          <h1 className="text-3xl font-black text-stone-800 uppercase tracking-tighter">LM Marcenaria | Admin</h1>
          <div className="flex gap-3">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 bg-amber-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-amber-700 transition shadow-md">VER CATÁLOGO</button>
            <button onClick={() => { localStorage.removeItem('lm_user'); navigate('/login'); }} className="bg-stone-800 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-stone-700">Sair</button>
          </div>
        </div>

        {/* Gerenciador de WhatsApp */}
        <div className="bg-white p-5 rounded-2xl shadow-sm mb-8 flex flex-wrap items-center justify-between gap-4 border-l-8 border-green-500">
          <div>
            <h3 className="font-bold text-stone-700 uppercase text-sm">WhatsApp Ativo</h3>
            <p className="text-lg font-black text-green-600 font-mono">{whatsappAtual || "NÃO CADASTRADO"}</p>
          </div>
          <div className="flex gap-2">
            <input value={whatsappAtual} onChange={e => setWhatsappAtual(e.target.value)} className="border-2 border-stone-200 p-2 rounded-xl text-sm w-56 focus:border-green-500 outline-none font-bold" placeholder="Ex: 5511999999999" />
            <button onClick={atualizarWhatsApp} className="bg-green-600 text-white px-6 py-2 rounded-xl font-black text-sm hover:bg-green-700">ATUALIZAR</button>
          </div>
        </div>

        {/* Abas */}
        <div className="flex gap-2 mb-8 bg-stone-200 p-1 rounded-2xl w-fit">
          <button onClick={() => setAba('produtos')} className={`px-8 py-3 rounded-xl font-black uppercase text-xs ${aba === 'produtos' ? 'bg-white text-stone-800 shadow-md' : 'text-stone-500'}`}>Estoque de Produtos</button>
          <button onClick={() => setAba('pedidos')} className={`px-8 py-3 rounded-xl font-black uppercase text-xs ${aba === 'pedidos' ? 'bg-white text-stone-800 shadow-md' : 'text-stone-500'}`}>Pedidos de Clientes</button>
        </div>

        {aba === 'produtos' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <form onSubmit={addProduto} className="bg-white p-6 rounded-3xl shadow-lg h-fit border border-stone-200">
              <h2 className="font-black mb-6 text-stone-800 border-b pb-2 uppercase">Novo Produto</h2>
              <div className="space-y-4">
                <input value={novoProd.nome} placeholder="Nome do Móvel" className="w-full p-3 bg-stone-50 border-2 border-stone-100 rounded-xl" onChange={e => setNovoProd({...novoProd, nome: e.target.value})} />
                <input value={novoProd.precoBase} placeholder="Valor (R$)" className="w-full p-3 bg-stone-50 border-2 border-stone-100 rounded-xl" onChange={e => setNovoProd({...novoProd, precoBase: e.target.value})} />
                <input value={novoProd.img} placeholder="URL da Imagem" className="w-full p-3 bg-stone-50 border-2 border-stone-100 rounded-xl" onChange={e => setNovoProd({...novoProd, img: e.target.value})} />
                <textarea value={novoProd.descricao} placeholder="Descrição..." rows="3" className="w-full p-3 bg-stone-50 border-2 border-stone-100 rounded-xl" onChange={e => setNovoProd({...novoProd, descricao: e.target.value})} />
                <button className="w-full bg-stone-800 text-white py-4 rounded-2xl font-black uppercase text-sm">Cadastrar</button>
              </div>
            </form>

            <div className="md:col-span-2 space-y-4">
              {produtos.map(p => (
                <div key={p.id} className="bg-white p-5 rounded-3xl shadow-sm border border-stone-200">
                  <div className="flex items-center gap-4">
                    <img src={p.img} alt="" className="w-20 h-20 object-cover rounded-xl" />
                    <div className="flex-1">
                      <input defaultValue={p.nome} onBlur={(e) => editarProduto(p.id, { nome: e.target.value })} className="font-black text-stone-800 uppercase w-full bg-transparent outline-none" />
                      <div className="flex items-center gap-1 text-amber-700 font-bold">
                        <span>R$</span>
                        <input defaultValue={p.precoBase} onBlur={(e) => editarProduto(p.id, { precoBase: e.target.value })} className="w-full bg-transparent outline-none" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={addPedido} className="bg-white p-6 rounded-3xl shadow-lg flex flex-wrap gap-4 border border-stone-200 items-end">
              <div className="flex-1 min-w-[200px] flex flex-col gap-1">
                <label className="text-[10px] font-black text-stone-400 ml-2 uppercase">Nome do Cliente</label>
                <input className="p-3 border-2 border-stone-100 rounded-xl bg-stone-50 outline-none" value={novoPed.cliente} onChange={e => setNovoPed({...novoPed, cliente: e.target.value})} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-black text-stone-400 ml-2 uppercase">Entrega</label>
                <input type="date" className="p-3 border-2 border-stone-100 rounded-xl bg-stone-50 outline-none" value={novoPed.data_entrega} onChange={e => setNovoPed({...novoPed, data_entrega: e.target.value})} required />
              </div>
              <div className="w-32 flex flex-col gap-1">
                <label className="text-[10px] font-black text-stone-400 ml-2 uppercase">Valor R$</label>
                <input type="number" className="p-3 border-2 border-stone-100 rounded-xl bg-stone-50 outline-none" value={novoPed.valor} onChange={e => setNovoPed({...novoPed, valor: e.target.value})} required />
              </div>
              <div className="w-44 flex flex-col gap-1">
                <label className="text-[10px] font-black text-stone-400 ml-2 uppercase">Status Inicial</label>
                <select className="p-3 border-2 border-stone-100 rounded-xl bg-stone-50 outline-none font-bold text-xs uppercase" value={novoPed.status} onChange={e => setNovoPed({...novoPed, status: e.target.value})}>
                  <option value="Próximo">Aguardando Início</option>
                  <option value="Em andamento">Em Produção</option>
                  <option value="Concluído">Pronto / Entregue</option>
                </select>
              </div>
              <button className="bg-green-600 text-white px-8 py-3.5 rounded-2xl font-black uppercase text-sm">Salvar Pedido</button>
            </form>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-stone-200">
              <table className="w-full text-left">
                <thead className="bg-stone-800 text-white text-[10px] uppercase tracking-widest">
                  <tr>
                    <th className="p-5">Cliente</th>
                    <th className="p-5">Entrega</th>
                    <th className="p-5">Valor</th>
                    <th className="p-5 text-center">Status</th>
                    <th className="p-5 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {pedidos.map(ped => {
                    const estaAtrasado = verificarAtraso(ped.data_entrega, ped.status);
                    return (
                      <tr key={ped.id} className="border-b hover:bg-stone-50 transition">
                        <td className="p-5 font-black text-stone-800 flex items-center gap-2">
                          <input 
                            defaultValue={ped.cliente} 
                            onBlur={(e) => editarPedido(ped.id, { cliente: e.target.value })} 
                            className="bg-transparent outline-none w-full focus:bg-stone-200 rounded px-1"
                          />
                          {estaAtrasado && (
                            <span className="bg-red-600 text-white text-[9px] px-2 py-0.5 rounded-full animate-pulse">ATRASADO</span>
                          )}
                        </td>
                        <td className={`p-5 font-bold ${estaAtrasado ? 'text-red-600' : 'text-amber-800'}`}>
                          <input 
                            type="date"
                            defaultValue={ped.data_entrega ? ped.data_entrega.split('T')[0] : ''} 
                            onBlur={(e) => editarPedido(ped.id, { data_entrega: e.target.value })} 
                            className="bg-transparent outline-none focus:bg-stone-200 rounded px-1 cursor-pointer"
                          />
                        </td>
                        <td className="p-5 font-mono font-black text-lg text-stone-700">
                          <div className="flex items-center gap-1">
                            <span>R$</span>
                            <input 
                              type="number"
                              defaultValue={ped.valor} 
                              onBlur={(e) => editarPedido(ped.id, { valor: e.target.value })} 
                              className="bg-transparent outline-none w-24 focus:bg-stone-200 rounded px-1"
                            />
                          </div>
                        </td>
                        <td className="p-5 text-center">
                          <select 
                            value={ped.status} 
                            onChange={(e) => mudarStatus(ped.id, e.target.value)} 
                            className={`p-2 px-4 rounded-xl border-2 font-black text-[10px] uppercase transition-all ${getStatusColor(ped.status)} ${estaAtrasado ? 'border-red-500' : ''}`}
                          >
                            <option value="Próximo">Aguardando Início</option>
                            <option value="Em andamento">Em Produção</option>
                            <option value="Concluído">Pronto / Entregue</option>
                          </select>
                        </td>
                        <td className="p-5 text-center">
                          <button 
                            onClick={() => excluirPedido(ped.id)}
                            className="text-stone-300 hover:text-red-600 transition-colors p-2"
                            title="Excluir Pedido"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}