// Proteção simples das páginas e botão de terminar sessão (simulado).
// Mais tarde: validar o token da API e chamar POST /auth/logout.
export function requireSession() {
  if (!sessionStorage.getItem('session')) window.location.replace('index.html');
  document.getElementById('logout')?.addEventListener('click', () => {
    sessionStorage.removeItem('session');
    window.location.href = 'index.html';
  });
}
