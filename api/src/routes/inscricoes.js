'use strict';
const { transacao, agora } = require('../db');
const { naoEncontrado, semPermissao, conflito } = require('../erros');
const { obterCurso } = require('./cursos');
const v = require('../validacao');

const SELECT = `
  SELECT i.id_inscricao AS id, i.id_curso AS cursoId, c.nome AS cursoNome,
         i.estado, i.data_inscricao AS data,
         u.id_utilizador AS participanteId, u.nome AS participanteNome
  FROM inscricao i
  JOIN curso c ON c.id_curso = i.id_curso
  JOIN utilizador u ON u.id_utilizador = i.id_utilizador`;

function listar(db, coluna, valor) {
  return db.prepare(`${SELECT} WHERE ${coluna} = ? ORDER BY i.data_inscricao DESC, i.id_inscricao DESC`)
    .all(valor);
}

function exigirParticipante(db, id) {
  const p = db.prepare(`SELECT id_utilizador AS id, nome, email FROM utilizador
                        WHERE id_utilizador = ? AND perfil = 'participante'`).get(id);
  if (!p) throw naoEncontrado('Participante não encontrado.');
  return p;
}

function rotasInscricoes(rota, { db }) {
  rota('GET', '/inscricoes/minhas', 'participante', ({ utilizador }) =>
    [200, listar(db, 'i.id_utilizador', utilizador.id)]);

  rota('GET', '/cursos/:id/inscricoes', 'administrador', ({ params }) => {
    obterCurso(db, params.id);
    return [200, listar(db, 'i.id_curso', params.id)];
  });

  rota('GET', '/participantes/:id/inscricoes', 'administrador', ({ params }) => {
    exigirParticipante(db, params.id);
    return [200, listar(db, 'i.id_utilizador', params.id)];
  });

  rota('POST', '/inscricoes', 'autenticado', ({ corpo, utilizador }) => {
    const cursoId = v.inteiro(corpo.cursoId, 'cursoId');
    let participanteId = utilizador.id;
    if (utilizador.perfil === 'administrador') {
      participanteId = v.inteiro(corpo.participanteId, 'participanteId');
    } else if (corpo.participanteId !== undefined && corpo.participanteId !== utilizador.id) {
      throw semPermissao();
    }

    return [201, transacao(db, () => {
      exigirParticipante(db, participanteId);
      const curso = obterCurso(db, cursoId);
      const repetida = db.prepare(`SELECT 1 FROM inscricao
        WHERE id_utilizador = ? AND id_curso = ? AND estado = 'ativa'`).get(participanteId, cursoId);
      if (repetida) throw conflito('INSCRICAO_DUPLICADA', 'Já existe uma inscrição ativa neste curso.');
      if (curso.vagas <= 0) throw conflito('SEM_VAGAS', 'Este curso não tem vagas.');
      const { lastInsertRowid } = db.prepare(`INSERT INTO inscricao
        (id_utilizador, id_curso, estado, data_inscricao) VALUES (?, ?, 'ativa', ?)`)
        .run(participanteId, cursoId, agora());
      return db.prepare(`${SELECT} WHERE i.id_inscricao = ?`).get(Number(lastInsertRowid));
    })];
  });

  rota('POST', '/inscricoes/:id/cancelar', 'autenticado', ({ params, utilizador }) => {
    const i = db.prepare('SELECT id_utilizador, estado FROM inscricao WHERE id_inscricao = ?').get(params.id);
    // 404 também para inscrições alheias, para não revelar que existem
    if (!i || (utilizador.perfil !== 'administrador' && i.id_utilizador !== utilizador.id)) {
      throw naoEncontrado('Inscrição não encontrada.');
    }
    // Repetir o cancelamento não tem efeito e mantém a data original
    db.prepare(`UPDATE inscricao SET estado = 'cancelada', data_cancelamento = ?
                WHERE id_inscricao = ? AND estado = 'ativa'`).run(agora(), params.id);
    return [204];
  });
}

module.exports = { rotasInscricoes, exigirParticipante };
