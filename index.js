const express = require('express');
const app = express();
const path = require('path');
const connection = require('./models/bd');
const util = require('util');
const query = util.promisify(connection.query).bind(connection);
const { error } = require('console');

app.use(express.json());
app.use(express.static(path.join(__dirname,'src')));
app.get('/', (req, res) => {
res.sendFile(path.join(__dirname,'src','index.html'));
});
app.listen(8080, () => {
console.log(`Servidor rodando em http://localhost:${8080}`);
});


app.use(express.json());

let produtos = [];

let ultimoId = produtos.length;
// Servir arquivos estáticos da pasta src
app.use(express.static(path.join(__dirname, 'src')));

// Rotas de páginas
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

app.get('/saibamais', (req,res) => {
    res.sendFile(path.join(__dirname, 'src', 'saibamais.html'));
});

app.get('/contato', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'contato.html'));
});

// Rotas de produtos (API)
app.get('/produtos', async (req, res) => {
    try {
        const results = await query('SELECT * FROM produtos');
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const categoriasValidas = ["Limpeza", "Alimentos", "Bebidas"];

app.post('/produtos', async (req, res) => {
    var { nome, preco, imagem, categoria } = req.body;
    try {
        preco = parseInt(preco)
        const results = await query('INSERT INTO produtos (nome, preco, imagem, categoria) VALUES (?, ?, ?, ?)', [nome, preco, imagem, categoria]);
        res.status(201).json({ id: results.insertId });
    } catch (err) {
        console.error('Erro no MySQL:', err);
        res.status(500).json({ error: err.message });
    }

});

app.put('/produtos/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, preco, imagem, categoria } = req.body;
    try {
        const results = await query('UPDATE produtos SET nome = ?, preco = ?, imagem = ?, categoria = ? WHERE id = ?', [nome, preco, imagem, categoria, id]);
        res.json({ message: 'Dados atualizados com sucesso' });
    } catch (err) {
        console.error('Erro no MySQL:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/produtos/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const results = await query('DELETE FROM produtos WHERE id = ?', [id]);
        res.json({ message: 'Registro deletado com sucesso' });
    } catch (err) {
        console.error('Erro no MySQL:', err);
        res.status(500).json({ error: err.message });
    }
  });

// Start do servidor
app.listen(8081, () => {
    console.log("Servidor iniciado na porta 8081: http://localhost:8081");
});