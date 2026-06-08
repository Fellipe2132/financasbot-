const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'financas.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telefone TEXT UNIQUE NOT NULL,
    nome TEXT,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_telefone TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK(tipo IN ('gasto', 'receita')),
    valor REAL NOT NULL,
    descricao TEXT,
    categoria TEXT,
    mensagem_original TEXT,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_telefone) REFERENCES usuarios(telefone)
  );
`);

const queries = {
  // Usuários
  upsertUsuario: db.prepare(`
    INSERT INTO usuarios (telefone, nome) VALUES (?, ?)
    ON CONFLICT(telefone) DO UPDATE SET nome = excluded.nome
  `),
  getUsuario: db.prepare(`SELECT * FROM usuarios WHERE telefone = ?`),

  // Transações
  inserirTransacao: db.prepare(`
    INSERT INTO transacoes (usuario_telefone, tipo, valor, descricao, categoria, mensagem_original)
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  getTransacoes: db.prepare(`
    SELECT * FROM transacoes WHERE usuario_telefone = ?
    ORDER BY criado_em DESC LIMIT 50
  `),
  getTransacoesPeriodo: db.prepare(`
    SELECT * FROM transacoes
    WHERE usuario_telefone = ?
    AND criado_em >= date('now', 'start of month')
    ORDER BY criado_em DESC
  `),
  getResumoMes: db.prepare(`
    SELECT
      SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END) as total_receitas,
      SUM(CASE WHEN tipo = 'gasto' THEN valor ELSE 0 END) as total_gastos,
      COUNT(*) as total_transacoes
    FROM transacoes
    WHERE usuario_telefone = ?
    AND criado_em >= date('now', 'start of month')
  `),
  getGastosPorCategoria: db.prepare(`
    SELECT categoria, SUM(valor) as total
    FROM transacoes
    WHERE usuario_telefone = ? AND tipo = 'gasto'
    AND criado_em >= date('now', 'start of month')
    GROUP BY categoria
    ORDER BY total DESC
  `),

  // Dashboard geral
  getAllTransacoes: db.prepare(`
    SELECT t.*, u.nome
    FROM transacoes t
    LEFT JOIN usuarios u ON t.usuario_telefone = u.telefone
    ORDER BY t.criado_em DESC
    LIMIT 100
  `),
  getAllUsuarios: db.prepare(`SELECT * FROM usuarios ORDER BY criado_em DESC`),
  getResumoGeral: db.prepare(`
    SELECT
      COUNT(DISTINCT usuario_telefone) as total_usuarios,
      SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END) as total_receitas,
      SUM(CASE WHEN tipo = 'gasto' THEN valor ELSE 0 END) as total_gastos,
      COUNT(*) as total_transacoes
    FROM transacoes
    WHERE criado_em >= date('now', 'start of month')
  `),
};

module.exports = { db, queries };
