// Inscrições simuladas. Mais tarde: GET /courses/{id}/enrollments e DELETE /enrollments/{id}.
import { users, courses, enrollments } from './mockData.js';
import { api, useApi } from './apiClient.js';
import { listCourses } from './coursesService.js';

const currentRole = () => { try { return JSON.parse(sessionStorage.getItem('session'))?.role; } catch { return null; } };

// Inscrições da API -> formato da web (só as ativas; o email vem da lista de participantes, se for administrador).
async function fromApi(list) {
const [courseList, people] = await Promise.all([listCourses(), currentRole() === 'admin' ? api('GET', '/participantes') : []]);
const courseById = new Map(courseList.map((c) => [c.id, c]));
const emailById = new Map(people.map((p) => [p.id, p.email]));
return list.filter((e) => e.estado === 'ativa').map((e) => ({
id: e.id, courseId: e.cursoId, userId: e.participanteId, createdAt: e.data,
user: { id: e.participanteId, name: e.participanteNome, email: emailById.get(e.participanteId) ?? '' },
course: courseById.get(e.cursoId) ?? { id: e.cursoId, name: e.cursoNome, type: 'curso' },
}));
}

const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export function listEnrollmentsByCourse(courseId) {
  if (useApi()) return listEnrollments({ courseId });
  const list = enrollments
    .filter((e) => e.courseId === courseId)
    .map((e) => ({ ...e, user: users.find((u) => u.id === e.userId) }));
  return simulateLatency(list);
}

export async function cancelEnrollment(enrollmentId) {
if (useApi()) {
await api('POST', `/inscricoes/${enrollmentId}/cancelar`);
return { ok: true };
}

  const index = enrollments.findIndex((e) => e.id === enrollmentId);
  if (index === -1) return Promise.reject({ status: 404, errors: { _: 'Inscrição não encontrada.' } });
  enrollments.splice(index, 1);
  return simulateLatency({ ok: true });
}

// Mais tarde: GET /courses/{id}/enrollments (admin) ou filtros no servidor.
export async function listEnrollments({ courseId, userId } = {}) {
if (useApi()) {
if (courseId) return fromApi(await api('GET', `/cursos/${courseId}/inscricoes`));
if (userId) return fromApi(await api('GET', `/participantes/${userId}/inscricoes`));
const all = await Promise.all((await listCourses()).map((c) => api('GET', `/cursos/${c.id}/inscricoes`)));
return fromApi(all.flat());
}
  const list = enrollments
    .filter((e) => (!courseId || e.courseId === courseId) && (!userId || e.userId === userId))
    .map((e) => ({ ...e, user: users.find((u) => u.id === e.userId), course: courses.find((c) => c.id === e.courseId) }));
  return simulateLatency(list);
}

// Mais tarde: GET /me/enrollments.
export async function listEnrollmentsByUser(userId) {
if (useApi() && currentRole() === 'participant') return fromApi(await api('GET', '/inscricoes/minhas'));
  return listEnrollments({ userId });
}

// Candidatura/inscrição do participante. Mais tarde: POST /courses/{id}/enrollments.
export async function createEnrollment(courseId, userId) {
if (useApi()) {
const body = currentRole() === 'admin' ? { cursoId: courseId, participanteId: userId } : { cursoId: courseId };
await api('POST', '/inscricoes', body);
return { ok: true };
}
  const course = courses.find((c) => c.id === courseId);
  if (!course) return Promise.reject({ status: 404, errors: { _: 'Curso não encontrado.' } });
  if (enrollments.some((e) => e.courseId === courseId && e.userId === userId)) {
    return Promise.reject({ status: 409, errors: { _: 'Já se candidatou a este curso.' } });
  }
  if (enrollments.filter((e) => e.courseId === courseId).length >= course.capacity) {
    return Promise.reject({ status: 409, errors: { _: 'Este curso já não tem vagas.' } });
  }
  const enrollment = { id: Math.max(0, ...enrollments.map((e) => e.id)) + 1, courseId, userId, createdAt: new Date().toISOString() };
  enrollments.push(enrollment);
  return simulateLatency(enrollment);
}