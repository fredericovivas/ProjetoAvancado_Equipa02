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

Future<void> _preencherEEntrar(
  WidgetTester tester, {
  String email = 'participante@exemplo.pt',
  String password = 'abc',
}) async {
  await tester.enterText(find.byType(TextFormField).at(0), email);
  await tester.enterText(find.byType(TextFormField).at(1), password);
  await tester.tap(find.text('Entrar'));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('Sem sessão, mostra o ecrã de login', (tester) async {
    await tester.pumpWidget(_app());

    expect(find.text('Gestão de Cursos'), findsOneWidget);
    expect(find.byType(TextFormField), findsNWidgets(2));
    expect(find.text('Entrar'), findsOneWidget);
  });

  testWidgets('Campos vazios mostram mensagens de validação', (tester) async {
    await tester.pumpWidget(_app());

    await tester.tap(find.text('Entrar'));
    await tester.pump();

    expect(find.text('Indique um email válido.'), findsOneWidget);
    expect(find.text('Indique a palavra-passe.'), findsOneWidget);
  });

  testWidgets('Credenciais inválidas mostram erro', (tester) async {
    await tester.pumpWidget(_app());

    await _preencherEEntrar(tester, password: 'erro');

    expect(find.text('Email ou palavra-passe incorretos.'), findsOneWidget);
  });

  testWidgets('Login válido mostra a lista de cursos', (tester) async {
    await tester.pumpWidget(_app());

    await _preencherEEntrar(tester);

    expect(find.text('Programação em Flutter'), findsOneWidget);
    expect(find.text('Completo'), findsOneWidget);
  });

  testWidgets('Tocar num curso abre o detalhe', (tester) async {
    await tester.pumpWidget(_app());
    await _preencherEEntrar(tester);

    await tester.tap(find.text('Programação em Flutter'));
    await tester.pumpAndSettle();

    expect(find.text('Detalhe do curso'), findsOneWidget);
    expect(find.text('Vagas disponíveis'), findsOneWidget);
  });
}
