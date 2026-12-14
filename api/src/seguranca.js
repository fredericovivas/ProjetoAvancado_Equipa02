'use strict';
const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
// Parâmetros recomendados pela OWASP para scrypt (N=2^17, r=8, p=1)
const PARAMS = { N: 2 ** 17, r: 8, p: 1 };
const COMPRIMENTO = 32;
const opcoes = (p) => ({ ...p, maxmem: 256 * p.N * p.r });

async function gerarHash(password) {
  const salt = crypto.randomBytes(16);
  const chave = await scrypt(password, salt, COMPRIMENTO, opcoes(PARAMS));
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), chave.toString('base64')].join('$');
}

async function verificarPassword(password, guardado) {
  const [, N, r, p, salt, chave] = guardado.split('$');
  const esperado = Buffer.from(chave, 'base64');
  const obtido = await scrypt(password, Buffer.from(salt, 'base64'), esperado.length,
    opcoes({ N: Number(N), r: Number(r), p: Number(p) }));
  return crypto.timingSafeEqual(obtido, esperado);
}

const novoToken = () => crypto.randomBytes(32).toString('base64url');
// Na base de dados guarda-se só o SHA-256 do token (o token é aleatório, não precisa de salt)
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = { gerarHash, verificarPassword, novoToken, hashToken };
