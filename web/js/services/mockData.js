// Dados simulados partilhados pelos serviços. Desaparecem quando existir a API.
import { CATALOGO } from './catalogo-upca.js';

export const users = [
  { id: 1, name: 'Ana Silva', email: 'ana@exemplo.pt', role: 'participant' },
  { id: 2, name: 'Bruno Costa', email: 'bruno@exemplo.pt', role: 'participant' },
  { id: 3, name: 'Carla Mendes', email: 'carla@exemplo.pt', role: 'participant' },
  { id: 4, name: 'Diogo Faria', email: 'diogo@exemplo.pt', role: 'participant' },
  { id: 5, name: 'Eva Rocha', email: 'eva@exemplo.pt', role: 'participant' },
  { id: 6, name: 'Administração', email: 'admin@exemplo.pt', role: 'admin' },
];

// Capacidade 30 é provisória: ajuste ao número real de vagas.
export const courses = CATALOGO.map(([name, type, area], i) => ({ id: i + 1, name, type, description: `${area}.`, capacity: 30 }));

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