# Aplicação móvel (participantes)

Consulta de cursos e gestão de inscrições, sempre através da API.

**Tecnologia:** Flutter e Dart (apenas Android).

## Como executar
1. `cd mobile`
2. `flutter pub get`
3. `flutter run -d <id do dispositivo>` (ver ids com `flutter devices`)

## Estrutura de `lib/`
| Pasta | Responsabilidade |
|---|---|
| `screens/` | Ecrãs |
| `widgets/` | Componentes visuais reutilizáveis |
| `models/` | Modelos de dados (Curso, Inscrição, Sessão) |
| `repositories/` | Acesso a dados por contrato (exemplo ou HTTP) |
| `providers/` | Estado da aplicação (Riverpod) |

## Verificações
`flutter analyze` e `flutter test`.

## Dados de exemplo e API
Por defeito, a app usa dados de exemplo (sem rede). Para a ligar à API:
`flutter run -d <id> --dart-define=API_URL=https://endereco:porta`

Falhas de comunicação (sem rede, tempo esgotado, sessão expirada, erro do serviço)
são tratadas em `lib/repositories/repositorio_http.dart` e mostram mensagens claras.