import { requireSession } from './session.js';
import { listCourses } from './services/coursesService.js';
import { listParticipants } from './services/usersService.js';
import { listEnrollments, cancelEnrollment, createEnrollment } from './services/enrollmentsService.js';
import { notify, bindSearch, makeSortable, bindDialog } from './ui.js';

requireSession();

const body = document.getElementById('enrollments-body');
const statusEl = document.getElementById('status');
const courseSelect = document.getElementById('filter-course');
const refreshSearch = bindSearch(document.getElementById('search'), body, statusEl);
makeSortable(document.getElementById('enrollments-table'));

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
    const list = await listEnrollments({ courseId: Number(courseSelect.value) || undefined });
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
          notify('Inscrição cancelada.');
        } catch {
          statusEl.textContent = 'Não foi possível cancelar a inscrição. Tente novamente.';
        }
      });
      td.append(btn);
      tr.append(td);
      body.append(tr);
    }
    statusEl.textContent = list.length ? '' : 'Não há inscrições para os filtros escolhidos.';
    refreshSearch();
  } catch {
    statusEl.textContent = 'Não foi possível carregar as inscrições. Tente novamente dentro de instantes.';
  }
}

try {
  const [courses, users] = await Promise.all([listCourses(), listParticipants()]);
  fillSelect(courseSelect, courses);
  fillSelect(document.getElementById('new-course'), courses.filter((c) => c.vacancies > 0));
  fillSelect(document.getElementById('new-user'), users);
} catch {
  statusEl.textContent = 'Não foi possível carregar os filtros. Recarregue a página.';
}
courseSelect.addEventListener('change', load);
const dialog = bindDialog('new-dialog');
const newForm = document.getElementById('new-form');
const newError = document.getElementById('new-error');
document.getElementById('new-btn').addEventListener('click', () => { newForm.reset(); newError.textContent = ''; dialog.showModal(); });
newForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    await createEnrollment(Number(newForm.elements['new-course'].value), Number(newForm.elements['new-user'].value));
    dialog.close();
    await load();
    notify('Inscrição registada.');
  } catch (err) {
    newError.textContent = err.errors?._ || 'Não foi possível inscrever.';
  }
});
load();