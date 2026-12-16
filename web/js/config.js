// Ligação à API. Com API_URL vazio a web usa dados simulados (em memória).
export const API_URL = ''; // ex.: 'https://192.168.1.20:3443' ou 'http://localhost:3443'

// A API ainda não tem o campo "tipo" nos cursos (licenciatura/CTeSP).
// Quando existir (campo "tipo" em /cursos), mudar para true e a web volta a agrupar por tipo.
export const API_TEM_TIPO = false;