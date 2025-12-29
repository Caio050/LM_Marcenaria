import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Importação das suas páginas
import Home from './pages/Home';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Perfil from './pages/Perfil';
import Admin from './pages/Admin';
import DetalheProduto from './pages/DetalheProduto'; // Nova página que você vai criar

function App() {
  // Função para verificar se o usuário está logado
  const estaLogado = () => {
    const user = JSON.parse(localStorage.getItem('lm_user'));
    return user !== null;
  };

  // Função para verificar se é Admin de verdade
  const eAdmin = () => {
    const user = JSON.parse(localStorage.getItem('lm_user'));
    return user && user.tipo === 'admin';
  };

  return (
    <Router>
      <Routes>
        {/* ROTAS PÚBLICAS */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        
        {/* ROTA DINÂMICA DO PRODUTO (Acessível a todos) */}
        {/* O :id permite que a URL seja /produto/1, /produto/2, etc */}
        <Route path="/produto/:id" element={<DetalheProduto />} />
        
        {/* ROTA DE PERFIL (Protegida: precisa estar logado) */}
        <Route 
          path="/perfil" 
          element={estaLogado() ? <Perfil /> : <Navigate to="/login" />} 
        />

        {/* ROTA DO ADMIN (Protegida: precisa ser admin) */}
        <Route 
          path="/admin" 
          element={eAdmin() ? <Admin /> : <Navigate to="/" />} 
        />

        {/* REDIRECIONAMENTO: Qualquer rota inexistente volta para a Home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;