'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { abrirBaseDados, agora } = require('../src/db');
const { criarApp } = require('../src/app');
const { gerarHash } = require('../src/seguranca');

const PASSWORD = 'palavra-passe-de-teste';
let db, servidor, base, admin, ana, rui, idAna, idRui, curso, inscricao;

async function pedir(metodo, caminho, { token, corpo, bruto } = {}) {
  const r = await fetch(base + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: bruto ?? (corpo && JSON.stringify(corpo)),
  });
  const texto = await r.text();
  return { status: r.status, dados: texto ? JSON.parse(texto) : undefined };
}
const entrar = async (email) =>
  (await pedir('POST', '/auth/login', { corpo: { email, password: PASSWORD } })).dados.token;
const novoParticipante = (nome) => pedir('POST', '/participantes',
  { token: admin, corpo: { nome, email: `${nome}@exemplo.pt`, password: PASSWORD } });
const novoCurso = async (capacidade) => (await pedir('POST', '/cursos',
  { token: admin, corpo: { nome: 'Redes', descricao: 'Introdução', capacidade } })).dados;

before(async () => {
  db = abrirBaseDados(':memory:');
  db.prepare(`INSERT INTO utilizador (nome, email, password_hash, perfil, data_criacao)
    VALUES ('Admin', 'admin@exemplo.pt', ?, 'administrador', ?)`).run(await gerarHash(PASSWORD), agora());
  servidor = http.createServer(criarApp({ db, config: { tokenTtlMin: 60, corsOrigin: '' } }));
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${servidor.address().port}`;
  admin = await entrar('admin@exemplo.pt');
  idAna = (await novoParticipante('ana')).dados.id;
  idRui = (await novoParticipante('rui')).dados.id;
  ana = await entrar('ana@exemplo.pt');
  rui = await entrar('rui@exemplo.pt');
});
after(() => { servidor.close(); db.close(); });

test('login: resposta, erros 400 e 401', async () => {
  const ok = await pedir('POST', '/auth/login', { corpo: { email: 'ANA@exemplo.pt', password: PASSWORD } });
  assert.equal(ok.status, 200);
  assert.deepEqual(Object.keys(ok.dados).sort(), ['email', 'nome', 'perfil', 'token']);
  for (const corpo of [{ email: 'ana@exemplo.pt', password: 'errada123' }, { email: 'x@exemplo.pt', password: PASSWORD }]) {
    assert.equal((await pedir('POST', '/auth/login', { corpo })).status, 401);
  }
  assert.equal((await pedir('POST', '/auth/login', { corpo: { email: 'ana@exemplo.pt' } })).status, 400);
  for (const bruto of ['{mal', '[]', 'null', 'x'.repeat(20000)]) {
    assert.equal((await pedir('POST', '/auth/login', { bruto })).status, 400);
  }
});

test('palavras-passe e tokens não ficam em texto simples', () => {
  const hashes = db.prepare('SELECT password_hash h FROM utilizador').all();
  assert.ok(hashes.every(({ h }) => h.startsWith('scrypt$') && !h.includes(PASSWORD)));
  assert.equal(new Set(hashes.map(({ h }) => h)).size, hashes.length);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM sessao WHERE token_hash = ?').get(ana).n, 0);
});

test('acesso: 401 sem sessão, 403 sem perfil', async () => {
  assert.equal((await pedir('GET', '/cursos')).status, 401);
  assert.equal((await pedir('GET', '/cursos', { token: 'falso' })).status, 401);
  for (const [m, c] of [['POST', '/cursos'], ['PUT', '/cursos/1'], ['GET', '/participantes'],
    ['POST', '/participantes'], ['GET', '/participantes/1'], ['GET', '/cursos/1/inscricoes'],
    ['GET', `/participantes/${idRui}/inscricoes`]]) {
    assert.equal((await pedir(m, c, { token: ana, corpo: m === 'GET' ? undefined : {} })).status, 403, `${m} ${c}`);
  }
  assert.equal((await pedir('GET', '/inscricoes/minhas', { token: admin })).status, 403);
});

test('cursos: criar, consultar, editar e validar', async () => {
  curso = await novoCurso(1);
  assert.deepEqual(curso, { id: curso.id, nome: 'Redes', descricao: 'Introdução', capacidade: 1, vagas: 1 });
  assert.deepEqual((await pedir('GET', `/cursos/${curso.id}`, { token: ana })).dados, curso);
  assert.equal((await pedir('GET', '/cursos', { token: ana })).dados.length, 1);
  for (const c of ['/cursos/999', '/cursos/abc', '/nada']) {
    assert.equal((await pedir('GET', c, { token: ana })).status, 404);
  }
  for (const capacidade of [0, -1, 1.5, '3']) {
    const r = await pedir('POST', '/cursos', { token: admin, corpo: { nome: 'a', descricao: 'b', capacidade } });
    assert.equal(r.status, 400);
  }
  const r = await pedir('PUT', `/cursos/${curso.id}`,
    { token: admin, corpo: { nome: 'Redes I', descricao: 'Nova', capacidade: 1 } });
  assert.equal(r.dados.nome, 'Redes I');
});

test('inscrições: criar, duplicada, sem vagas', async () => {
  const r = await pedir('POST', '/inscricoes', { token: ana, corpo: { cursoId: curso.id } });
  assert.equal(r.status, 201);
  inscricao = r.dados;
  assert.equal(inscricao.estado, 'ativa');
  assert.match(inscricao.data, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  const dup = await pedir('POST', '/inscricoes', { token: ana, corpo: { cursoId: curso.id } });
  assert.deepEqual([dup.status, dup.dados.codigo], [409, 'INSCRICAO_DUPLICADA']);
  const cheio = await pedir('POST', '/inscricoes', { token: rui, corpo: { cursoId: curso.id } });
  assert.deepEqual([cheio.status, cheio.dados.codigo], [409, 'SEM_VAGAS']);
  assert.equal((await pedir('POST', '/inscricoes', { token: ana, corpo: { cursoId: 999 } })).status, 404);
  assert.equal((await pedir('POST', '/inscricoes', { token: ana, corpo: {} })).status, 400);
  const alheia = await pedir('POST', '/inscricoes', { token: ana, corpo: { cursoId: curso.id, participanteId: idRui } });
  assert.equal(alheia.status, 403);
});

test('cancelar: só as próprias, liberta a vaga, permite reinscrição', async () => {
  const caminho = `/inscricoes/${inscricao.id}/cancelar`;
  assert.equal((await pedir('POST', caminho, { token: rui })).status, 404);
  assert.equal((await pedir('GET', '/inscricoes/minhas', { token: rui })).dados.length, 0);
  assert.equal((await pedir('POST', caminho, { token: ana })).status, 204);
  assert.equal((await pedir('POST', caminho, { token: ana })).status, 204);
  assert.equal((await pedir('GET', `/cursos/${curso.id}`, { token: ana })).dados.vagas, 1);
  assert.equal((await pedir('POST', '/inscricoes', { token: ana, corpo: { cursoId: curso.id } })).status, 201);
  const minhas = (await pedir('GET', '/inscricoes/minhas', { token: ana })).dados;
  assert.deepEqual(minhas.map((i) => i.estado).sort(), ['ativa', 'cancelada']);
});

test('administrador: inscrever, consultar e cancelar em nome de participantes', async () => {
  const c = await novoCurso(2);
  const r = await pedir('POST', '/inscricoes', { token: admin, corpo: { cursoId: c.id, participanteId: idRui } });
  assert.equal(r.status, 201);
  await pedir('POST', '/inscricoes', { token: admin, corpo: { cursoId: c.id, participanteId: idAna } });
  const menor = await pedir('PUT', `/cursos/${c.id}`, { token: admin, corpo: { nome: 'a', descricao: 'b', capacidade: 1 } });
  assert.deepEqual([menor.status, menor.dados.codigo], [409, 'CAPACIDADE_INSUFICIENTE']);
  assert.equal((await pedir('GET', `/cursos/${c.id}/inscricoes`, { token: admin })).dados.length, 2);
  assert.ok((await pedir('GET', `/participantes/${idRui}/inscricoes`, { token: admin })).dados.length >= 1);
  assert.equal((await pedir('POST', `/inscricoes/${r.dados.id}/cancelar`, { token: admin })).status, 204);
  assert.equal((await pedir('POST', '/inscricoes', { token: admin, corpo: { cursoId: c.id } })).status, 400);
  const rep = await novoParticipante('ana');
  assert.deepEqual([rep.status, rep.dados.codigo], [409, 'EMAIL_DUPLICADO']);
});

test('concorrência: 20 pedidos simultâneos para 3 vagas', async () => {
  const c = await novoCurso(3);
  const ids = [];
  for (let n = 0; n < 20; n++) ids.push((await novoParticipante(`p${n}`)).dados.id);
  const tokens = await Promise.all(ids.map((_, n) => entrar(`p${n}@exemplo.pt`)));
  const r = await Promise.all(tokens.map((token) => pedir('POST', '/inscricoes', { token, corpo: { cursoId: c.id } })));
  assert.equal(r.filter((x) => x.status === 201).length, 3);
  assert.equal(r.filter((x) => x.dados.codigo === 'SEM_VAGAS').length, 17);
});

test('logout e expiração invalidam o token', async () => {
  assert.equal((await pedir('POST', '/auth/logout', { token: rui })).status, 204);
  assert.equal((await pedir('GET', '/cursos', { token: rui })).status, 401);
  db.exec('UPDATE sessao SET expira_em = 0');
  assert.equal((await pedir('GET', '/cursos', { token: ana })).status, 401);
});
