import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../models/sessao.dart';
import 'repositorio_provider.dart';

/// Sessão do utilizador. `null` significa que não há sessão iniciada.
class SessaoNotifier extends Notifier<Sessao?> {
  @override
  Sessao? build() => null;

  Future<void> iniciarSessao({
    required String email,
    required String password,
  }) async {
    final sessao = await ref
        .read(repositorioProvider)
        .iniciarSessao(email: email, password: password);
    state = sessao;
  }

  Future<void> terminarSessao() async {
    try {
      await ref.read(repositorioProvider).terminarSessao();
    } on AppException {
      // Mesmo sem rede, a sessão local termina.
    }
    state = null;
  }

  /// Chamado quando o serviço recusa a sessão (por exemplo, token expirado).
  void expirar() => state = null;
}

final sessaoProvider = NotifierProvider<SessaoNotifier, Sessao?>(
  SessaoNotifier.new,
);
