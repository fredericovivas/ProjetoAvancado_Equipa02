import { bindDialog } from './ui.js';
import { requireSession } from './session.js';
import { listParticipants, createParticipant } from './services/usersService.js';
import { bindSearch, makeSortable, notify } from './ui.js';

requireSession();

const body = document.getElementById('users-body');
const statusEl = document.getElementById('status');
const form = document.getElementById('participant-form');
const FIELDS = ['name', 'email', 'password'];
const refreshSearch = bindSearch(document.getElementById('search'), body, statusEl);

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

async function load() {
  try {
    const users = await listParticipants();
    body.replaceChildren();
    for (const u of users) {
      const tr = document.createElement('tr');
      tr.append(cell(u.name), cell(u.email), cell(u.enrollmentCount, 'num'));
      body.append(tr);
    }
    statusEl.textContent = users.length ? '' : 'Ainda não há participantes registados.';
    refreshSearch();
  } catch {
    statusEl.textContent = 'Não foi possível carregar os participantes. Tente novamente dentro de instantes.';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  for (const id of [...FIELDS, 'form']) document.getElementById(`new-${id}-error`).textContent = '';
  const data = { name: form.elements['new-name'].value, email: form.elements['new-email'].value, password: form.elements['new-password'].value };
  try {
    await createParticipant(data);
    form.reset();
    notify('Participante criado.');
    await load();
  } catch (err) {
    const errors = err.errors || { _: 'Não foi possível criar o participante. Tente novamente.' };
    for (const [key, message] of Object.entries(errors)) {
      document.getElementById(`new-${FIELDS.includes(key) ? key : 'form'}-error`).textContent = message;
    }
  }
});

makeSortable(document.getElementById('users-table'));
await load();
const dialog = bindDialog('participant-dialog');
document.getElementById('new-btn').addEventListener('click', () => dialog.showModal());
document.getElementById('participant-form').addEventListener('reset', () => dialog.close());
