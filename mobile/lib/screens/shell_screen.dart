import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../providers/sessao_provider.dart';
import 'cursos_screen.dart';
import 'inscricoes_screen.dart';

/// Estrutura principal depois do login: dois separadores e terminar sessão.
class ShellScreen extends ConsumerStatefulWidget {
  const ShellScreen({super.key});

  @override
  ConsumerState<ShellScreen> createState() => _ShellScreenState();
}

class _ShellScreenState extends ConsumerState<ShellScreen> {
  int _indice = 0;

  static const _titulos = ['Cursos', 'Minhas inscrições'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_titulos[_indice]),
        actions: [
          IconButton(
            tooltip: 'Terminar sessão',
            icon: const Icon(Icons.logout),
            onPressed: () => ref.read(sessaoProvider.notifier).terminarSessao(),
          ),
        ],
      ),
      body: IndexedStack(
        index: _indice,
        children: const [CursosScreen(), InscricoesScreen()],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _indice,
        onDestinationSelected: (i) => setState(() => _indice = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.school_outlined),
            selectedIcon: Icon(Icons.school),
            label: 'Cursos',
          ),
          NavigationDestination(
            icon: Icon(Icons.list_alt_outlined),
            selectedIcon: Icon(Icons.list_alt),
            label: 'Minhas inscrições',
          ),
        ],
      ),
    );
  }
}
