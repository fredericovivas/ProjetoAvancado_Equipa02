import 'package:flutter/material.dart';

/// Ecrã provisório. Será substituído pelo ecrã de login (Fase 4).
class InicioScreen extends StatelessWidget {
  const InicioScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Gestão de Cursos')),
      body: const Center(child: Text('Aplicação em construção')),
    );
  }
}
