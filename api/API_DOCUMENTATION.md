# Documentação da API

Estado: implementada; a confirmar pelo grupo.

## Visão geral
- JSON em UTF-8. HTTPS (TLS).
- Endereço base: `https://<IP-do-servidor>:3443` (porta configurável em `PORT`).
  A app móvel recebe-o com `--dart-define=API_URL=...`.
- Datas ISO 8601 (UTC), por exemplo `2026-11-25T10:00:00Z`.
- Vagas = capacidade menos inscrições ativas (calculadas pela API).
- Corpo máximo de um pedido: 16 KB.

## Autenticação e autorização
- `POST /auth/login` devolve um token; os restantes pedidos enviam `Authorization: Bearer <token>`.
- O token expira ao fim de 480 minutos (`TOKEN_TTL_MIN`) ou no logout.
- O perfil é verificado pela API em cada operação.
- A app móvel guarda o token apenas em memória.

## Códigos
| Código | Significado |
|---|---|
| 200, 201, 204 | Sucesso |
| 400 | Pedido inválido ou incompleto |
| 401 | Sem sessão ou token inválido (no login: credenciais inválidas) |
| 403 | Sem permissão |
| 404 | Recurso não encontrado |
| 409 | Conflito (ver `codigo`) |
| 500 | Erro do servidor |

Erro: `{ "mensagem": "...", "codigo": "SEM_VAGAS" }`. `codigo` existe sempre nos 409:
`SEM_VAGAS`, `INSCRICAO_DUPLICADA`, `CAPACIDADE_INSUFICIENTE`, `EMAIL_DUPLICADO`.

## Formatos
- Curso: `{ "id": 1, "nome": "...", "descricao": "...", "capacidade": 20, "vagas": 8 }`
- Inscrição: `{ "id": 7, "cursoId": 1, "cursoNome": "...", "estado": "ativa", "data": "...", "participanteId": 2, "participanteNome": "..." }`
  (`estado`: `ativa` ou `cancelada`)
- Participante: `{ "id": 2, "nome": "...", "email": "..." }`

## Operações
| Método e caminho | Perfil | Corpo | Sucesso | Erros próprios |
|---|---|---|---|---|
| POST /auth/login | público | `email`, `password` | 200 `nome`, `email`, `perfil`, `token` | 400, 401 |
| POST /auth/logout | autenticado | — | 204 | |
| GET /cursos | autenticado | — | 200 lista de cursos | |
| GET /cursos/{id} | autenticado | — | 200 curso | 404 |
| POST /cursos | administrador | `nome`, `descricao`, `capacidade` | 201 curso | 400 |
| PUT /cursos/{id} | administrador | `nome`, `descricao`, `capacidade` (todos) | 200 curso | 400, 404, 409 CAPACIDADE_INSUFICIENTE |
| GET /participantes | administrador | — | 200 lista | |
| GET /participantes/{id} | administrador | — | 200 participante | 404 |
| POST /participantes | administrador | `nome`, `email`, `password` (8 a 128) | 201 participante | 400, 409 EMAIL_DUPLICADO |
| GET /inscricoes/minhas | participante | — | 200 lista | |
| GET /cursos/{id}/inscricoes | administrador | — | 200 lista | 404 |
| GET /participantes/{id}/inscricoes | administrador | — | 200 lista | 404 |
| POST /inscricoes | participante | `cursoId` | 201 inscrição | 400, 403, 404, 409 |
| POST /inscricoes | administrador | `cursoId`, `participanteId` | 201 inscrição | 400, 404, 409 |
| POST /inscricoes/{id}/cancelar | participante (as suas) ou administrador | — | 204 | 404 |

Todas as operações não públicas podem devolver 401; as restritas a um perfil, 403.

## Regras
- A verificação de vagas e o registo são uma transação indivisível.
- Uma só inscrição ativa por participante e curso.
- Cancelar liberta a vaga. Cancelar de novo devolve 204 sem alterar nada.
- Reinscrever cria um novo registo, preservando o histórico.
- Um participante que tente cancelar uma inscrição alheia recebe 404.
- Contas de participantes são criadas pelo administrador; o primeiro administrador com `npm run criar-admin`.

## Em aberto
- Distribuição do certificado TLS pelos dispositivos de demonstração.
- Confirmação do contrato pelos responsáveis pela web e pela app móvel.
