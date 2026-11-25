import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/sessao.dart';
import '../providers/cursos_provider.dart';
import '../providers/inscricoes_provider.dart';
import '../providers/sessao_provider.dart';
import 'login_screen.dart';
import 'shell_screen.dart';

/// Decide o que mostrar: login se não há sessão, ecrã principal se há.
class RaizScreen extends ConsumerWidget {
  const RaizScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.listen<Sessao?>(sessaoProvider, (anterior, atual) {
      if (atual == null) {
        // Sessão terminada ou expirada: volta ao início e limpa os dados.
        Navigator.of(context).popUntil((rota) => rota.isFirst);
        ref.invalidate(cursosProvider);
        ref.invalidate(inscricoesProvider);
      }
    });

    final sessao = ref.watch(sessaoProvider);
    return sessao == null ? const LoginScreen() : const ShellScreen();
  }
}
