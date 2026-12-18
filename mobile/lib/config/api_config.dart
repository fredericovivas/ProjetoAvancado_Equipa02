/// URL base da API, definido ao executar a app (não fica no código):
///   flutter run -d ID --dart-define=API_URL=https://endereco:porta
/// Se estiver vazio, a app usa os dados de exemplo.
const String apiUrl = String.fromEnvironment('API_URL');

/// Só para a demonstração: a app confia apenas no certificado incluído em
/// assets/certs/api-demo.crt. Ativar com --dart-define=CONFIAR_CERT_DEMO=true
const bool confiarCertificadoDemo = bool.fromEnvironment('CONFIAR_CERT_DEMO');
