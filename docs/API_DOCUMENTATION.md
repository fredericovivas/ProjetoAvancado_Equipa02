# Documentação da API

> **Estado:** rascunho. Contrato proposto a partir das necessidades da aplicação móvel (T13 e T14), **a confirmar e completar pelo responsável pela API**. Onde diz "a definir", falta decisão.

## Visão geral
- Formato: JSON em UTF-8 (`Content-Type: application/json; charset=utf-8`).
- Comunicação por HTTPS (TLS) no ambiente de demonstração.
- Endereço base: **a definir**. A app móvel recebe-o ao ser executada (`--dart-define=API_URL=...`).
- Datas em ISO 8601 (UTC), por exemplo `2026-11-25T10:00:00Z`.
- As vagas são calculadas pela API: capacidade menos inscrições ativas.

## Autenticação e autorização
- `POST /auth/login` devolve um token.
- Os restantes pedidos enviam o cabeçalho `Authorization: Bearer <token>`.
- A API verifica o perfil (administrador ou participante) em cada operação. Esconder funcionalidades na interface não substitui esta verificação.
- A app móvel guarda o token apenas em memória.

## Convenções de resposta e códigos de erro
| Código | Significado |
|---|---|
| 200, 201, 204 | Sucesso |
| 400 | Pedido inválido ou incompleto |
| 401 | Sem sessão ou token inválido (no login: credenciais inválidas) |
| 403 | Sem permissão para a operação |
| 404 | Recurso não encontrado |
| 409 | Conflito (ver `codigo`) |
| 5xx | Erro do servidor |

Corpo de um erro:

```json
{ "mensagem": "Texto claro para o utilizador", "codigo": "SEM_VAGAS" }
```

`mensagem` é opcional. Nos erros 409, `codigo` é obrigatório: `SEM_VAGAS` ou `INSCRICAO_DUPLICADA`.

## Operações usadas pela aplicação móvel (perfil participante)

### POST /auth/login
Perfil: público. Corpo: `{ "email": "...", "password": "..." }`.
Resposta 200: `{ "nome": "...", "email": "...", "token": "..." }`.
Erros: 400, 401.

### POST /auth/logout
Perfil: autenticado. Resposta 204.

### GET /cursos
Perfil: autenticado. Resposta 200: lista de
`{ "id": 1, "nome": "...", "descricao": "...", "capacidade": 20, "vagas": 8 }`.

### GET /cursos/{id}
Perfil: autenticado. Resposta 200: um curso, no formato acima. Erro: 404.

### GET /inscricoes/minhas
Perfil: participante. Resposta 200: lista de
`{ "id": 7, "cursoId": 1, "cursoNome": "...", "estado": "ativa", "data": "2026-11-25T10:00:00Z" }`.
O `estado` é `ativa` ou `cancelada`.

### POST /inscricoes
Perfil: participante. Corpo: `{ "cursoId": 1 }`. Resposta 201: a inscrição criada.
Erros: 400, 404 (curso inexistente), 409 (`SEM_VAGAS` ou `INSCRICAO_DUPLICADA`).
A verificação das vagas e o registo têm de ser uma operação indivisível, para que dois pedidos simultâneos pela última vaga não passem ambos.

### POST /inscricoes/{id}/cancelar
Perfil: participante (apenas as suas inscrições). Resposta 204.
Erro: 404. Cancelar liberta a vaga.

## Operações da aplicação web (perfil administrador)
A definir pelos responsáveis pela API e pela web: criar e editar cursos, consultar participantes, consultar inscrições por curso e por participante, e registar ou cancelar inscrições em nome de participantes.

## Pontos em aberto
- Endereço base, porta e certificado TLS (como o telemóvel passa a confiar nele).
- Confirmar caminhos e nomes de campos com a API real.
- Como o administrador cria as contas de participantes.
- Validade (expiração) do token.