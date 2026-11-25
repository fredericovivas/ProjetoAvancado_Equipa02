import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import '../models/app_exception.dart';
import '../models/curso.dart';
import '../models/inscricao.dart';
import '../models/sessao.dart';
import 'gestao_repository.dart';

/// Repositório que comunica com a API por HTTP e JSON.
///
/// Contrato (proposto, a confirmar com o responsável pela API):
///   POST /auth/login               {email, password} -> {nome, email, token}
///   POST /auth/logout
///   GET  /cursos                   -> [{id, nome, descricao, capacidade, vagas}]
///   GET  /cursos/{id}
///   GET  /inscricoes/minhas        -> [{id, cursoId, cursoNome, estado, data}]
///   POST /inscricoes               {cursoId} -> inscrição criada
///   POST /inscricoes/{id}/cancelar
/// Erros: 400, 401, 403, 404, 409 e 5xx. Em 409, o campo "codigo" distingue
/// SEM_VAGAS de INSCRICAO_DUPLICADA. O campo "mensagem" é opcional.
class RepositorioHttp implements GestaoRepository {
  RepositorioHttp({
    required String urlBase,
    http.Client? cliente,
    this.tempoLimite = const Duration(seconds: 10),
  }) : _base = urlBase.endsWith('/')
           ? urlBase.substring(0, urlBase.length - 1)
           : urlBase,
       _cliente = cliente ?? http.Client();

  final String _base;
  final http.Client _cliente;
  final Duration tempoLimite;

  /// O token só existe em memória.
  String? _token;

  @override
  Future<Sessao> iniciarSessao({
    required String email,
    required String password,
  }) async {
    final resposta = await _enviar(
      'POST',
      '/auth/login',
      corpo: {'email': email, 'password': password},
      autenticado: false,
      emLogin: true,
    );
    final sessao = _converter(() => Sessao.fromJson(_objeto(resposta)));
    _token = sessao.token;
    return sessao;
  }

  @override
  Future<void> terminarSessao() async {
    try {
      await _enviar('POST', '/auth/logout');
    } finally {
      _token = null;
    }
  }

  @override
  Future<List<Curso>> listarCursos() async {
    final resposta = await _enviar('GET', '/cursos');
    return _converter(
      () =>
          _lista(resposta)
              .map((e) => Curso.fromJson(e as Map<String, dynamic>))
              .toList(),
    );
  }

  @override
  Future<Curso> obterCurso(int id) async {
    final resposta = await _enviar('GET', '/cursos/$id');
    return _converter(() => Curso.fromJson(_objeto(resposta)));
  }

  @override
  Future<List<Inscricao>> listarMinhasInscricoes() async {
    final resposta = await _enviar('GET', '/inscricoes/minhas');
    return _converter(
      () =>
          _lista(resposta)
              .map((e) => Inscricao.fromJson(e as Map<String, dynamic>))
              .toList(),
    );
  }

  @override
  Future<Inscricao> inscrever(int cursoId) async {
    final resposta = await _enviar(
      'POST',
      '/inscricoes',
      corpo: {'cursoId': cursoId},
    );
    return _converter(() => Inscricao.fromJson(_objeto(resposta)));
  }

  @override
  Future<void> cancelarInscricao(int inscricaoId) async {
    await _enviar('POST', '/inscricoes/$inscricaoId/cancelar');
  }

  // ---------------------------------------------------------------------
  // Envio e tratamento de falhas
  // ---------------------------------------------------------------------

  Future<http.Response> _enviar(
    String metodo,
    String caminho, {
    Map<String, Object?>? corpo,
    bool autenticado = true,
    bool emLogin = false,
  }) async {
    final pedido = http.Request(metodo, Uri.parse('$_base$caminho'));
    pedido.headers['Accept'] = 'application/json';
    if (corpo != null) {
      pedido.headers['Content-Type'] = 'application/json; charset=utf-8';
      pedido.body = jsonEncode(corpo);
    }
    if (autenticado) {
      final token = _token;
      if (token == null) {
        throw const AppException(
          TipoErro.naoAutenticado,
          'Sessão inválida. Inicie sessão novamente.',
        );
      }
      pedido.headers['Authorization'] = 'Bearer $token';
    }

    final http.Response resposta;
    try {
      final fluxo = await _cliente.send(pedido).timeout(tempoLimite);
      resposta = await http.Response.fromStream(fluxo).timeout(tempoLimite);
    } on TimeoutException {
      throw const AppException(
        TipoErro.tempoEsgotado,
        'O serviço demorou demasiado a responder. Tente novamente.',
      );
    } on HandshakeException {
      throw const AppException(
        TipoErro.semRede,
        'Não foi possível estabelecer uma ligação segura ao serviço.',
      );
    } on IOException {
      throw const AppException(
        TipoErro.semRede,
        'Sem ligação ao serviço. Verifique a rede e tente novamente.',
      );
    } on http.ClientException {
      throw const AppException(
        TipoErro.semRede,
        'Sem ligação ao serviço. Verifique a rede e tente novamente.',
      );
    }

    _verificar(resposta, emLogin: emLogin);
    return resposta;
  }

  /// Converte os códigos de estado HTTP em erros com mensagem clara.
  void _verificar(http.Response resposta, {required bool emLogin}) {
    final estado = resposta.statusCode;
    if (estado >= 200 && estado < 300) return;

    final dados = _tentarObjeto(resposta);
    final mensagemApi = dados?['mensagem'];
    final mensagem = mensagemApi is String && mensagemApi.isNotEmpty
        ? mensagemApi
        : null;
    final codigo = dados?['codigo'];

    if (estado == 400 || estado == 422) {
      throw AppException(
        TipoErro.pedidoInvalido,
        mensagem ?? 'O pedido não é válido.',
      );
    }
    if (estado == 401) {
      throw emLogin
          ? const AppException(
              TipoErro.credenciaisInvalidas,
              'Email ou palavra-passe incorretos.',
            )
          : const AppException(
              TipoErro.naoAutenticado,
              'Sessão inválida. Inicie sessão novamente.',
            );
    }
    if (estado == 403) {
      throw const AppException(
        TipoErro.semPermissao,
        'Não tem permissão para esta operação.',
      );
    }
    if (estado == 404) {
      throw AppException(
        TipoErro.naoEncontrado,
        mensagem ?? 'O recurso não foi encontrado.',
      );
    }
    if (estado == 409) {
      if (codigo == 'SEM_VAGAS') {
        throw AppException(
          TipoErro.semVagas,
          mensagem ?? 'Este curso já não tem vagas.',
        );
      }
      if (codigo == 'INSCRICAO_DUPLICADA') {
        throw AppException(
          TipoErro.inscricaoDuplicada,
          mensagem ?? 'Já está inscrito neste curso.',
        );
      }
      throw AppException(
        TipoErro.conflito,
        mensagem ?? 'A operação não é possível neste momento.',
      );
    }
    if (estado >= 500) {
      throw const AppException(
        TipoErro.erroServidor,
        'O serviço está com problemas. Tente mais tarde.',
      );
    }
    throw AppException(
      TipoErro.desconhecido,
      'Ocorreu um erro inesperado ($estado).',
    );
  }

  // ---------------------------------------------------------------------
  // Conversão de JSON
  // ---------------------------------------------------------------------

  Map<String, dynamic>? _tentarObjeto(http.Response resposta) {
    try {
      final valor = jsonDecode(utf8.decode(resposta.bodyBytes));
      return valor is Map<String, dynamic> ? valor : null;
    } catch (_) {
      return null;
    }
  }

  Map<String, dynamic> _objeto(http.Response resposta) =>
      jsonDecode(utf8.decode(resposta.bodyBytes)) as Map<String, dynamic>;

  List<dynamic> _lista(http.Response resposta) =>
      jsonDecode(utf8.decode(resposta.bodyBytes)) as List<dynamic>;

  /// Qualquer falha ao interpretar a resposta vira uma mensagem clara.
  T _converter<T>(T Function() conversao) {
    try {
      return conversao();
    } catch (_) {
      throw const AppException(
        TipoErro.desconhecido,
        'Resposta inesperada do serviço.',
      );
    }
  }
}
