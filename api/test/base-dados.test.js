'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abrirBaseDados, agora } = require('../src/db');

function preparar(capacidade) {
  const db = abrirBaseDados(':memory:');
  for (const nome of ['a', 'b']) {
    db.prepare(`INSERT INTO utilizador (nome, email, password_hash, perfil, data_criacao)
                VALUES (?, ?, 'scrypt$teste', 'participante', ?)`).run(nome, `${nome}@exemplo.pt`, agora());
  }
  db.prepare('INSERT INTO curso (nome, descricao, capacidade, data_criacao) VALUES (?, ?, ?, ?)')
    .run('Curso', 'Descrição', capacidade, agora());
  return db;
}

const inscrever = (db, utilizador) => db.prepare(`INSERT INTO inscricao
  (id_utilizador, id_curso, estado, data_inscricao) VALUES (?, 1, 'ativa', ?)`).run(utilizador, agora());

test('a base recusa uma segunda inscrição ativa do mesmo participante no mesmo curso', () => {
  const db = preparar(5);
  inscrever(db, 1);
  assert.throws(() => inscrever(db, 1), /UNIQUE/);
  db.close();
});

test('a base recusa inscrições ativas acima da capacidade', () => {
  const db = preparar(1);
  inscrever(db, 1);
  assert.throws(() => inscrever(db, 2), /SEM_VAGAS/);
  db.close();
});

test('depois de cancelar, a base aceita nova inscrição ativa', () => {
  const db = preparar(1);
  inscrever(db, 1);
  db.prepare("UPDATE inscricao SET estado = 'cancelada' WHERE id_utilizador = 1").run();
  assert.doesNotThrow(() => inscrever(db, 1));
  db.close();
});