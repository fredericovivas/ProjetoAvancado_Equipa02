'use strict';
const { agora } = require('../db');
const { gerarHash } = require('../seguranca');
const { conflito } = require('../erros');
const { exigirParticipante } = require('./inscricoes');
const v = require('../validacao');

module.exports = function rotasParticipantes(rota, { db }) {
  rota('GET', '/participantes', 'administrador', () =>
    [200, db.prepare(`SELECT id_utilizador AS id, nome, email FROM utilizador
                      WHERE perfil = 'participante' ORDER BY nome, id_utilizador`).all()]);

  rota('GET', '/participantes/:id', 'administrador', ({ params }) =>
    [200, exigirParticipante(db, params.id)]);

  rota('POST', '/participantes', 'administrador', async ({ corpo }) => {
    const nome = v.texto(corpo.nome, 'nome', 120);
    const email = v.email(corpo.email);
    const hash = await gerarHash(v.novaPassword(corpo.password));
    try {
      const { lastInsertRowid } = db.prepare(`INSERT INTO utilizador
        (nome, email, password_hash, perfil, data_criacao) VALUES (?, ?, ?, 'participante', ?)`)
        .run(nome, email, hash, agora());
      return [201, { id: Number(lastInsertRowid), nome, email }];
    } catch (erro) {
      if (/UNIQUE/.test(erro.message)) throw conflito('EMAIL_DUPLICADO', 'Já existe uma conta com este email.');
      throw erro;
    }
  });
};
