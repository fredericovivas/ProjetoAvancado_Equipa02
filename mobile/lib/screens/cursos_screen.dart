import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../providers/cursos_provider.dart';
import '../widgets/curso_card.dart';
import '../widgets/estado_erro.dart';
import 'curso_detalhe_screen.dart';

class CursosScreen extends ConsumerWidget {
  const CursosScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final estado = ref.watch(cursosProvider);

    return estado.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (erro, _) => EstadoErro(
        mensagem: erro is AppException
            ? erro.mensagem
            : 'Não foi possível carregar os cursos.',
        aoTentarDeNovo: () => ref.read(cursosProvider.notifier).recarregar(),
      ),
      data: (cursos) {
        if (cursos.isEmpty) {
          return const Center(child: Text('Não existem cursos disponíveis.'));
        }
        return RefreshIndicator(
          onRefresh: () => ref.read(cursosProvider.notifier).carregar(),
          child: ListView.builder(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(12),
            itemCount: cursos.length,
            itemBuilder: (context, indice) {
              final curso = cursos[indice];
              return CursoCard(
                key: ValueKey(curso.id),
                curso: curso,
                aoToque: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => CursoDetalheScreen(cursoId: curso.id),
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }
}
