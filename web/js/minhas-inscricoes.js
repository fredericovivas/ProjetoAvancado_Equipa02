import { requireSession } from './session.js';
import { listCourses, COURSE_TYPES } from './services/coursesService.js';
import { listEnrollmentsByUser } from './services/enrollmentsService.js';

const session = requireSession('participant');
const statusEl = document.getElementById('status');

function cell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

async function load() {
  try {
    const [courses, mine] = await Promise.all([listCourses(), listEnrollmentsByUser(session.userId)]);
    const enrolledIds = new Set(mine.map((e) => e.courseId));

    const mineBody = document.getElementById('mine-body');
    mineBody.replaceChildren();
    for (const e of mine) {
      const tr = document.createElement('tr');
      tr.append(cell(e.course.name), cell(COURSE_TYPES[e.course.type]), cell(new Date(e.createdAt).toLocaleDateString('pt-PT')));
      mineBody.append(tr);
    }
    document.getElementById('mine-status').textContent = mine.length ? '' : 'Ainda não está inscrito em nenhum curso.';

    const coursesBody = document.getElementById('courses-body');
    coursesBody.replaceChildren();
    for (const c of courses) {
      const state = enrolledIds.has(c.id) ? 'Inscrito' : c.vacancies === 0 ? 'Completo' : `${c.vacancies} vagas`;
      const tr = document.createElement('tr');
      tr.append(cell(c.name), cell(COURSE_TYPES[c.type]), cell(state));
      coursesBody.append(tr);
    }
    statusEl.textContent = '';
  } catch {
    statusEl.textContent = 'Não foi possível carregar os seus dados. Tente novamente dentro de instantes.';
  }
}

if (session) {
  document.getElementById('welcome').textContent = `Olá, ${session.name}.`;
  await load();
}