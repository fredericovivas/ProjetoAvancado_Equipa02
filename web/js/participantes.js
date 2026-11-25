import { requireSession } from './session.js';
import { listParticipants } from './services/usersService.js';
import { bindSearch, makeSortable } from './ui.js';

requireSession();

const body = document.getElementById('users-body');
const statusEl = document.getElementById('status');

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

try {
  const users = await listParticipants();
  for (const u of users) {
    const tr = document.createElement('tr');
    tr.append(cell(u.name), cell(u.email), cell(u.enrollmentCount, 'num'));
    body.append(tr);
  }
  statusEl.textContent = users.length ? '' : 'Ainda não há participantes registados.';
  makeSortable(document.getElementById('users-table'));
  bindSearch(document.getElementById('search'), body, statusEl)();
} catch {
  statusEl.textContent = 'Não foi possível carregar os participantes. Tente novamente dentro de instantes.';
}