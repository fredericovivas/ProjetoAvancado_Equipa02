import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:gestao_cursos/models/app_exception.dart';
import 'package:gestao_cursos/models/inscricao.dart';
import 'package:gestao_cursos/repositories/repositorio_http.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

http.Response _json(int estado, Object corpo) => http.Response.bytes(
  utf8.encode(jsonEncode(corpo)),
  estado,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

Matcher _erro(TipoErro tipo) =>
    throwsA(isA<AppException>().having((e) => e.tipo, 'tipo', tipo));

const _cursoJson = {
  'id': 1,
  'nome': 'Programacao',
  'descricao': 'Introducao',
  'capacidade': 20,
  'vagas': 8,
};

/// Cria um repositório já com sessão iniciada; [resto] trata os outros pedidos.
Future<RepositorioHttp> _autenticado(
  Future<http.Response> Function(http.Request pedido) resto, {
  Duration tempoLimite = const Duration(seconds: 2),
}) async {
  final repo = RepositorioHttp(
    urlBase: 'https://api.exemplo.pt',
    tempoLimite: tempoLimite,
    cliente: MockClient((pedido) async {
      if (pedido.url.path == '/auth/login') {
        return _json(200, {
          'nome': 'Ana',
          'email': 'ana@exemplo.pt',
          'token': 'abc123',
        });
      }
      return resto(pedido);
    }),
  );
  await repo.iniciarSessao(email: 'ana@exemplo.pt', password: 'segredo');
  return repo;
}

void main() {
  test('depois do login, os pedidos levam o token e devolvem cursos', () async {
    final repo = await _autenticado((pedido) async {
      expect(pedido.headers['Authorization'], 'Bearer abc123');
      expect(pedido.url.path, '/cursos');
      return _json(200, [_cursoJson]);
    });

    final cursos = await repo.listarCursos();

    expect(cursos, hasLength(1));
    expect(cursos.first.vagas, 8);
    expect(cursos.first.completo, isFalse);
  });

  test('sem iniciar sessão, não há pedido e o erro é de sessão', () async {
    final repo = RepositorioHttp(
      urlBase: 'https://api.exemplo.pt',
      cliente: MockClient((_) async => fail('Não devia haver pedido')),
    );

    await expectLater(repo.listarCursos(), _erro(TipoErro.naoAutenticado));
  });

  test('401 no login significa credenciais inválidas', () async {
    final repo = RepositorioHttp(
      urlBase: 'https://api.exemplo.pt',
      cliente: MockClient((_) async => _json(401, {'mensagem': 'x'})),
    );

    await expectLater(
      repo.iniciarSessao(email: 'a@b.pt', password: 'x'),
      _erro(TipoErro.credenciaisInvalidas),
    );
  });

  test('401 fora do login significa sessão inválida', () async {
    final repo = await _autenticado((_) async => _json(401, {'mensagem': 'x'}));

    await expectLater(repo.listarCursos(), _erro(TipoErro.naoAutenticado));
  });

  test('409 distingue curso sem vagas e inscrição duplicada', () async {
    final semVagas = await _autenticado(
      (_) async => _json(409, {'codigo': 'SEM_VAGAS'}),
    );
    await expectLater(semVagas.inscrever(1), _erro(TipoErro.semVagas));

    final duplicada = await _autenticado(
      (_) async => _json(409, {'codigo': 'INSCRICAO_DUPLICADA'}),
    );
    await expectLater(
      duplicada.inscrever(1),
      _erro(TipoErro.inscricaoDuplicada),
    );
  });

  test('404 e erros do servidor são mapeados', () async {
    final naoExiste = await _autenticado((_) async => http.Response('', 404));
    await expectLater(naoExiste.obterCurso(99), _erro(TipoErro.naoEncontrado));

    final falha = await _autenticado((_) async => http.Response('', 500));
    await expectLater(falha.listarCursos(), _erro(TipoErro.erroServidor));
  });

  test('sem rede, é lançado um erro de rede', () async {
    final repo = await _autenticado(
      (_) async => throw const SocketException('sem rede'),
    );

    await expectLater(repo.listarCursos(), _erro(TipoErro.semRede));
  });

  test('um serviço que demora demasiado dá tempo esgotado', () async {
    final repo = await _autenticado((_) async {
      await Future<void>.delayed(const Duration(milliseconds: 300));
      return _json(200, []);
    }, tempoLimite: const Duration(milliseconds: 50));

    await expectLater(repo.listarCursos(), _erro(TipoErro.tempoEsgotado));
  });

  test('uma resposta que não é JSON válido dá erro claro', () async {
    final repo = await _autenticado(
      (_) async => http.Response('isto nao e json', 200),
    );

    await expectLater(repo.listarCursos(), _erro(TipoErro.desconhecido));
  });

  test('inscrever envia o curso e converte a inscrição', () async {
    final repo = await _autenticado((pedido) async {
      expect(pedido.method, 'POST');
      expect(pedido.url.path, '/inscricoes');
      expect(jsonDecode(pedido.body), {'cursoId': 1});
      return _json(201, {
        'id': 7,
        'cursoId': 1,
        'cursoNome': 'Programacao',
        'estado': 'ativa',
        'data': '2026-11-25T10:00:00Z',
      });
    });

    final inscricao = await repo.inscrever(1);

    expect(inscricao.id, 7);
    expect(inscricao.estado, EstadoInscricao.ativa);
    expect(inscricao.ativa, isTrue);
  });

  test('terminar sessão apaga o token', () async {
    final repo = await _autenticado((_) async => http.Response('', 204));

    await repo.terminarSessao();

    await expectLater(repo.listarCursos(), _erro(TipoErro.naoAutenticado));
  });
}
