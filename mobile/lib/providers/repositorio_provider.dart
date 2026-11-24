import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../repositories/gestao_repository.dart';
import '../repositories/repositorio_exemplo.dart';

/// Ponto único de acesso aos dados.
/// Na Fase 7 passa a devolver o repositório que fala com a API.
final repositorioProvider = Provider<GestaoRepository>(
  (ref) => RepositorioExemplo(),
);
