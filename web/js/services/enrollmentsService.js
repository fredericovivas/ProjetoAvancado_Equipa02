// Inscrições: pedidos à API. A API devolve inscrições "ativa" e "cancelada"; a web mostra só as ativas.
import { api } from './apiClient.js';
import { listCourses } from './coursesService.js';

const currentRole = () => { try { return JSON.parse(sessionStorage.getItem('session'))?.role; } catch { return null; } };

// Inscrições da API -> formato da web (o email vem da lista de participantes, se for administrador).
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

export async function listEnrollments({ courseId, userId } = {}) {
  if (courseId) return fromApi(await api('GET', `/cursos/${courseId}/inscricoes`));
  if (userId) return fromApi(await api('GET', `/participantes/${userId}/inscricoes`));
  const all = await Promise.all((await listCourses()).map((c) => api('GET', `/cursos/${c.id}/inscricoes`)));
  return fromApi(all.flat());
}

export const listEnrollmentsByCourse = (courseId) => listEnrollments({ courseId });

export async function listEnrollmentsByUser(userId) {
  if (currentRole() === 'participant') return fromApi(await api('GET', '/inscricoes/minhas'));
  return listEnrollments({ userId });
}

// Participante: inscreve-se a si próprio. Administrador: inscreve o participante indicado.
export async function createEnrollment(courseId, userId) {
  const body = currentRole() === 'admin' ? { cursoId: courseId, participanteId: userId } : { cursoId: courseId };
  await api('POST', '/inscricoes', body);
  return { ok: true };
}

export async function cancelEnrollment(enrollmentId) {
  await api('POST', `/inscricoes/${enrollmentId}/cancelar`);
  return { ok: true };
}