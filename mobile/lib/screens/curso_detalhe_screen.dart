import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/curso.dart';
import '../providers/cursos_provider.dart';

class CursoDetalheScreen extends ConsumerWidget {
  const CursoDetalheScreen({super.key, required this.cursoId});

  final int cursoId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final estado = ref.watch(cursosProvider);
    final cursos = estado is AsyncData<List<Curso>> ? estado.value : <Curso>[];
    final curso = cursos.where((c) => c.id == cursoId).firstOrNull;
    final tema = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('Detalhe do curso')),
      body: curso == null
          ? const Center(child: Text('O curso já não está disponível.'))
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(curso.nome, style: tema.textTheme.headlineSmall),
                const SizedBox(height: 12),
                Text(curso.descricao),
                const SizedBox(height: 24),
                Card(
                  child: Column(
                    children: [
                      ListTile(
                        leading: const Icon(Icons.groups),
                        title: const Text('Capacidade'),
                        trailing: Text('${curso.capacidade}'),
                      ),
                      ListTile(
                        leading: const Icon(Icons.event_seat),
                        title: const Text('Vagas disponíveis'),
                        trailing: curso.completo
                            ? const Chip(label: Text('Completo'))
                            : Text('${curso.vagas}'),
                      ),
                    ],
                  ),
                ),
              ],
            ),
    );
  }
}
