import '../models/curso.dart';
import '../models/inscricao.dart';
import '../models/sessao.dart';

/// Contrato de acesso aos dados. Os ecrãs só conhecem esta interface,
/// por isso trocar os dados de exemplo pela API não os altera.
/// Em caso de falha, as operações lançam [AppException].
abstract interface class GestaoRepository {
  Future<Sessao> iniciarSessao({
    required String email,
    required String password,
  });

  Future<void> terminarSessao();

  Future<List<Curso>> listarCursos();

  Future<Curso> obterCurso(int id);

  Future<List<Inscricao>> listarMinhasInscricoes();

  Future<Inscricao> inscrever(int cursoId);

  Future<void> cancelarInscricao(int inscricaoId);
}
