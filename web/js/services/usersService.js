// Participantes simulados. Mais tarde: GET /users.
import { users, enrollments } from './mockData.js';
import { api, useApi, mapRole } from './apiClient.js';

const simulateLatency = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 150));

export async function listParticipants() {
if (useApi()) { // a API não devolve o nº de inscrições: conta-se por participante
return Promise.all((await api('GET', '/participantes')).map(async (p) => {
const list = await api('GET', `/participantes/${p.id}/inscricoes`);
return { id: p.id, name: p.nome, email: p.email, role: 'participant', enrollmentCount: list.filter((e) => e.estado === 'ativa').length };
}));
}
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
export async function registerUser(data) {
if (useApi()) return registerViaApi(data);
  const errors = validateRegistration(data);
  if (Object.keys(errors).length) return Promise.reject({ status: 400, errors });
  const user = { id: Math.max(...users.map((u) => u.id)) + 1, name: data.name.trim(), email: data.email.trim(), role: 'participant' };
  users.push(user);
return simulateLatency({ userId: user.id, name: user.name, email: user.email, role: user.role });
}


const toSession = (r) => ({ userId: null, name: r.nome, email: r.email, role: mapRole(r.perfil), token: r.token });

// Registo público: POST /auth/registo é uma PROPOSTA, ainda não existe na API.
async function registerViaApi(data) {
  if (data.confirm !== data.password) throw { status: 400, errors: { confirm: 'As palavras-passe não coincidem.' } };
  try {
    return toSession(await api('POST', '/auth/registo', { nome: data.name.trim(), email: data.email.trim(), password: data.password }));
  } catch (err) {
    if (err.status === 404) throw { status: 404, errors: { _: 'O registo de contas ainda não está disponível na API.' } };
    throw err;
  }
}

// Devolve a sessão a guardar. Na API: POST /auth/login (a palavra-passe é verificada no servidor).
export async function login(email, password) {
  if (useApi()) return toSession(await api('POST', '/auth/login', { email, password }));
  const user = await findUserByEmail(email);
  return { userId: user.id, name: user.name, email: user.email, role: user.role };
}