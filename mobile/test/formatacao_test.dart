import 'package:flutter_test/flutter_test.dart';
import 'package:gestao_cursos/utils/formatacao.dart';

void main() {
  test('formatarData usa dois dígitos no dia e no mês', () {
    expect(formatarData(DateTime(2026, 11, 5)), '05/11/2026');
    expect(formatarData(DateTime(2027, 1, 15)), '15/01/2027');
  });
}
