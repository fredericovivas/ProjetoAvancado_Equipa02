'use strict';
const { lerConfig } = require('../src/config');
const { abrirBaseDados, agora } = require('../src/db');
const { gerarHash } = require('../src/seguranca');
const v = require('../src/validacao');

(async () => {
  const nome = v.texto(process.env.ADMIN_NOME, 'ADMIN_NOME', 120);
  const email = v.email(process.env.ADMIN_EMAIL);
  const password = v.novaPassword(process.env.ADMIN_PASSWORD);
  const db = abrirBaseDados(lerConfig().dbPath);
  if (db.prepare('SELECT 1 FROM utilizador WHERE email = ?').get(email)) {
    throw new Error('Já existe uma conta com este email.');
  }
  db.prepare(`INSERT INTO utilizador (nome, email, password_hash, perfil, data_criacao)
              VALUES (?, ?, ?, 'administrador', ?)`).run(nome, email, await gerarHash(password), agora());
  db.close();
  console.log(`Administrador criado: ${email}`);
})().catch((erro) => { console.error(erro.message); process.exit(1); });
