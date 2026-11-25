import 'package:flutter/material.dart';

import '../models/curso.dart';

class CursoCard extends StatelessWidget {
  const CursoCard({super.key, required this.curso, required this.aoToque});

  final Curso curso;
  final VoidCallback aoToque;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        onTap: aoToque,
        title: Text(curso.nome),
        subtitle: Text('Vagas: ${curso.vagas} de ${curso.capacidade}'),
        trailing: curso.completo
            ? const Chip(label: Text('Completo'))
            : const Icon(Icons.chevron_right),
      ),
    );
  }
}
