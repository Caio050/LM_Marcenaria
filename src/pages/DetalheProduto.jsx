import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function DetalheProduto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produto, setProduto] = useState(null);
  const [imagemPrincipal, setImagemPrincipal] = useState('');

  useEffect(() => {
    fetch(`https://lm-marcenaria.onrender.com/produtos/${id}`)
      .then(r => r.json())
      .then(data => {
        setProduto(data);
        // Se houver várias imagens separadas por vírgula, pega a primeira
        const imgs = data.img ? data.img.split(',') : [];
        setImagemPrincipal(imgs[0]);
      });
  }, [id]);

  if (!produto) return <div className="p-20 text-center font-bold">Carregando móvel...</div>;

  // Transforma a string de imagens em um array
  const listaImagens = produto.img ? produto.img.split(',') : [];

  return (
    <div className="min-h-screen bg-stone-100 p-4 md:p-12">
      <button onClick={() => navigate(-1)} className="mb-6 font-bold text-amber-700">← Voltar</button>
      
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Lado Esquerdo: Imagens */}
        <div className="md:w-1/2 p-6">
          <img src={imagemPrincipal} className="w-full h-[400px] object-cover rounded-2xl shadow-lg transition-all duration-500" alt={produto.nome} />
          
          {/* Miniaturas (Aqui você vê as outras imagens) */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {listaImagens.map((url, index) => (
              <img 
                key={index}
                src={url.trim()} 
                onClick={() => setImagemPrincipal(url.trim())}
                className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 transition ${imagemPrincipal === url.trim() ? 'border-amber-600' : 'border-transparent'}`}
              />
            ))}
          </div>
        </div>

        {/* Lado Direito: Info */}
        <div className="md:w-1/2 p-10 flex flex-col justify-center">
          <h1 className="text-4xl font-black text-stone-800 uppercase">{produto.nome}</h1>
          <p className="text-2xl text-amber-600 font-black mt-2">R$ {produto.precoBase}</p>
          <div className="mt-6 p-4 bg-stone-50 rounded-xl border-l-4 border-amber-500">
             <p className="text-stone-600 leading-relaxed">{produto.descricao || "Sem descrição disponível."}</p>
          </div>
          <button className="mt-8 bg-stone-800 text-white py-4 rounded-xl font-black uppercase hover:bg-stone-700 transition">
            Solicitar Orçamento no WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}