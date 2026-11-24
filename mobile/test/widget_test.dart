import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gestao_cursos/app.dart';

void main() {
  testWidgets('A aplicação arranca e mostra o ecrã inicial', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: GestaoCursosApp()));

    expect(find.text('Gestão de Cursos'), findsOneWidget);
    expect(find.text('Aplicação em construção'), findsOneWidget);
  });
}
