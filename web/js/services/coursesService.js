// Camada de dados. Por agora usa dados simulados em memória.
// Quando a API existir, só este ficheiro e os outros serviços mudam (fetch aos endpoints).
import { courses, enrollments } from './mockData.js';
import { api, useApi, semTipo, mapCourse } from './apiClient.js';
import { API_TEM_TIPO } from '../config.js';

export const COURSE_TYPES = { licenciatura: 'Licenciatura', ctesp: 'CTeSP', curso: 'Curso' };

let nextId = courses.length + 1;

const countEnrolled = (courseId) => enrollments.filter((e) => e.courseId === courseId).length;
const withStats = (c) => {
  const enrolled = countEnrolled(c.id);
  return { ...c, enrolled, vacancies: c.capacity - enrolled };
};
const toApi = (d) => ({ nome: d.name.trim(), descricao: d.description.trim(), capacidade: Number(d.capacity), ...(API_TEM_TIPO && { tipo: d.type }) });
const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export function validateCourse(data, enrolled = 0) {
  const errors = {};
  if (!data.name || !data.name.trim()) errors.name = 'Indique o nome do curso.';
  if (!Object.hasOwn(COURSE_TYPES, data.type)) errors.type = 'Escolha o tipo de curso.';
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
if (useApi()) return (await api('GET', '/cursos')).map(mapCourse);
  return simulateLatency(courses.map(withStats));
}

export async function getCourse(id) {
if (useApi()) return mapCourse(await api('GET', `/cursos/${id}`));
  const course = courses.find((c) => c.id === id);
  if (!course) return Promise.reject({ status: 404, errors: { _: 'Curso não encontrado.' } });
  return simulateLatency(withStats(course));
}

export async function createCourse(data) {
  const errors = validateCourse(data);
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  if (useApi()) return mapCourse(await api('POST', '/cursos', toApi(data)));
  const course = { id: nextId++, name: data.name.trim(), type: data.type, description: data.description.trim(), capacity: Number(data.capacity) };
  courses.push(course);
  return simulateLatency(withStats(course));
}

export async function updateCourse(id, data) {
if (useApi()) {
const current = await getCourse(id);
const errors = validateCourse(data, current.enrolled);
if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
return mapCourse(await api('PUT', `/cursos/${id}`, toApi(data)));
}
  const course = courses.find((c) => c.id === id);
  if (!course) return Promise.reject({ status: 404, errors: { _: 'Curso não encontrado.' } });
  const errors = validateCourse(data, countEnrolled(id));
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  Object.assign(course, { name: data.name.trim(), type: data.type, description: data.description.trim(), capacity: Number(data.capacity) });
  return simulateLatency(withStats(course));
}