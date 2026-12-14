// Dados simulados partilhados pelos serviços. Desaparecem quando existir a API.
export const users = [
  { id: 1, name: 'Ana Silva', email: 'ana@exemplo.pt', role: 'participant' },
  { id: 2, name: 'Bruno Costa', email: 'bruno@exemplo.pt', role: 'participant' },
  { id: 3, name: 'Carla Mendes', email: 'carla@exemplo.pt', role: 'participant' },
  { id: 4, name: 'Diogo Faria', email: 'diogo@exemplo.pt', role: 'participant' },
  { id: 5, name: 'Eva Rocha', email: 'eva@exemplo.pt', role: 'participant' },
  { id: 6, name: 'Administração', email: 'admin@exemplo.pt', role: 'admin' },
];

export const courses = [
  { id: 1, name: 'Engenharia de Sistemas Informáticos', type: 'licenciatura', description: 'Tecnologia. Regime diurno e pós-laboral.', capacity: 5 },
  { id: 2, name: 'Sistemas de Informação e Tecnologias de Programação', type: 'ctesp', description: 'Tecnologia.', capacity: 3 },
  { id: 3, name: 'Engenharia e Desenvolvimento de Jogos Digitais', type: 'licenciatura', description: 'Tecnologia.', capacity: 25 },
  { id: 4, name: 'Design Gráfico', type: 'licenciatura', description: 'Design.', capacity: 30 },
  { id: 5, name: 'Gestão de Atividades Turísticas', type: 'licenciatura', description: 'Hotelaria e Turismo.', capacity: 30 },
  { id: 6, name: 'Aplicações Móveis', type: 'ctesp', description: 'Tecnologia.', capacity: 20 },
  { id: 7, name: 'Redes e Segurança Informática', type: 'ctesp', description: 'Tecnologia.', capacity: 20 },
];

export const enrollments = [
  { id: 1, courseId: 1, userId: 1, createdAt: '2026-10-01T10:00:00Z' },
  { id: 2, courseId: 1, userId: 2, createdAt: '2026-10-02T09:30:00Z' },
  { id: 3, courseId: 1, userId: 3, createdAt: '2026-10-03T14:10:00Z' },
  { id: 4, courseId: 1, userId: 4, createdAt: '2026-10-04T11:45:00Z' },
  { id: 5, courseId: 2, userId: 1, createdAt: '2026-10-05T08:20:00Z' },
  { id: 6, courseId: 2, userId: 2, createdAt: '2026-10-05T16:00:00Z' },
  { id: 7, courseId: 2, userId: 3, createdAt: '2026-10-06T10:05:00Z' },
  { id: 8, courseId: 3, userId: 5, createdAt: '2026-10-07T13:40:00Z' },
];