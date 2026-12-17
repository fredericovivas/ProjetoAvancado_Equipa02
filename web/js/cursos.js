import { requireSession } from './session.js';
import { listCourses, createCourse, updateCourse } from './services/coursesService.js';
import { notify, bindSearch } from './ui.js';
import { semTipo } from './services/apiClient.js';

requireSession();

const GROUPS = { licenciatura: 'Licenciaturas', ctesp: 'CTeSP', curso: 'Cursos' };
const body = document.getElementById('courses-body');
const statusEl = document.getElementById('status');
const filter = document.getElementById('filter-type');
const form = document.getElementById('course-form');
const f = form.elements;
const fields = ['name', 'type', 'description', 'capacity'];
let courses = [];
if (semTipo()) { // a API ainda não tem tipo de curso: esconder filtro e campo
  filter.parentElement.hidden = true;
  for (const el of document.querySelectorAll('label[for="type"], #type, #type-error')) el.hidden = true;
}
const refreshSearch = bindSearch(document.getElementById('search'), body, statusEl);

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function courseRow(c) {
  const tr = document.createElement('tr');
  const nameCell = document.createElement('td');
  const link = document.createElement('a');
  link.href = `curso.html?id=${c.id}`;
  link.textContent = c.name;
  nameCell.append(link);
  tr.append(nameCell, cell(c.description), cell(c.capacity, 'num'), cell(c.enrolled, 'num'),
    cell(c.vacancies === 0 ? 'Completo' : c.vacancies, c.vacancies === 0 ? 'num full' : 'num'));
  const actions = document.createElement('td');
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'ghost';
  edit.textContent = 'Editar';
  edit.addEventListener('click', () => startEdit(c));
  actions.append(edit);
  tr.append(actions);
  return tr;
}

function render() {
  body.replaceChildren();
  const types = filter.value ? [filter.value] : Object.keys(GROUPS);
  let shown = 0;
  for (const type of types) {
    const group = courses.filter((c) => c.type === type).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    if (!group.length) continue;
    const headRow = document.createElement('tr');
    headRow.className = 'group-row';
    const th = document.createElement('th');
    th.colSpan = 6;
    th.className = 'group';
    th.textContent = `${GROUPS[type]} (${group.length})`;
    headRow.append(th);
    body.append(headRow);
    for (const c of group) {
      body.append(courseRow(c));
      shown++;
    }
  }
  statusEl.textContent = shown ? '' : 'Não há cursos deste tipo. Crie o primeiro no formulário abaixo.';
  refreshSearch();
}

function showErrors(errors = {}) {
  for (const name of fields) document.getElementById(`${name}-error`).textContent = errors[name] || '';
}

function startEdit(course) {
  document.getElementById('course-id').value = course.id;
  for (const name of fields) f[name].value = course[name];
  document.getElementById('form-title').textContent = 'Editar curso';
  document.getElementById('submit-btn').textContent = 'Guardar alterações';
  document.getElementById('cancel-btn').hidden = false;
  showErrors();
  f.name.focus();
}

function resetForm() {
  form.reset();
  document.getElementById('course-id').value = '';
  document.getElementById('form-title').textContent = 'Novo curso';
  document.getElementById('submit-btn').textContent = 'Criar curso';
  document.getElementById('cancel-btn').hidden = true;
  showErrors();
}

async function load() {
  try {
    courses = await listCourses();
    render();
  } catch {
    statusEl.textContent = 'Não foi possível carregar os cursos. Tente novamente dentro de instantes.';
  }
}

filter.addEventListener('change', render);
document.getElementById('cancel-btn').addEventListener('click', resetForm);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = { name: f.name.value, type: f.type.value, description: f.description.value, capacity: f.capacity.value };
  const id = Number(document.getElementById('course-id').value);
  try {
    if (id) await updateCourse(id, data); else await createCourse(data);
    resetForm();
    await load();
    notify(id ? 'Curso atualizado.' : 'Curso criado.');
  } catch (err) {
    showErrors(err.errors);
    notify('Corrija os campos assinalados.', 'error');
  }
});

load();