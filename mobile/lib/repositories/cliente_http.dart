import 'dart:io';

import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:http/io_client.dart';

const String _certificado = 'assets/certs/api-demo.crt';

/// Cliente HTTP que só confia no certificado de demonstração da API.
/// Limitação conhecida: um certificado autoassinado serve só para a
/// demonstração. Num ambiente real usar-se-ia um certificado de uma
/// autoridade reconhecida.
Future<http.Client> criarClienteComCertificado() async {
  final dados = await rootBundle.load(_certificado);
  final contexto = SecurityContext(withTrustedRoots: false)
    ..setTrustedCertificatesBytes(
      dados.buffer.asUint8List(dados.offsetInBytes, dados.lengthInBytes),
    );
  return IOClient(HttpClient(context: contexto));
}
