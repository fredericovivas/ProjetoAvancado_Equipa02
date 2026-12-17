// Cursos: pedidos à API. Os campos da API (português) são convertidos em apiClient.js.
import { api, semTipo, mapCourse } from './apiClient.js';
import { API_TEM_TIPO } from '../config.js';

export const COURSE_TYPES = { licenciatura: 'Licenciatura', ctesp: 'CTeSP', curso: 'Curso' };

const toApi = (d) => ({ nome: d.name.trim(), descricao: d.description.trim(), capacidade: Number(d.capacity), ...(API_TEM_TIPO && { tipo: d.type }) });

export function validateCourse(data, enrolled = 0) {
  const errors = {};
  if (!data.name || !data.name.trim()) errors.name = 'Indique o nome do curso.';
  if (!semTipo() && !Object.hasOwn(COURSE_TYPES, data.type)) errors.type = 'Escolha o tipo de curso.';
  if (!data.description || !data.description.trim()) errors.description = 'Indique uma descrição.';
  const capacity = Number(data.capacity);
  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.capacity = 'A capacidade tem de ser um número inteiro maior que zero.';
  } else if (capacity < enrolled) {
    errors.capacity = `Já existem ${enrolled} inscritos. A capacidade não pode ser inferior.`;
  }
  return errors;
}

export async function listCourses() {
  return (await api('GET', '/cursos')).map(mapCourse);
}

export async function getCourse(id) {
  return mapCourse(await api('GET', `/cursos/${id}`));
}

export async function createCourse(data) {
  const errors = validateCourse(data);
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  return mapCourse(await api('POST', '/cursos', toApi(data)));
}

export async function updateCourse(id, data) {
  const current = await getCourse(id);
  const errors = validateCourse(data, current.enrolled);
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  return mapCourse(await api('PUT', `/cursos/${id}`, toApi(data)));
}