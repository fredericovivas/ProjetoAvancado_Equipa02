'use strict';

class ErroApi extends Error {
  constructor(status, mensagem, codigo) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
  }
}

module.exports = {
  ErroApi,
  pedidoInvalido: (m = 'Pedido inválido ou incompleto.') => new ErroApi(400, m),
  naoAutenticado: (m = 'Sessão inexistente ou expirada.') => new ErroApi(401, m),
  semPermissao: () => new ErroApi(403, 'Não tem permissão para esta operação.'),
  naoEncontrado: (m = 'Recurso não encontrado.') => new ErroApi(404, m),
  conflito: (codigo, m) => new ErroApi(409, m, codigo),
};
