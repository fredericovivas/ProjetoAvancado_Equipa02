/// Tipos de erro que a aplicação sabe explicar ao utilizador.
enum TipoErro {
  semRede,
  tempoEsgotado,
  naoAutenticado,
  credenciaisInvalidas,
  naoEncontrado,
  inscricaoDuplicada,
  semVagas,
  pedidoInvalido,
  desconhecido,
}

/// Erro com uma mensagem já pronta para mostrar ao utilizador,
/// sem detalhes técnicos.
class AppException implements Exception {
  const AppException(this.tipo, this.mensagem);

  final TipoErro tipo;
  final String mensagem;

  @override
  String toString() => mensagem;
}
