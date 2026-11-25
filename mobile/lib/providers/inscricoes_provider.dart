import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../models/inscricao.dart';
import 'cursos_provider.dart';
import 'repositorio_provider.dart';
import 'sessao_provider.dart';

class InscricoesNotifier extends Notifier<AsyncValue<List<Inscricao>>> {
  bool _ativo = true;

  @override
  AsyncValue<List<Inscricao>> build() {
    _ativo = true;
    ref.onDispose(() => _ativo = false);
    Future.microtask(carregar);
    return const AsyncValue.loading();
  }

  Future<void> carregar() async {
    try {
      final lista = await ref
          .read(repositorioProvider)
          .listarMinhasInscricoes();
      if (_ativo) state = AsyncValue.data(lista);
    } on AppException catch (erro, pilha) {
      if (!_ativo) return;
      if (erro.tipo == TipoErro.naoAutenticado) {
        ref.read(sessaoProvider.notifier).expirar();
        return;
      }
      state = AsyncValue.error(erro, pilha);
    }
  }

  Future<void> recarregar() async {
    state = const AsyncValue.loading();
    await carregar();
  }

  /// Regista a inscrição. Em caso de erro lança [AppException].
  Future<void> inscrever(int cursoId) =>
      _executar(() => ref.read(repositorioProvider).inscrever(cursoId));

  /// Cancela a inscrição. Em caso de erro lança [AppException].
  Future<void> cancelar(int inscricaoId) => _executar(
    () => ref.read(repositorioProvider).cancelarInscricao(inscricaoId),
  );

  Future<void> _executar(Future<void> Function() acao) async {
    try {
      await acao();
    } on AppException catch (erro) {
      if (erro.tipo == TipoErro.naoAutenticado) {
        ref.read(sessaoProvider.notifier).expirar();
      }
      rethrow;
    }
    // Inscrever ou cancelar altera as vagas: atualizar as duas listas.
    await Future.wait([
      carregar(),
      ref.read(cursosProvider.notifier).carregar(),
    ]);
  }
}

final inscricoesProvider =
    NotifierProvider<InscricoesNotifier, AsyncValue<List<Inscricao>>>(
      InscricoesNotifier.new,
    );
