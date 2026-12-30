import { test } from 'node:test';
import assert from 'node:assert/strict';
import { api, mapCourse } from '../js/services/apiClient.js';

globalThis.sessionStorage = { getItem: () => null };

test('calcula os inscritos a partir das vagas', () => {
  assert.equal(mapCourse({ capacidade: 20, vagas: 5 }).enrolled, 15);
});

for (const [name, texto] of [['TimeoutError', /demorou/], ['TypeError', /Sem ligação/]]) {
  test(`mensagem para ${name}`, async () => {
    globalThis.fetch = async () => { throw Object.assign(new Error(), { name }); };
    await assert.rejects(api('GET', '/cursos'), (e) => texto.test(e.errors._));
  });
}
