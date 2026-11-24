import { getCourse } from './services/coursesService.js';
import { listEnrollmentsByCourse, cancelEnrollment } from './services/enrollmentsService.js';

if (!sessionStorage.getItem('session')) window.location.replace('index.html');

const courseId = Number(new URLSearchParams(window.location.search).get('id'));
const statusEl = document.getElementById('status');
const enrollStatus = document.getElementById('enrollments-status');
const body = document.getElementById('enrollments-body');

document.getElementById('logout').addEventListener('click', () => {
  sessionStorage.removeItem('session');
  window.location.href = 'index.html';
});

function cell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function renderEnrollments(list) {
  body.replaceChildren();
  for (const e of list) {
    const tr = document.createElement('tr');
    tr.append(cell(e.user.name), cell(e.user.email), cell(new Date(e.createdAt).toLocaleDateString('pt-PT')));
    const td = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ghost';
    btn.textContent = 'Cancelar inscrição';
    btn.addEventListener('click', async () => {
      if (!window.confirm(`Cancelar a inscrição de ${e.user.name}?`)) return;
      try {
        await cancelEnrollment(e.id);
        await load();
      } catch {
        enrollStatus.textContent = 'Não foi possível cancelar a inscrição. Tente novamente.';
      }
    });
    td.append(btn);
    tr.append(td);
    body.append(tr);
  }
  enrollStatus.textContent = list.length ? '' : 'Ainda não há inscritos neste curso.';
}

async function load() {
  if (!Number.isInteger(courseId) || courseId < 1) {
    statusEl.textContent = 'Curso inválido. Volte à lista e escolha um curso.';
    return;
  }
  try {
    const [course, list] = await Promise.all([getCourse(courseId), listEnrollmentsByCourse(courseId)]);
    document.getElementById('course-name').textContent = course.name;
    document.getElementById('course-description').textContent = course.description;
    document.getElementById('course-stats').textContent =
      `Capacidade: ${course.capacity} · Inscritos: ${course.enrolled} · Vagas: ${course.vacancies === 0 ? 'curso completo' : course.vacancies}`;
    document.getElementById('course-panel').hidden = false;
    document.getElementById('enrollments-panel').hidden = false;
    statusEl.textContent = '';
    renderEnrollments(list);
  } catch (err) {
    statusEl.textContent = err.status === 404
      ? 'Este curso não existe. Volte à lista e escolha outro.'
      : 'Não foi possível carregar o curso. Tente novamente dentro de instantes.';
  }
}

load();
