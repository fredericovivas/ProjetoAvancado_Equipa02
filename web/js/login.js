// Login simulado. Será substituído pela chamada a POST /auth/login da API.
import { findUserByEmail } from './services/usersService.js';
import { homeFor } from './session.js';

const form = document.getElementById('login-form');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = form.email.value.trim();
  const password = form.password.value;
  document.getElementById('email-error').textContent = email ? '' : 'Indique o seu email.';
  document.getElementById('password-error').textContent = password ? '' : 'Indique a sua palavra-passe.';
  if (!email || !password) return;
  try {
    const user = await findUserByEmail(email);
    sessionStorage.setItem('session', JSON.stringify({ userId: user.id, name: user.name, email: user.email, role: user.role }));
    window.location.href = homeFor(user.role);
  } catch (err) {
    document.getElementById('password-error').textContent = err.errors?._ || 'Não foi possível iniciar sessão. Tente novamente.';
  }
});