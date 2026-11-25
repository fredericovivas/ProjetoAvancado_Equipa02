import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../models/app_exception.dart';
import '../models/inscricao.dart';
import '../providers/inscricoes_provider.dart';
import '../utils/formatacao.dart';
import '../widgets/dialogos.dart';
import '../widgets/estado_erro.dart';

class InscricoesScreen extends ConsumerStatefulWidget {
  const InscricoesScreen({super.key});

  @override
  ConsumerState<InscricoesScreen> createState() => _InscricoesScreenState();
}

class _InscricoesScreenState extends ConsumerState<InscricoesScreen> {
  int? _aCancelarId;

  Future<void> _cancelar(Inscricao inscricao) async {
    if (_aCancelarId != null) return;
    final confirmou = await confirmarCancelamento(context, inscricao.cursoNome);
    if (!confirmou || !mounted) return;

    setState(() => _aCancelarId = inscricao.id);
    try {
      await ref.read(inscricoesProvider.notifier).cancelar(inscricao.id);
      if (mounted) mostrarMensagem(context, 'Inscrição cancelada.');
    } on AppException catch (erro) {
      if (mounted) mostrarMensagem(context, erro.mensagem);
    } finally {
      if (mounted) setState(() => _aCancelarId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final estado = ref.watch(inscricoesProvider);

    return estado.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (erro, _) => EstadoErro(
        mensagem: erro is AppException
            ? erro.mensagem
            : 'Não foi possível carregar as suas inscrições.',
        aoTentarDeNovo: () =>
            ref.read(inscricoesProvider.notifier).recarregar(),
      ),
      data: (inscricoes) {
        if (inscricoes.isEmpty) {
          return const Center(child: Text('Ainda não tem inscrições.'));
        }
        return RefreshIndicator(
          onRefresh: () => ref.read(inscricoesProvider.notifier).carregar(),
          child: ListView.builder(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(12),
            itemCount: inscricoes.length,
            itemBuilder: (context, indice) {
              final inscricao = inscricoes[indice];
              return Card(
                key: ValueKey(inscricao.id),
                child: ListTile(
                  leading: Icon(
                    inscricao.ativa
                        ? Icons.check_circle
                        : Icons.cancel_outlined,
                  ),
                  title: Text(inscricao.cursoNome),
                  subtitle: Text(
                    'Inscrição em ${formatarData(inscricao.data)}',
                  ),
                  trailing: !inscricao.ativa
                      ? const Chip(label: Text('Cancelada'))
                      : _aCancelarId == inscricao.id
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : TextButton(
                          onPressed: () => _cancelar(inscricao),
                          child: const Text('Cancelar'),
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
