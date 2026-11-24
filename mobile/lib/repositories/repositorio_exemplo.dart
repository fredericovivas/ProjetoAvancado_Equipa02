import '../models/app_exception.dart';
import '../models/curso.dart';
import '../models/inscricao.dart';
import '../models/sessao.dart';
import 'gestao_repository.dart';

class _CursoDados {
  const _CursoDados(
    this.id,
    this.nome,
    this.descricao,
    this.capacidade,
    this.ocupadasPorOutros,
  );

  final int id;
  final String nome;
  final String descricao;
  final int capacidade;
  final int ocupadasPorOutros;
}

/// Repositório de exemplo, só para desenvolvimento e testes.
/// Os dados são fictícios e vivem em memória. Imita as regras do serviço
/// central: sem duplicações e sem inscrições acima da capacidade.
///
/// Para simular credenciais inválidas, usar a palavra-passe "erro".
class RepositorioExemplo implements GestaoRepository {
  RepositorioExemplo({
    this.atraso = const Duration(milliseconds: 400),
    this.simularSemRede = false,
  });

  final Duration atraso;
  bool simularSemRede;

  static const List<_CursoDados> _cursos = [
    _CursoDados(
      1,
      'Programação em Flutter',
      'Introdução ao desenvolvimento móvel com Flutter e Dart.',
      20,
      12,
    ),
    _CursoDados(
      2,
      'Administração de Windows Server',
      'Serviços, permissões, registos e cópias de segurança.',
      15,
      15,
    ),
    _CursoDados(
      3,
      'Segurança e Criptografia Aplicada',
      'Autenticação, hash de palavras-passe e proteção de comunicações.',
      25,
      10,
    ),
    _CursoDados(
      4,
      'Git e Desenvolvimento Colaborativo',
      'Ramos, pull requests e revisão de código em equipa.',
      30,
      5,
    ),
  ];

  final List<Inscricao> _inscricoes = [];
  int _proximoId = 1;
  Sessao? _sessao;

  Future<void> _simularRede() async {
    await Future<void>.delayed(atraso);
    if (simularSemRede) {
      throw const AppException(
        TipoErro.semRede,
        'Sem ligação. Verifique a rede e tente novamente.',
      );
    }
  }

  void _exigirSessao() {
    if (_sessao == null) {
      throw const AppException(
        TipoErro.naoAutenticado,
        'Sessão inválida. Inicie sessão novamente.',
      );
    }
  }

  _CursoDados _dados(int id) {
    for (final curso in _cursos) {
      if (curso.id == id) return curso;
    }
    throw const AppException(
      TipoErro.naoEncontrado,
      'O curso não foi encontrado.',
    );
  }

  int _ativasNoCurso(int cursoId) =>
      _inscricoes.where((i) => i.cursoId == cursoId && i.ativa).length;

  Curso _paraCurso(_CursoDados d) => Curso(
    id: d.id,
    nome: d.nome,
    descricao: d.descricao,
    capacidade: d.capacidade,
    vagas: d.capacidade - d.ocupadasPorOutros - _ativasNoCurso(d.id),
  );

  @override
  Future<Sessao> iniciarSessao({
    required String email,
    required String password,
  }) async {
    await _simularRede();
    if (!email.contains('@') || password.isEmpty) {
      throw const AppException(
        TipoErro.pedidoInvalido,
        'Indique um email e uma palavra-passe válidos.',
      );
    }
    if (password == 'erro') {
      throw const AppException(
        TipoErro.credenciaisInvalidas,
        'Email ou palavra-passe incorretos.',
      );
    }
    final sessao = Sessao(
      nome: 'Participante de exemplo',
      email: email.trim(),
      token: 'token-de-exemplo',
    );
    _sessao = sessao;
    return sessao;
  }

  @override
  Future<void> terminarSessao() async {
    await _simularRede();
    _sessao = null;
  }

  @override
  Future<List<Curso>> listarCursos() async {
    await _simularRede();
    _exigirSessao();
    return _cursos.map(_paraCurso).toList();
  }

  @override
  Future<Curso> obterCurso(int id) async {
    await _simularRede();
    _exigirSessao();
    return _paraCurso(_dados(id));
  }

  @override
  Future<List<Inscricao>> listarMinhasInscricoes() async {
    await _simularRede();
    _exigirSessao();
    return List<Inscricao>.of(_inscricoes.reversed);
  }

  @override
  Future<Inscricao> inscrever(int cursoId) async {
    await _simularRede();
    _exigirSessao();
    final dados = _dados(cursoId);
    if (_inscricoes.any((i) => i.cursoId == cursoId && i.ativa)) {
      throw const AppException(
        TipoErro.inscricaoDuplicada,
        'Já está inscrito neste curso.',
      );
    }
    if (_paraCurso(dados).completo) {
      throw const AppException(
        TipoErro.semVagas,
        'Este curso já não tem vagas.',
      );
    }
    final nova = Inscricao(
      id: _proximoId++,
      cursoId: cursoId,
      cursoNome: dados.nome,
      estado: EstadoInscricao.ativa,
      data: DateTime.now(),
    );
    _inscricoes.add(nova);
    return nova;
  }

  @override
  Future<void> cancelarInscricao(int inscricaoId) async {
    await _simularRede();
    _exigirSessao();
    final indice = _inscricoes.indexWhere((i) => i.id == inscricaoId);
    if (indice < 0) {
      throw const AppException(
        TipoErro.naoEncontrado,
        'A inscrição não foi encontrada.',
      );
    }
    if (!_inscricoes[indice].ativa) {
      throw const AppException(
        TipoErro.pedidoInvalido,
        'A inscrição já está cancelada.',
      );
    }
    _inscricoes[indice] = _inscricoes[indice].copyWith(
      estado: EstadoInscricao.cancelada,
    );
  }
}
