// Criar conta de participante. Depois de criada, a sessão é iniciada e segue para as candidaturas.
import { registerUser } from './services/usersService.js';
import { homeFor } from './session.js';

const form = document.getElementById('register-form');
const FIELDS = ['name', 'email', 'password', 'confirm'];

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const id of [...FIELDS, 'form']) document.getElementById(`${id}-error`).textContent = '';
  const data = Object.fromEntries(FIELDS.map((k) => [k, form.elements[k].value]));
  try {
    const user = await registerUser(data);
    sessionStorage.setItem('session', JSON.stringify({ userId: user.id, name: user.name, email: user.email, role: user.role }));
    window.location.href = homeFor(user.role);
  } catch (err) {
    const errors = err.errors || { _: 'Não foi possível criar a conta. Tente novamente.' };
    for (const [key, message] of Object.entries(errors)) {
      document.getElementById(`${FIELDS.includes(key) ? key : 'form'}-error`).textContent = message;
    }
  }
});