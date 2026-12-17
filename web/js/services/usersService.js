// Utilizadores: pedidos à API (login, participantes e registo).
import { api, mapRole } from './apiClient.js';

const toSession = (r) => ({ userId: null, name: r.nome, email: r.email, role: mapRole(r.perfil), token: r.token });

// A API não devolve o nº de inscrições por participante: conta-se com um pedido por participante.
export async function listParticipants() {
  return Promise.all((await api('GET', '/participantes')).map(async (p) => {
    const list = await api('GET', `/participantes/${p.id}/inscricoes`);
    return { id: p.id, name: p.nome, email: p.email, role: 'participant', enrollmentCount: list.filter((e) => e.estado === 'ativa').length };
  }));
}

// Devolve a sessão a guardar. A palavra-passe é verificada pela API (POST /auth/login).
export async function login(email, password) {
  return toSession(await api('POST', '/auth/login', { email, password }));
}

// Registo público: POST /auth/registo é uma PROPOSTA, ainda não existe na API (ver REGISTO_PUBLICO em config.js).
export async function registerUser(data) {
  if (data.confirm !== data.password) throw { status: 400, errors: { confirm: 'As palavras-passe não coincidem.' } };
  try {
    return toSession(await api('POST', '/auth/registo', { nome: data.name.trim(), email: data.email.trim(), password: data.password }));
  } catch (err) {
    if (err.status === 404) throw { status: 404, errors: { _: 'O registo de contas ainda não está disponível na API.' } };
    throw err;
  }
}