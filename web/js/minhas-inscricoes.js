import { requireSession } from './session.js';
import { listCourses, COURSE_TYPES } from './services/coursesService.js';
import { listEnrollmentsByUser, createEnrollment, cancelEnrollment } from './services/enrollmentsService.js';
import { notify, bindSearch } from './ui.js';
import { semTipo } from './services/apiClient.js';

const session = requireSession('participant');
const statusEl = document.getElementById('status');
const coursesBody = document.getElementById('courses-body');
const filter = document.getElementById('filter-type');
const refreshSearch = bindSearch(document.getElementById('search'), coursesBody, document.getElementById('courses-status'));
let courses = [];
if (semTipo()) filter.parentElement.hidden = true; // a API ainda não tem tipo de curso
let enrolledIds = new Set();

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

async function apply(course, button) {
  button.disabled = true;
  try {
    await createEnrollment(course.id, session.userId);
    notify(`Candidatura a ${course.name} submetida.`);
    await load();
  } catch (err) {
    notify(err.errors?._ || 'Não foi possível submeter a candidatura. Tente novamente.', 'error');
    button.disabled = false;
  }
}

async function cancelMine(enrollment, button) {
  if (!window.confirm(`Cancelar a candidatura a ${enrollment.course.name}?`)) return;
  button.disabled = true;
  try {
    await cancelEnrollment(enrollment.id);
    notify('Candidatura cancelada.');
    await load();
  } catch (err) {
    notify(err.errors?._ || 'Não foi possível cancelar a candidatura. Tente novamente.', 'error');
    button.disabled = false;
  }
}

function renderCourses() {
  coursesBody.replaceChildren();
  const list = courses
    .filter((c) => !filter.value || c.type === filter.value)
    .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name, 'pt'));
  for (const c of list) {
    const tr = document.createElement('tr');
    const done = enrolledIds.has(c.id);
    const full = c.vacancies === 0;
    const action = document.createElement('td');
    if (done) {
      action.textContent = 'Candidatura feita';
    } else if (!full) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Candidatar';
      button.setAttribute('aria-label', `Candidatar a ${c.name}`);
      button.addEventListener('click', () => apply(c, button));
      action.append(button);
    }
    tr.append(cell(c.name), cell(COURSE_TYPES[c.type]), cell(full ? 'Completo' : c.vacancies, full ? 'num full' : 'num'), action);
    coursesBody.append(tr);
  }
  refreshSearch();
}

async function load() {
  try {
    const [all, mine] = await Promise.all([listCourses(), listEnrollmentsByUser(session.userId)]);
    courses = all;
    enrolledIds = new Set(mine.map((e) => e.courseId));
    const mineBody = document.getElementById('mine-body');
    mineBody.replaceChildren();
    for (const e of mine) {
      const tr = document.createElement('tr');
      const action = document.createElement('td');
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'ghost';
      cancel.textContent = 'Cancelar';
      cancel.setAttribute('aria-label', `Cancelar candidatura a ${e.course.name}`);
      cancel.addEventListener('click', () => cancelMine(e, cancel));
      action.append(cancel);
      tr.append(cell(e.course.name), cell(COURSE_TYPES[e.course.type]), cell(new Date(e.createdAt).toLocaleDateString('pt-PT')), action);
      mineBody.append(tr);
    }
    document.getElementById('mine-status').textContent = mine.length ? '' : 'Ainda não se candidatou a nenhum curso.';
    renderCourses();
    statusEl.textContent = '';
  } catch {
    statusEl.textContent = 'Não foi possível carregar os seus dados. Tente novamente dentro de instantes.';
  }
}

if (session) {
  document.getElementById('welcome').textContent = `Olá, ${session.name}`;
  filter.addEventListener('change', renderCourses);
  await load();
}