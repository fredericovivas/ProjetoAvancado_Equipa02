'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS utilizador (
  id_utilizador INTEGER PRIMARY KEY AUTOINCREMENT,
  nome          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  perfil        TEXT NOT NULL CHECK (perfil IN ('administrador','participante')),
  data_criacao  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS curso (
  id_curso     INTEGER PRIMARY KEY AUTOINCREMENT,
  nome         TEXT NOT NULL,
  descricao    TEXT NOT NULL,
  capacidade   INTEGER NOT NULL CHECK (capacidade > 0),
  data_criacao TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS inscricao (
  id_inscricao      INTEGER PRIMARY KEY AUTOINCREMENT,
  id_utilizador     INTEGER NOT NULL REFERENCES utilizador(id_utilizador),
  id_curso          INTEGER NOT NULL REFERENCES curso(id_curso),
  estado            TEXT NOT NULL CHECK (estado IN ('ativa','cancelada')),
  data_inscricao    TEXT NOT NULL,
  data_cancelamento TEXT
);
-- Uma só inscrição ativa por participante e curso (RF13)
CREATE UNIQUE INDEX IF NOT EXISTS ux_inscricao_ativa
  ON inscricao (id_utilizador, id_curso) WHERE estado = 'ativa';
CREATE INDEX IF NOT EXISTS ix_inscricao_curso ON inscricao (id_curso, estado);
-- Defesa em profundidade: a base recusa inscrições ativas acima da capacidade (RF14)
CREATE TRIGGER IF NOT EXISTS tg_inscricao_capacidade
BEFORE INSERT ON inscricao
WHEN NEW.estado = 'ativa'
 AND (SELECT COUNT(*) FROM inscricao WHERE id_curso = NEW.id_curso AND estado = 'ativa')
     >= (SELECT capacidade FROM curso WHERE id_curso = NEW.id_curso)
BEGIN
  SELECT RAISE(ABORT, 'SEM_VAGAS');
END;	
CREATE TABLE IF NOT EXISTS sessao (
  token_hash    TEXT PRIMARY KEY,
  id_utilizador INTEGER NOT NULL REFERENCES utilizador(id_utilizador) ON DELETE CASCADE,
  expira_em     INTEGER NOT NULL
);
`;

function abrirBaseDados(caminho) {
  if (caminho !== ':memory:') fs.mkdirSync(path.dirname(caminho), { recursive: true });
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  db.exec(ESQUEMA);
  return db;
}

// BEGIN IMMEDIATE reserva a escrita antes de ler: verificar e gravar fica indivisível.
function transacao(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const resultado = fn();
    db.exec('COMMIT');
    return resultado;
  } catch (erro) {
    db.exec('ROLLBACK');
    throw erro;
  }
}

const agora = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

module.exports = { abrirBaseDados, transacao, agora };
