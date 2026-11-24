import { requireSession } from './session.js';
import { listCourses } from './services/coursesService.js';
import { listParticipants } from './services/usersService.js';
import { listEnrollments, cancelEnrollment } from './services/enrollmentsService.js';

requireSession();

const body = document.getElementById('enrollments-body');
const statusEl = document.getElementById('status');
const courseSelect = document.getElementById('filter-course');
const userSelect = document.getElementById('filter-user');

function cell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function fillSelect(select, items) {
  for (const item of items) {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.name;
    select.append(option);
  }
}

async function load() {
  try {
    const list = await listEnrollments({ courseId: Number(courseSelect.value) || undefined, userId: Number(userSelect.value) || undefined });
    body.replaceChildren();
    for (const e of list) {
      const tr = document.createElement('tr');
      tr.append(cell(e.user.name), cell(e.course.name), cell(new Date(e.createdAt).toLocaleDateString('pt-PT')));
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ghost';
      btn.textContent = 'Cancelar inscrição';
      btn.addEventListener('click', async () => {
        if (!window.confirm(`Cancelar a inscrição de ${e.user.name} em ${e.course.name}?`)) return;
        try {
          await cancelEnrollment(e.id);
          await load();
        } catch {
          statusEl.textContent = 'Não foi possível cancelar a inscrição. Tente novamente.';
        }
      });
      td.append(btn);
      tr.append(td);
      body.append(tr);
    }
    statusEl.textContent = list.length ? '' : 'Não há inscrições para os filtros escolhidos.';
  } catch {
    statusEl.textContent = 'Não foi possível carregar as inscrições. Tente novamente dentro de instantes.';
  }
}

try {
  const [courses, users] = await Promise.all([listCourses(), listParticipants()]);
  fillSelect(courseSelect, courses);
  fillSelect(userSelect, users);
} catch {
  statusEl.textContent = 'Não foi possível carregar os filtros. Recarregue a página.';
}
courseSelect.addEventListener('change', load);
userSelect.addEventListener('change', load);
load();
