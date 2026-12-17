// Login simulado. Será substituído pela chamada a POST /auth/login da API.
import { homeFor } from './session.js';
import { login } from './services/usersService.js';
import { REGISTO_PUBLICO } from './config.js';


const form = document.getElementById('login-form');
document.getElementById('registo-link').hidden = !REGISTO_PUBLICO;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = form.email.value.trim();
  const password = form.password.value;
  document.getElementById('email-error').textContent = email ? '' : 'Indique o seu email.';
  document.getElementById('password-error').textContent = password ? '' : 'Indique a sua palavra-passe.';
  if (!email || !password) return;
  try {
    const session = await login(email, password);
sessionStorage.setItem('session', JSON.stringify(session));
window.location.href = homeFor(session.role);
  } catch (err) {
    document.getElementById('password-error').textContent = err.errors?._ || 'Não foi possível iniciar sessão. Tente novamente.';
  }
});