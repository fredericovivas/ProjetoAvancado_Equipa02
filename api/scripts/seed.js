'use strict';
// Carrega dados de exemplo (cursos e participantes fictícios) para desenvolvimento e demonstração.
// A palavra-passe dos participantes vem de SEED_PASSWORD (não fica no repositório).
const fs = require('node:fs');
const path = require('node:path');
const { lerConfig } = require('../src/config');
const { abrirBaseDados, agora } = require('../src/db');
const { gerarHash } = require('../src/seguranca');
const v = require('../src/validacao');

(async () => {
  const password = v.novaPassword(process.env.SEED_PASSWORD);
  const dados = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados-exemplo.json'), 'utf8'));
  const db = abrirBaseDados(lerConfig().dbPath);
  let cursos = 0;
  let participantes = 0;

  for (const c of dados.cursos) {
    const nome = v.texto(c.nome, 'nome', 120);
    if (db.prepare('SELECT 1 FROM curso WHERE nome = ?').get(nome)) continue;
    db.prepare('INSERT INTO curso (nome, descricao, capacidade, data_criacao) VALUES (?, ?, ?, ?)')
      .run(nome, v.texto(c.descricao, 'descricao', 2000), v.inteiro(c.capacidade, 'capacidade', 100000), agora());
    cursos++;
  }

  for (const p of dados.participantes) {
    const email = v.email(p.email);
    if (db.prepare('SELECT 1 FROM utilizador WHERE email = ?').get(email)) continue;
    db.prepare(`INSERT INTO utilizador (nome, email, password_hash, perfil, data_criacao)
                VALUES (?, ?, ?, 'participante', ?)`)
      .run(v.texto(p.nome, 'nome', 120), email, await gerarHash(password), agora());
    participantes++;
  }

  db.close();
  console.log(`Dados de exemplo: ${cursos} cursos e ${participantes} participantes criados.`);
})().catch((erro) => { console.error(erro.message); process.exit(1); });