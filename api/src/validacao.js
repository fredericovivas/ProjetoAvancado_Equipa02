'use strict';
const { pedidoInvalido } = require('./erros');

function texto(valor, campo, max) {
  if (typeof valor !== 'string' || !valor.trim()) throw pedidoInvalido(`O campo "${campo}" é obrigatório.`);
  if (valor.trim().length > max) throw pedidoInvalido(`O campo "${campo}" excede ${max} caracteres.`);
  return valor.trim();
}

function inteiro(valor, campo, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isInteger(valor) || valor < 1 || valor > max) {
    throw pedidoInvalido(`O campo "${campo}" tem de ser um número inteiro positivo.`);
  }
  return valor;
}

function email(valor) {
  const e = texto(valor, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw pedidoInvalido('O email não é válido.');
  return e;
}

function novaPassword(valor) {
  if (typeof valor !== 'string' || valor.length < 8 || valor.length > 128) {
    throw pedidoInvalido('A palavra-passe tem de ter entre 8 e 128 caracteres.');
  }
  return valor;
}

module.exports = { texto, inteiro, email, novaPassword };
