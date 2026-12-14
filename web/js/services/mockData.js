import { CATALOGO } from './catalogo-upca.js';

// Capacidade 30 é provisória: ajuste ao número real de vagas.
export const courses = CATALOGO.map(([name, type, area], i) => ({ id: i + 1, name, type, description: `${area}.`, capacity: 30 }));