import { requireSession } from './session.js';
import { listCourses, COURSE_TYPES } from './services/coursesService.js';
import { listParticipants } from './services/usersService.js';
import { listEnrollments } from './services/enrollmentsService.js';
import { semTipo } from './services/apiClient.js';

requireSession();

const statusEl = document.getElementById('status');

function kpi(label, value, note) {
  const box = document.createElement('div');
  box.className = 'kpi';
  const strong = document.createElement('strong');
  strong.textContent = value;
  const name = document.createElement('span');
  name.textContent = label;
  box.append(strong, name);
  if (note) {
    const small = document.createElement('small');
    small.className = 'muted';
    small.textContent = note;
    box.append(small);
  }
  return box;
}

try {
  const [courses, participants, enrollments] = await Promise.all([listCourses(), listParticipants(), listEnrollments()]);
  const count = (type) => courses.filter((c) => c.type === type).length;
  const capacity = courses.reduce((sum, c) => sum + c.capacity, 0);
  const enrolled = courses.reduce((sum, c) => sum + c.enrolled, 0);
  const full = courses.filter((c) => c.vacancies === 0).length;

  document.getElementById('kpis').append(
    +    kpi('Cursos', courses.length, semTipo() ? '' : `${count('licenciatura')} licenciaturas · ${count('ctesp')} CTeSP`),
    kpi('Participantes', participants.length),
    kpi('Inscrições', enrollments.length),
    kpi('Ocupação global', capacity ? `${Math.round((enrolled / capacity) * 100)}%` : '0%', `${enrolled} de ${capacity} vagas`),
    kpi('Cursos completos', full),
  );

  const list = document.getElementById('occupancy');
  const byOccupancy = [...courses].sort((a, b) => b.enrolled / b.capacity - a.enrolled / a.capacity);
  for (const c of byOccupancy) {
    const li = document.createElement('li');
    const head = document.createElement('div');
    head.className = 'occ-head';
    const link = document.createElement('a');
    link.href = `curso.html?id=${c.id}`;
    link.textContent = c.name;
    const info = document.createElement('span');
    info.className = c.vacancies === 0 ? 'full' : 'muted';
    info.textContent = `${COURSE_TYPES[c.type]} · ${c.enrolled}/${c.capacity}${c.vacancies === 0 ? ' · completo' : ''}`;
    head.append(link, info);
    const bar = document.createElement('progress');
    bar.max = c.capacity;
    bar.value = c.enrolled;
    bar.setAttribute('aria-label', `${c.name}: ${c.enrolled} de ${c.capacity} vagas ocupadas`);
    if (c.vacancies === 0) bar.className = 'is-full';
    li.append(head, bar);
    list.append(li);
  }
  document.getElementById('occupancy-panel').hidden = false;
  statusEl.textContent = '';
} catch {
  statusEl.textContent = 'Não foi possível carregar o painel. Tente novamente dentro de instantes.';
}