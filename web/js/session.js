// Sessão simulada e proteção das páginas por perfil.
// Mais tarde: validar o token da API e chamar POST /auth/logout.
import { enhanceLayout } from './ui.js';
import { logoutRemote } from './services/apiClient.js';


const HOME = { admin: 'painel.html', participant: 'minhas-inscricoes.html' };

export const homeFor = (role) => HOME[role] || 'index.html';

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem('session'));
  } catch {
    return null;
  }
}

// Devolve a sessão, ou null se o utilizador foi redirecionado (sem sessão ou perfil errado).
export function requireSession(role = 'admin') {
  const session = getSession();
  if (!session) {
    window.location.replace('index.html');
    return null;
  }
  if (session.role !== role) {
    window.location.replace(homeFor(session.role));
    return null;
  }
  document.getElementById('logout')?.addEventListener('click', async () => {
    await logoutRemote();
    sessionStorage.removeItem('session');
    window.location.href = 'index.html';
  });
  enhanceLayout();
  return session;
}