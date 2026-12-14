// Participantes simulados. Mais tarde: GET /users.
import { users, enrollments } from './mockData.js';

const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export function listParticipants() {
  const list = users
    .filter((u) => u.role === 'participant')
    .map((u) => ({ ...u, enrollmentCount: enrollments.filter((e) => e.userId === u.id).length }));
  return simulateLatency(list);
}

// Login simulado: só confere o email (a palavra-passe NÃO é verificada).
// Mais tarde: POST /auth/login, com a validação feita no servidor.
export function findUserByEmail(email) {
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return Promise.reject({ status: 401, errors: { _: 'Credenciais inválidas. Verifique o email e tente novamente.' } });
  return simulateLatency(user);
}