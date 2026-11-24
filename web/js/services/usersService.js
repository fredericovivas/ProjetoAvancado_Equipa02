// Participantes simulados. Mais tarde: GET /users.
import { users, enrollments } from './mockData.js';

const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export function listParticipants() {
  const list = users
    .filter((u) => u.role === 'participant')
    .map((u) => ({ ...u, enrollmentCount: enrollments.filter((e) => e.userId === u.id).length }));
  return simulateLatency(list);
}
