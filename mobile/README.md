# Aplicação móvel (participantes)

Aplicação Flutter para o participante: entrar, ver os cursos, ver o detalhe e as vagas, inscrever-se, cancelar e consultar as suas inscrições. Fala **sempre** com a API; não tem base de dados própria.

**Tecnologia:** Flutter e Dart (apenas Android), Riverpod para o estado e o pacote `http`.

## Funcionalidades

- Início e fim de sessão (a sessão fica só em memória: ao fechar a app, volta-se a entrar).
- Lista e detalhe de cursos, com as vagas calculadas pela API e a indicação «Completo».
- Inscrever e cancelar (com confirmação) e «Minhas inscrições».
- Todos os ecrãs têm os estados *a carregar*, *vazio* e *erro* (com «Tentar de novo»).

## Como executar

Requisitos: Flutter instalado e um telemóvel Android (USB com depuração ativa) ou emulador. Ver os dispositivos com `flutter devices`.

```powershell
cd mobile
flutter pub get
```

Há três modos, conforme os dados:

| Modo | Comando | Quando usar |
|---|---|---|
| **Dados de exemplo** (por defeito) | `flutter run -d <id>` | Desenvolver sem API. Qualquer email válido e palavra-passe entram; a palavra-passe `erro` simula credenciais inválidas |
| **API no PC, por USB** | `adb reverse tcp:3443 tcp:3443` e depois `flutter run -d <id> --dart-define=API_URL=http://localhost:3443` | Testar com a API local (arrancada com `ALLOW_HTTP=true`, só em desenvolvimento) |
| **API na VM, com HTTPS** | `flutter run -d <id> --dart-define=API_URL=https://192.168.1.230:3443 --dart-define=CONFIAR_CERT_DEMO=true` | Demonstração. O telemóvel tem de estar na rede da VM |

### Opções de configuração

| Opção (`--dart-define`) | Efeito |
|---|---|
| `API_URL` | Endereço base da API. Vazio: usa os dados de exemplo |
| `CONFIAR_CERT_DEMO=true` | A app só aceita o certificado de demonstração incluído (ver abaixo) |

## Certificado de demonstração (TLS)

A API usa um certificado **autoassinado**, que o Android não conhece. Com `CONFIAR_CERT_DEMO=true`, a app confia **apenas** no certificado público guardado em `assets/certs/api-demo.crt`.

- Só vale para o IP `192.168.1.230` e até 15/04/2027. Se a rede da VM mudar, é preciso um certificado novo e recompilar a app.
- Impressão digital (SHA1): `02:B3:0A:5C:A5:F7:58:18:92:48:F1:DE:3B:DD:29:EF:71:39:64:79`.
- **Nunca** incluir a chave privada (`key.pem`) no repositório.
- Sem a opção, a app recusa o certificado e mostra uma mensagem de falha de ligação (prova do CT14).
- É uma solução **só de demonstração**. Num ambiente real usar-se-ia um certificado de uma autoridade reconhecida.

## Gerar instaladores

```powershell
flutter build apk --release --dart-define=API_URL=https://192.168.1.230:3443 --dart-define=CONFIAR_CERT_DEMO=true
```

O ficheiro fica em `build/app/outputs/flutter-apk/app-release.apk`. Contém o endereço da API e o certificado público, mas nenhum segredo.

## Contas de teste

Os participantes de teste criam-se na API com `npm run seed` (ver `api/README.md`). As palavras-passe **não** estão no repositório.

## Estrutura de `lib/`

| Pasta | Responsabilidade |
|---|---|
| `screens/` | Ecrãs (login, cursos, detalhe, minhas inscrições, navegação) |
| `widgets/` | Componentes reutilizáveis (cartão de curso, erro, diálogos) |
| `models/` | Modelos (Curso, Inscrição, Sessão) e erros (`AppException`) |
| `repositories/` | Acesso a dados por contrato: `RepositorioHttp` (API) e `RepositorioExemplo` (sem rede); `cliente_http.dart` cria o cliente que confia no certificado |
| `providers/` | Estado da aplicação (Riverpod) |
| `config/` | Opções de execução (`API_URL`, `CONFIAR_CERT_DEMO`) |
| `utils/` | Funções auxiliares |

Os ecrãs só conhecem a interface `GestaoRepository`, por isso trocar os dados de exemplo pela API não os altera.

## Falhas de comunicação

Tratadas em `lib/repositories/repositorio_http.dart`, com mensagens claras e sem detalhes técnicos:

| Situação | Comportamento |
|---|---|
| Sem rede ou certificado recusado | Mensagem de falha de ligação |
| Sem resposta em 10 segundos | Mensagem de tempo esgotado |
| 401 (sessão inválida) | Volta ao login |
| 403, 404 | Mensagem própria |
| 409 | Distingue «sem vagas» e «já inscrito» pelo campo `codigo` da API |
| Erro 5xx | Mensagem de problema no serviço |

## Verificações

```powershell
flutter analyze
flutter test
```

São 28 testes: regras do repositório de exemplo, repositório HTTP com servidor simulado, ecrãs e formatação.

## Limitações conhecidas

- Um **administrador** que entre na app não é tratado de forma especial (a app foi feita para participantes) e vê erros nas inscrições.
- Depois de um erro ao inscrever (por exemplo, curso sem vagas), o número de vagas só se atualiza ao puxar a lista.
- O ecrã de login ainda mostra o texto de «dados de exemplo», mesmo ligado à API.
- A sessão não é guardada no telemóvel.
- Só Android; HTTP apenas em desenvolvimento.
