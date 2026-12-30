// Cliente HTTP da API. Traduz os dados da API (português) para o formato que as páginas já usam.
import { API_URL, API_TEM_TIPO } from '../config.js';

export const semTipo = () => !API_TEM_TIPO;
export const mapRole = (perfil) => (perfil === 'administrador' ? 'admin' : 'participant');

export const mapCourse = (c) => ({
  id: c.id, name: c.nome, description: c.descricao, capacity: c.capacidade,
  vacancies: c.vagas, enrolled: c.capacidade - c.vagas, type: API_TEM_TIPO ? c.tipo : 'curso',
});

const FIELDS = { nome: 'name', descricao: 'description', capacidade: 'capacity', email: 'email', password: 'password' };

// API: { mensagem, codigo? }  ->  web: { status, errors: { _: mensagem, campo: mensagem } }
function toWebError(status, body) {
  const message = body?.mensagem || 'Não foi possível concluir o pedido. Tente novamente.';
  const errors = { _: message };
  const field = /campo "(\w+)"/.exec(message)?.[1];
  if (FIELDS[field]) errors[FIELDS[field]] = message;
  else if (/email/i.test(message)) errors.email = message;
  else if (/palavra-passe/i.test(message)) errors.password = message;
  if (body?.codigo === 'EMAIL_DUPLICADO') errors.email = message;
  if (body?.codigo === 'CAPACIDADE_INSUFICIENTE') errors.capacity = message;
  return { status, errors };
}

export async function api(method, path, body) {
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem('session')); } catch { /* sem sessão */ }
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(session?.token && { Authorization: `Bearer ${session.token}` }) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
  } catch (erro) {
    const message = erro.name === 'TimeoutError'
      ? 'O servidor demorou demasiado a responder. Tente novamente.'
      : 'Sem ligação ao servidor. Verifique a rede e tente novamente.';
    throw { status: 0, errors: { _: message } };
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && session && path !== '/auth/login') { // token expirado ou inválido
      sessionStorage.removeItem('session');
      window.location.replace('index.html');
    }
    throw toWebError(response.status, data);
  }
  return data;
}

export async function logoutRemote() {
  try { await api('POST', '/auth/logout'); } catch { /* a sessão já não era válida */ }
}