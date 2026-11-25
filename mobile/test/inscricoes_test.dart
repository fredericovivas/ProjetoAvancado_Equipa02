import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gestao_cursos/app.dart';
import 'package:gestao_cursos/providers/repositorio_provider.dart';
import 'package:gestao_cursos/repositories/repositorio_exemplo.dart';

Widget _app() => ProviderScope(
  overrides: [
    repositorioProvider.overrideWithValue(
      RepositorioExemplo(atraso: Duration.zero),
    ),
  ],
  child: const GestaoCursosApp(),
);

Future<void> _entrar(WidgetTester tester) async {
  await tester.pumpWidget(_app());
  await tester.enterText(
    find.byType(TextFormField).at(0),
    'participante@exemplo.pt',
  );
  await tester.enterText(find.byType(TextFormField).at(1), 'abc');
  await tester.tap(find.text('Entrar'));
  await tester.pumpAndSettle();
}

Future<void> _abrirCurso(WidgetTester tester, String nome) async {
  await tester.tap(find.text(nome));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('Inscrever-se num curso com vagas', (tester) async {
    await _entrar(tester);
    await _abrirCurso(tester, 'Programação em Flutter');

    await tester.tap(find.text('Inscrever-me'));
    await tester.pumpAndSettle();

    expect(
      find.text('Inscrição realizada em Programação em Flutter.'),
      findsOneWidget,
    );
    expect(find.text('Cancelar inscrição'), findsOneWidget);
    expect(find.text('Está inscrito neste curso.'), findsOneWidget);
  });

  testWidgets('Curso completo não permite inscrição', (tester) async {
    await _entrar(tester);
    await _abrirCurso(tester, 'Administração de Windows Server');

    expect(find.text('Curso completo'), findsOneWidget);
    expect(find.text('Inscrever-me'), findsNothing);
  });

  testWidgets('Sem inscrições, mostra a mensagem de lista vazia', (
    tester,
  ) async {
    await _entrar(tester);

    await tester.tap(find.text('Minhas inscrições'));
    await tester.pumpAndSettle();

    expect(find.text('Ainda não tem inscrições.'), findsOneWidget);
  });

  testWidgets('Cancelar uma inscrição a partir da lista', (tester) async {
    await _entrar(tester);
    await _abrirCurso(tester, 'Programação em Flutter');
    await tester.tap(find.text('Inscrever-me'));
    await tester.pumpAndSettle();
    await tester.pageBack();
    await tester.pumpAndSettle();

    await tester.tap(find.text('Minhas inscrições'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cancelar'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cancelar inscrição'));
    await tester.pumpAndSettle();

    expect(find.text('Inscrição cancelada.'), findsOneWidget);
    expect(find.text('Cancelada'), findsOneWidget);
  });
}
