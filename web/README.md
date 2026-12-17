# Web – Painel de administração e área do participante

Interface web do Sistema Integrado de Gestão de Cursos e Inscrições. Todos os dados vêm da API (pasta `api/`); a web não guarda dados próprios.

## Funcionalidades
- Início e fim de sessão (token da API).
- Administrador: painel com estatísticas, cursos (listar, criar, editar), detalhe do curso com inscritos, participantes e inscrições (com cancelamento).
- Participante: ver os cursos, candidatar-se e ver as suas inscrições.

## Como correr
Requer Node.js e a API a funcionar (ver `api/README.md`).

1. Na API: `ALLOW_HTTP=true` (só em desenvolvimento) e `CORS_ORIGIN=http://localhost:5173`.
2. Na web:
```
cd web
npm start
```
3. Abrir http://localhost:5173 e entrar com uma conta da API.

## Configuração (`js/config.js`)
- `API_URL`: endereço da API (`http://localhost:3443` em desenvolvimento; `https://<IP-da-VM>:3443` na máquina virtual, com o certificado aceite no browser).
- `API_TEM_TIPO`: pôr `true` quando a API devolver o campo `tipo` (licenciatura/CTeSP) nos cursos.
- `REGISTO_PUBLICO`: pôr `true` quando a API tiver `POST /auth/registo`.

## Estrutura
```
web/
├── *.html              páginas
├── css/styles.css      estilos (tema claro e escuro)
└── js/
    ├── config.js       ligação à API
    ├── *.js            lógica de cada página
    ├── session.js      proteção das páginas e fim de sessão
    └── services/       pedidos à API (apiClient.js converte os campos)
```

## Limitações conhecidas
- A API ainda não tem tipo de curso, registo público, lista global de inscrições nem contagem por participante; a web faz vários pedidos para obter estes dados.
- Os participantes são criados na API (`POST /participantes`); a web ainda não tem ecrã para isso.