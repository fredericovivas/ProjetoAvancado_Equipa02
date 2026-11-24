import 'package:flutter_test/flutter_test.dart';
import 'package:gestao_cursos/models/app_exception.dart';
import 'package:gestao_cursos/repositories/repositorio_exemplo.dart';

Matcher erro(TipoErro tipo) =>
    throwsA(isA<AppException>().having((e) => e.tipo, 'tipo', tipo));

void main() {
  late RepositorioExemplo repo;

  setUp(() async {
    repo = RepositorioExemplo(atraso: Duration.zero);
    await repo.iniciarSessao(email: 'participante@exemplo.pt', password: 'abc');
  });

  test('inscrever reduz as vagas e cancelar liberta-as', () async {
    final antes = await repo.obterCurso(1);
    final inscricao = await repo.inscrever(1);
    expect((await repo.obterCurso(1)).vagas, antes.vagas - 1);

    await repo.cancelarInscricao(inscricao.id);
    expect((await repo.obterCurso(1)).vagas, antes.vagas);
  });

  test('inscrição repetida no mesmo curso é rejeitada', () async {
    await repo.inscrever(1);
    await expectLater(repo.inscrever(1), erro(TipoErro.inscricaoDuplicada));
  });

  test('inscrição num curso sem vagas é rejeitada', () async {
    await expectLater(repo.inscrever(2), erro(TipoErro.semVagas));
  });

  test('depois de cancelar, é possível voltar a inscrever-se', () async {
    final inscricao = await repo.inscrever(1);
    await repo.cancelarInscricao(inscricao.id);
    await expectLater(repo.inscrever(1), completes);
  });

  test('sem sessão, os pedidos são recusados', () async {
    final semSessao = RepositorioExemplo(atraso: Duration.zero);
    await expectLater(semSessao.listarCursos(), erro(TipoErro.naoAutenticado));
  });

  test('credenciais inválidas são rejeitadas', () async {
    final novo = RepositorioExemplo(atraso: Duration.zero);
    await expectLater(
      novo.iniciarSessao(email: 'participante@exemplo.pt', password: 'erro'),
      erro(TipoErro.credenciaisInvalidas),
    );
  });

  test('sem rede, é lançado um erro de rede', () async {
    repo.simularSemRede = true;
    await expectLater(repo.listarCursos(), erro(TipoErro.semRede));
  });
}
