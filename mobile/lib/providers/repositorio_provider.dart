import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import '../config/api_config.dart';
import '../repositories/gestao_repository.dart';
import '../repositories/repositorio_exemplo.dart';
import '../repositories/repositorio_http.dart';

/// Cliente HTTP opcional (com o certificado de demonstração). Sem ele,
/// usa-se o cliente normal.
final clienteHttpProvider = Provider<http.Client?>((ref) => null);

/// Ponto único de acesso aos dados.
/// Sem API_URL, usa os dados de exemplo. Com API_URL, fala com a API.
final repositorioProvider = Provider<GestaoRepository>((ref) {
  if (apiUrl.isEmpty) return RepositorioExemplo();
  return RepositorioHttp(
    urlBase: apiUrl,
    cliente: ref.watch(clienteHttpProvider),
  );
});
