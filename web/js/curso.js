import { getCourse } from './services/coursesService.js';
import { listEnrollmentsByCourse, cancelEnrollment, createEnrollment } from './services/enrollmentsService.js';
import { listAllParticipants } from './services/usersService.js';
import { requireSession } from './session.js';
import { notify } from './ui.js';

requireSession();

const courseId = Number(new URLSearchParams(window.location.search).get('id'));
const statusEl = document.getElementById('status');
const enrollStatus = document.getElementById('enrollments-status');
const body = document.getElementById('enrollments-body');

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
        notify('Inscrição cancelada.');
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

const enrollForm = document.getElementById('enroll-form');
const enrollUser = document.getElementById('enroll-user');
const enrollError = document.getElementById('enroll-error');

function renderEnrollForm(course, list, people) {
  const enrolled = new Set(list.map((e) => e.userId));
  const available = people.filter((p) => !enrolled.has(p.id));
  enrollUser.replaceChildren(new Option(available.length ? 'Escolha um participante' : 'Sem participantes disponíveis', ''));
  for (const p of available) enrollUser.append(new Option(`${p.name} (${p.email})`, p.id));
  const blocked = course.vacancies === 0 || !available.length;
  enrollUser.disabled = blocked;
  enrollForm.querySelector('button').disabled = blocked;
  enrollError.textContent = course.vacancies === 0 ? 'O curso está completo.' : '';
}

enrollForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  enrollError.textContent = '';
  if (!enrollUser.value) { enrollError.textContent = 'Escolha um participante.'; return; }
  try {
    await createEnrollment(courseId, Number(enrollUser.value));
    notify('Participante inscrito.');
    await load();
  } catch (err) {
    enrollError.textContent = err.errors?._ || 'Não foi possível inscrever o participante. Tente novamente.';
  }
});

async function load() {
  if (!Number.isInteger(courseId) || courseId < 1) {
    statusEl.textContent = 'Curso inválido. Volte à lista e escolha um curso.';
    return;
  }
  try {
    const [course, list, people] = await Promise.all([getCourse(courseId), listEnrollmentsByCourse(courseId), listAllParticipants()]);
    document.getElementById('course-name').textContent = course.name;
    document.getElementById('course-description').textContent = course.description;
    document.getElementById('course-stats').textContent =
      `Capacidade: ${course.capacity} · Inscritos: ${course.enrolled} · Vagas: ${course.vacancies === 0 ? 'curso completo' : course.vacancies}`;
    document.getElementById('course-panel').hidden = false;
    document.getElementById('enrollments-panel').hidden = false;
    statusEl.textContent = '';
    renderEnrollments(list);
    renderEnrollForm(course, list, people);
  } catch (err) {
    statusEl.textContent = err.status === 404
      ? 'Este curso não existe. Volte à lista e escolha outro.'
      : 'Não foi possível carregar o curso. Tente novamente dentro de instantes.';
  }
}

load();