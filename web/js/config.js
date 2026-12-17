// Ligação à API (obrigatória). A web não tem dados próprios: tudo vem da API.
// Desenvolvimento: 'http://localhost:3443' (API com ALLOW_HTTP=true e CORS_ORIGIN=http://localhost:5173).
// Máquina virtual: 'https://<IP-da-VM>:3443' (certificado autoassinado: aceitar uma vez no browser).
export const API_URL = 'http://localhost:3443';

// A API ainda não tem o campo "tipo" nos cursos (licenciatura/CTeSP). Quando existir, mudar para true.
export const API_TEM_TIPO = false;

// A API ainda não tem registo público (POST /auth/registo). Quando existir, mudar para true.
export const REGISTO_PUBLICO = false;