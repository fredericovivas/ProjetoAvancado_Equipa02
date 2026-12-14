'use strict';
const { gerarHash, verificarPassword, novoToken, hashToken } = require('../seguranca');
const { naoAutenticado, pedidoInvalido } = require('../erros');

module.exports = function rotasAuth(rota, { db, config }) {
  // Usado quando o email não existe, para o tempo de resposta não o revelar
  const hashFicticio = gerarHash(novoToken());

  rota('POST', '/auth/login', 'publico', async ({ corpo }) => {
    const { email, password } = corpo;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password
        || password.length > 128) {
      throw pedidoInvalido('Indique o email e a palavra-passe.');
    }
    const u = db.prepare('SELECT * FROM utilizador WHERE email = ?').get(email.trim());
    const correta = await verificarPassword(password, u ? u.password_hash : await hashFicticio);
    if (!u || !correta) throw naoAutenticado('Credenciais inválidas.');

    const token = novoToken();
    db.prepare('DELETE FROM sessao WHERE expira_em <= ?').run(Date.now());
    db.prepare('INSERT INTO sessao (token_hash, id_utilizador, expira_em) VALUES (?, ?, ?)')
      .run(hashToken(token), u.id_utilizador, Date.now() + config.tokenTtlMin * 60000);
    return [200, { nome: u.nome, email: u.email, perfil: u.perfil, token }];
  });

  rota('POST', '/auth/logout', 'autenticado', ({ utilizador }) => {
    db.prepare('DELETE FROM sessao WHERE token_hash = ?').run(utilizador.tokenHash);
    return [204];
  });
};
