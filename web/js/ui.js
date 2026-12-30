// Utilitários de interface partilhados: acessibilidade, mensagens, pesquisa e ordenação.

export function enhanceLayout() {
  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main';
  if (main && !document.querySelector('.skip')) {
    const skip = document.createElement('a');
    skip.href = '#main';
    skip.className = 'skip';
    skip.textContent = 'Saltar para o conteúdo';
    document.body.prepend(skip);
  }
  if (!document.getElementById('toast')) {
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const current = page === 'curso.html' ? 'cursos.html' : page;
  for (const a of document.querySelectorAll('.nav a')) {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
  }
}

let toastTimer;
export function notify(message, kind = 'ok') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 4000);
}

// Pesquisa por texto nas linhas já desenhadas. Devolve a função a chamar depois de cada render.
export function bindSearch(input, tbody, emptyEl, emptyText = 'Nenhum resultado para a pesquisa.') {
  const refresh = () => {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    let head = null;
    let inGroup = 0;
    const closeGroup = () => { if (head) head.hidden = inGroup === 0; };
    for (const row of tbody.rows) {
      if (row.classList.contains('group-row')) {
        closeGroup();
        head = row;
        inGroup = 0;
        continue;
      }
      const match = !q || row.textContent.toLowerCase().includes(q);
      row.hidden = !match;
      if (match) { visible++; inGroup++; }
    }
    closeGroup();
    if (tbody.rows.length) emptyEl.textContent = visible ? '' : emptyText;
  };
  input.addEventListener('input', refresh);
  return refresh;
}

// Cabeçalhos com data-sort="text|number" passam a ordenar a tabela ao clicar.
export function makeSortable(table) {
  const tbody = table.tBodies[0];
  [...table.tHead.rows[0].cells].forEach((th, index) => {
    const type = th.dataset.sort;
    if (!type) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sort';
    button.textContent = th.textContent;
    th.replaceChildren(button);
    button.addEventListener('click', () => {
      const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      for (const other of table.tHead.rows[0].cells) other.removeAttribute('aria-sort');
      th.setAttribute('aria-sort', dir);
      const rows = [...tbody.rows].sort((a, b) => {
        const x = a.cells[index].textContent.trim();
        const y = b.cells[index].textContent.trim();
        const cmp = type === 'number' ? (parseFloat(x) || 0) - (parseFloat(y) || 0) : x.localeCompare(y, 'pt');
        return dir === 'ascending' ? cmp : -cmp;
      });
      tbody.append(...rows);
    });
  });
}
// Janela de formulário: os botões com data-close fecham-na.
export function bindDialog(id) {
  const dialog = document.getElementById(id);
  for (const b of dialog.querySelectorAll('[data-close]')) b.addEventListener('click', () => dialog.close());
  return dialog;
}
