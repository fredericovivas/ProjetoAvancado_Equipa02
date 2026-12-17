'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { lerConfig } = require('../src/config');

const { dbPath: origem, backupDir } = lerConfig();
if (!fs.existsSync(origem)) {
  console.error(`Base de dados não encontrada: ${origem}`);
  process.exit(1);
}
fs.mkdirSync(backupDir, { recursive: true });
const destino = path.join(backupDir, `cursos-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
const db = new DatabaseSync(origem);
// VACUUM INTO produz uma cópia consistente mesmo com a API em execução
db.prepare('VACUUM INTO ?').run(destino);
db.close();
console.log(`Cópia criada: ${destino}`);
