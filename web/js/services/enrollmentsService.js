// Inscrições simuladas. Mais tarde: GET /courses/{id}/enrollments e DELETE /enrollments/{id}.
import { users, courses, enrollments } from './mockData.js';

const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export function listEnrollmentsByCourse(courseId) {
  const list = enrollments
    .filter((e) => e.courseId === courseId)
    .map((e) => ({ ...e, user: users.find((u) => u.id === e.userId) }));
  return simulateLatency(list);
}

export function cancelEnrollment(enrollmentId) {
  const index = enrollments.findIndex((e) => e.id === enrollmentId);
  if (index === -1) return Promise.reject({ status: 404, errors: { _: 'Inscrição não encontrada.' } });
  enrollments.splice(index, 1);
  return simulateLatency({ ok: true });
}

// Mais tarde: GET /courses/{id}/enrollments (admin) ou filtros no servidor.
export function listEnrollments({ courseId, userId } = {}) {
  const list = enrollments
    .filter((e) => (!courseId || e.courseId === courseId) && (!userId || e.userId === userId))
    .map((e) => ({ ...e, user: users.find((u) => u.id === e.userId), course: courses.find((c) => c.id === e.courseId) }));
  return simulateLatency(list);
}

// Mais tarde: GET /me/enrollments.
export function listEnrollmentsByUser(userId) {
  return listEnrollments({ userId });
}