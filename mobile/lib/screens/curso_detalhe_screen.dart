import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../models/curso.dart';
import '../models/inscricao.dart';
import '../providers/cursos_provider.dart';
import '../providers/inscricoes_provider.dart';
import '../widgets/dialogos.dart';

class CursoDetalheScreen extends ConsumerStatefulWidget {
  const CursoDetalheScreen({super.key, required this.cursoId});

  final int cursoId;

  @override
  ConsumerState<CursoDetalheScreen> createState() => _CursoDetalheScreenState();
}

class _CursoDetalheScreenState extends ConsumerState<CursoDetalheScreen> {
  bool _aProcessar = false;

  Future<void> _inscrever(Curso curso) async {
    if (_aProcessar) return;
    setState(() => _aProcessar = true);
    try {
      await ref.read(inscricoesProvider.notifier).inscrever(curso.id);
      if (mounted) {
        mostrarMensagem(context, 'Inscrição realizada em ${curso.nome}.');
      }
    } on AppException catch (erro) {
      if (mounted) mostrarMensagem(context, erro.mensagem);
    } finally {
      if (mounted) setState(() => _aProcessar = false);
    }
  }

  Future<void> _cancelar(Inscricao inscricao) async {
    if (_aProcessar) return;
    final confirmou = await confirmarCancelamento(context, inscricao.cursoNome);
    if (!confirmou || !mounted) return;

    setState(() => _aProcessar = true);
    try {
      await ref.read(inscricoesProvider.notifier).cancelar(inscricao.id);
      if (mounted) mostrarMensagem(context, 'Inscrição cancelada.');
    } on AppException catch (erro) {
      if (mounted) mostrarMensagem(context, erro.mensagem);
    } finally {
      if (mounted) setState(() => _aProcessar = false);
    }
  }

  Widget _botao(Curso curso, List<Inscricao>? inscricoes, Inscricao? ativa) {
    if (inscricoes == null) {
      return const FilledButton(
        onPressed: null,
        child: Text('A verificar a sua inscrição...'),
      );
    }
    if (ativa != null) {
      return OutlinedButton(
        onPressed: _aProcessar ? null : () => _cancelar(ativa),
        child: Text(_aProcessar ? 'A cancelar...' : 'Cancelar inscrição'),
      );
    }
    if (curso.completo) {
      return const FilledButton(onPressed: null, child: Text('Curso completo'));
    }
    return FilledButton(
      onPressed: _aProcessar ? null : () => _inscrever(curso),
      child: Text(_aProcessar ? 'A inscrever...' : 'Inscrever-me'),
    );
  }

  @override
  Widget build(BuildContext context) {
    final estadoCursos = ref.watch(cursosProvider);
    final cursos = estadoCursos is AsyncData<List<Curso>>
        ? estadoCursos.value
        : <Curso>[];
    final curso = cursos.where((c) => c.id == widget.cursoId).firstOrNull;

    final estadoInscricoes = ref.watch(inscricoesProvider);
    final inscricoes = estadoInscricoes is AsyncData<List<Inscricao>>
        ? estadoInscricoes.value
        : null;
    final ativa = inscricoes
        ?.where((i) => i.cursoId == widget.cursoId && i.ativa)
        .firstOrNull;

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
                const SizedBox(height: 24),
                if (ativa != null) ...[
                  Row(
                    children: [
                      Icon(Icons.check_circle, color: tema.colorScheme.primary),
                      const SizedBox(width: 8),
                      const Text('Está inscrito neste curso.'),
                    ],
                  ),
                  const SizedBox(height: 12),
                ],
                SizedBox(
                  width: double.infinity,
                  child: _botao(curso, inscricoes, ativa),
                ),
              ],
            ),
    );
  }
}
