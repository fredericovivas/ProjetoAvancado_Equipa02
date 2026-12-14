'use strict';
const { transacao, agora } = require('../db');
const { naoEncontrado, conflito } = require('../erros');
const v = require('../validacao');

const SELECT = `
  SELECT c.id_curso AS id, c.nome, c.descricao, c.capacidade,
         c.capacidade - COUNT(i.id_inscricao) AS vagas
  FROM curso c
  LEFT JOIN inscricao i ON i.id_curso = c.id_curso AND i.estado = 'ativa'`;

function obterCurso(db, id) {
  const curso = db.prepare(`${SELECT} WHERE c.id_curso = ? GROUP BY c.id_curso`).get(id);
  if (!curso) throw naoEncontrado('Curso não encontrado.');
  return curso;
}

const dadosCurso = (corpo) => ({
  nome: v.texto(corpo.nome, 'nome', 120),
  descricao: v.texto(corpo.descricao, 'descricao', 2000),
  capacidade: v.inteiro(corpo.capacidade, 'capacidade', 100000),
});

function rotasCursos(rota, { db }) {
  rota('GET', '/cursos', 'autenticado', () =>
    [200, db.prepare(`${SELECT} GROUP BY c.id_curso ORDER BY c.nome, c.id_curso`).all()]);

  rota('GET', '/cursos/:id', 'autenticado', ({ params }) => [200, obterCurso(db, params.id)]);

  rota('POST', '/cursos', 'administrador', ({ corpo }) => {
    const c = dadosCurso(corpo);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO curso (nome, descricao, capacidade, data_criacao) VALUES (?, ?, ?, ?)')
      .run(c.nome, c.descricao, c.capacidade, agora());
    return [201, obterCurso(db, Number(lastInsertRowid))];
  });

  rota('PUT', '/cursos/:id', 'administrador', ({ params, corpo }) => {
    const c = dadosCurso(corpo);
    return [200, transacao(db, () => {
      const atual = obterCurso(db, params.id);
      const ativas = atual.capacidade - atual.vagas;
      if (c.capacidade < ativas) {
        throw conflito('CAPACIDADE_INSUFICIENTE',
          `O curso tem ${ativas} inscrições ativas; a capacidade não pode ser inferior.`);
      }
      db.prepare('UPDATE curso SET nome = ?, descricao = ?, capacidade = ? WHERE id_curso = ?')
        .run(c.nome, c.descricao, c.capacidade, params.id);
      return obterCurso(db, params.id);
    })];
  });
}

module.exports = { rotasCursos, obterCurso };
