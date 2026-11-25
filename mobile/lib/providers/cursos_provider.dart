import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../models/curso.dart';
import 'repositorio_provider.dart';
import 'sessao_provider.dart';

/// Lista de cursos com os estados: a carregar, dados e erro.
class CursosNotifier extends Notifier<AsyncValue<List<Curso>>> {
  bool _ativo = true;

  @override
  AsyncValue<List<Curso>> build() {
    _ativo = true;
    ref.onDispose(() => _ativo = false);
    Future.microtask(carregar);
    return const AsyncValue.loading();
  }

  Future<void> carregar() async {
    try {
      final cursos = await ref.read(repositorioProvider).listarCursos();
      if (_ativo) state = AsyncValue.data(cursos);
    } on AppException catch (erro, pilha) {
      if (!_ativo) return;
      if (erro.tipo == TipoErro.naoAutenticado) {
        ref.read(sessaoProvider.notifier).expirar();
        return;
      }
      state = AsyncValue.error(erro, pilha);
    }
  }

  /// Volta ao estado "a carregar" e pede os dados outra vez.
  Future<void> recarregar() async {
    state = const AsyncValue.loading();
    await carregar();
  }
}

final cursosProvider =
    NotifierProvider<CursosNotifier, AsyncValue<List<Curso>>>(
      CursosNotifier.new,
    );
