'use strict';
// Verifica uma base de dados (ou uma cópia): integridade, chaves estrangeiras e contagens.
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const ficheiro = process.argv[2];
if (!ficheiro || !fs.existsSync(ficheiro)) {
  console.error('Uso: npm run verificar-copia -- <caminho-do-ficheiro.db>');
  process.exit(1);
}
const db = new DatabaseSync(ficheiro);
const integridade = db.prepare('PRAGMA integrity_check').all().map((linha) => linha.integrity_check);
const violacoes = db.prepare('PRAGMA foreign_key_check').all().length;
const contar = (sql) => db.prepare(sql).get().n;
const resultado = {
  ficheiro,
  integridade,
  violacoesChavesEstrangeiras: violacoes,
  utilizadores: contar('SELECT COUNT(*) AS n FROM utilizador'),
  cursos: contar('SELECT COUNT(*) AS n FROM curso'),
  inscricoes: contar('SELECT COUNT(*) AS n FROM inscricao'),
  inscricoesAtivas: contar("SELECT COUNT(*) AS n FROM inscricao WHERE estado = 'ativa'"),
};
db.close();
console.log(JSON.stringify(resultado, null, 2));
if (integridade.length !== 1 || integridade[0] !== 'ok' || violacoes > 0) process.exit(2);