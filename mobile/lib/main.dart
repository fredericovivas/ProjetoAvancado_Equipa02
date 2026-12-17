import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import 'app.dart';
import 'config/api_config.dart';
import 'providers/repositorio_provider.dart';
import 'repositories/cliente_http.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  http.Client? cliente;
  if (apiUrl.startsWith('https://') && confiarCertificadoDemo) {
    cliente = await criarClienteComCertificado();
  }

  runApp(
    ProviderScope(
      overrides: [
        if (cliente != null) clienteHttpProvider.overrideWithValue(cliente),
      ],
      child: const GestaoCursosApp(),
    ),
  );
}
