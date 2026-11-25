import 'package:flutter/material.dart';

/// Mostra uma mensagem breve, substituindo a anterior.
void mostrarMensagem(BuildContext context, String texto) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(texto)));
}

/// Pede confirmação antes de cancelar uma inscrição (ação destrutiva).
Future<bool> confirmarCancelamento(
  BuildContext context,
  String cursoNome,
) async {
  final resultado = await showDialog<bool>(
    context: context,
    builder: (contexto) => AlertDialog(
      title: const Text('Cancelar inscrição?'),
      content: Text(
        'A vaga em "$cursoNome" ficará disponível para outros participantes.',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(contexto).pop(false),
          child: const Text('Manter'),
        ),
        FilledButton(
          onPressed: () => Navigator.of(contexto).pop(true),
          child: const Text('Cancelar inscrição'),
        ),
      ],
    ),
  );
  return resultado ?? false;
}
