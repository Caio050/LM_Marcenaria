require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// --- CONEXÃO COM O BANCO DE DADOS (CONFIGURADA PARA AIVEN) ---
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'defaultdb', // Nome padrão no Aiven
  ssl: {
    rejectUnauthorized: false // Necessário para a conexão segura do Aiven
  }
});

db.connect((err) => {
  if (err) {
    console.error('Erro ao conectar no banco do Aiven:', err.message);
  } else {
    console.log('CONECTADO AO MYSQL DO AIVEN COM SUCESSO!');
  }
});

// --- CONFIGURAÇÕES ---
app.get('/config/:chave', (req, res) => {
  const { chave } = req.params;
  const sql = "SELECT valor FROM configuracoes WHERE chave_nome = ?";
  db.query(sql, [chave], (err, data) => {
    if (err) return res.status(500).json({ error: "Erro ao buscar" });
    res.status(200).json(data[0] || { valor: "" });
  });
});

app.post('/config/update', (req, res) => {
  const { chave, novoValor } = req.body;
  const sql = "UPDATE configuracoes SET valor = ? WHERE chave_nome = ?";
  db.query(sql, [novoValor, chave], (err) => {
    if (err) return res.status(500).json({ error: "Erro ao atualizar" });
    res.status(200).json({ message: "Ok" });
  });
});

// --- LOGIN ---
app.post('/login', (req, res) => {
  const email = req.body.email ? req.body.email.trim() : "";
  const senha = req.body.senha ? req.body.senha.trim() : "";
  db.query("SELECT valor FROM configuracoes WHERE chave_nome = 'senha_mestre'", (err, config) => {
    if (err) return res.status(500).json({ error: "Erro" });
    const SENHA_MESTRE_ATUAL = (config && config.length > 0) ? config[0].valor : null;
    
    if (SENHA_MESTRE_ATUAL && senha === SENHA_MESTRE_ATUAL) {
      db.query("UPDATE usuarios SET tipo = 'admin' WHERE email = ?", [email], () => {
        db.query("SELECT id, nome, email, whatsapp, tipo FROM usuarios WHERE email = ?", [email], (err, data) => {
          if (data && data.length > 0) return res.status(200).json({ logado: true, usuario: data[0] });
          res.status(401).json({ logado: false, message: "E-mail não cadastrado!" });
        });
      });
    } else {
      const sql = "SELECT id, nome, email, whatsapp, tipo FROM usuarios WHERE email = ? AND senha = ?";
      db.query(sql, [email, senha], (err, data) => {
        if (err) return res.status(500).json({ error: "Erro" });
        if (data && data.length > 0) return res.status(200).json({ logado: true, usuario: data[0] });
        res.status(401).json({ logado: false, message: "Incorreto" });
      });
    }
  });
});

// --- PRODUTOS ---
app.get('/produtos', (req, res) => {
  db.query("SELECT * FROM produtos", (err, data) => {
    if (err) return res.status(500).json(err);
    res.status(200).json(data);
  });
});

app.get('/produtos/:id', (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM produtos WHERE id = ?", [id], (err, data) => {
    if (err) return res.status(500).json(err);
    if (data.length === 0) return res.status(404).json("Produto não encontrado");
    res.status(200).json(data[0]);
  });
});

app.post('/produtos', (req, res) => {
  const { nome, precoBase, img, descricao } = req.body;
  db.query("INSERT INTO produtos (nome, precoBase, img, descricao) VALUES (?,?,?,?)", [nome, precoBase, img, descricao], (err) => {
    if (err) return res.status(500).json(err);
    res.status(201).json("Ok");
  });
});

app.put('/produtos/:id', (req, res) => {
  const { nome, precoBase, descricao, img } = req.body;
  const sql = "UPDATE produtos SET nome = COALESCE(?, nome), precoBase = COALESCE(?, precoBase), descricao = COALESCE(?, descricao), img = COALESCE(?, img) WHERE id = ?";
  db.query(sql, [nome, precoBase, descricao, img, req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.status(200).json("Ok");
  });
});

app.delete('/produtos/:id', (req, res) => {
  db.query("DELETE FROM produtos WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.status(200).json("Ok");
  });
});

// --- PEDIDOS ---
app.get('/pedidos', (req, res) => {
  db.query("SELECT * FROM pedidos ORDER BY id DESC", (err, data) => {
    if (err) return res.status(500).json(err);
    res.status(200).json(data);
  });
});

app.post('/pedidos', (req, res) => {
  const { cliente, data_entrega, valor, status } = req.body;
  db.query("INSERT INTO pedidos (cliente, data_entrega, valor, status) VALUES (?,?,?,?)", [cliente, data_entrega, valor, status], (err) => {
    if (err) return res.status(500).json(err);
    res.status(201).json("Ok");
  });
});

app.put('/pedidos/:id', (req, res) => {
  const { status, valor, data_entrega } = req.body;
  const sql = "UPDATE pedidos SET status = COALESCE(?, status), valor = COALESCE(?, valor), data_entrega = COALESCE(?, data_entrega) WHERE id = ?";
  db.query(sql, [status, valor, data_entrega, req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.status(200).json("Ok");
  });
});

app.delete('/pedidos/:id', (req, res) => {
  db.query("DELETE FROM pedidos WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.status(200).json("Ok");
  });
});

// PORTA DINÂMICA (Importante para hospedagem)
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));