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

export function validateRegistration(data) {
  const errors = {};
  if (!data.name || !data.name.trim()) errors.name = 'Indique o seu nome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '')) errors.email = 'Indique um email válido.';
  else if (users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase())) errors.email = 'Já existe uma conta com este email.';
  if (!data.password || data.password.length < 8) errors.password = 'A palavra-passe deve ter pelo menos 8 caracteres.';
  if (data.confirm !== data.password) errors.confirm = 'As palavras-passe não coincidem.';
  return errors;
}

// Criar conta simulada (perfil participante). Mais tarde: POST /auth/register.
export function registerUser(data) {
  const errors = validateRegistration(data);
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  const user = { id: Math.max(...users.map((u) => u.id)) + 1, name: data.name.trim(), email: data.email.trim(), role: 'participant' };
  users.push(user);
  return simulateLatency(user);
}