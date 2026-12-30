# Sistema Integrado de Gestão de Cursos e Inscrições

Projeto Avançado do CTeSP em Sistemas de Informação e Tecnologias de Programação (UPCA, 2026/2027). **Grupo 02.**

Uma entidade de formação gere cursos, participantes e inscrições. O administrador usa uma aplicação web e o participante uma aplicação móvel. As duas falam apenas com uma API central, que guarda os dados numa base de dados e garante as regras: sem inscrições repetidas e sem inscrições acima da capacidade, mesmo com pedidos simultâneos.

## Arquitetura

```
 Aplicação web (administrador)      Aplicação móvel (participante)
              \                          /
               \------ HTTPS (TLS) ------/
                          |
                         API  (autenticação, perfis, regras de negócio)
                          |
                  Base de dados SQLite
```

A API corre numa máquina virtual Windows Server 2016 (VirtualBox), com registos, cópia de segurança e recuperação.

## Componentes

| Pasta | Conteúdo | Tecnologia |
|---|---|---|
| [`api/`](api/README.md) | API REST e regras de negócio | Node.js 22 (JavaScript, sem dependências) |
| `api/` (dados) | Base de dados embutida na API | SQLite (`node:sqlite`) |
| [`web/`](web/README.md) | Aplicação web de administração | HTML, CSS e JavaScript (sem framework) |
| [`mobile/`](mobile/README.md) | Aplicação móvel para participantes | Flutter e Dart (Android), Riverpod |
| [`infrastructure/`](infrastructure/README.md) | Scripts do ambiente de execução | PowerShell, Windows Server 2016 |
| [`docs/`](docs/) | Documentação técnica | Markdown |
| `tests/` | Plano de testes e evidências | Em preparação |
| `presentation/` | Apresentação final | Em preparação |

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arquitetura e decisões técnicas |
| [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) | Operações, formatos e códigos de erro da API |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Autenticação, palavras-passe, TLS e segredos |
| [`docs/OPERATIONS.md`](docs/OPERATIONS.md) | Instalação, rede, registos, cópia e recuperação |

## Como correr em desenvolvimento

Requisitos: Node.js 22.13 ou superior; para a app, Flutter e um telemóvel Android ou emulador.

**1. API** (em PowerShell; usar `npm.cmd` se o `npm` estiver bloqueado):

```powershell
cd api
$env:ADMIN_NOME = "Administrador"
$env:ADMIN_EMAIL = "admin@exemplo.pt"
$env:ADMIN_PASSWORD = Read-Host "Palavra-passe do administrador (mínimo 8)"
npm.cmd run criar-admin
$env:SEED_PASSWORD = Read-Host "Palavra-passe dos participantes de teste (mínimo 8)"
npm.cmd run seed
$env:ALLOW_HTTP = "true"      # só em desenvolvimento
npm.cmd start
```

O `seed` cria 7 cursos e 5 participantes de teste. As palavras-passe pedem-se no ecrã e **nunca** se guardam em ficheiros nem no Git. Mais detalhes em [`api/README.md`](api/README.md).

**2. Web:** ver [`web/README.md`](web/README.md).

**3. Aplicação móvel:** ver [`mobile/README.md`](mobile/README.md).

**Testes:** `npm test` na pasta `api` (12 testes) e `flutter test` na pasta `mobile` (28 testes).

## Ambiente de demonstração

Máquina virtual `PA-G02-SRV` com a API em HTTPS e um certificado autoassinado de demonstração. O detalhe (rede, firewall, conta sem privilégios, arranque automático) está em [`docs/OPERATIONS.md`](docs/OPERATIONS.md) e os scripts em [`infrastructure/`](infrastructure/).

## Segurança

- Palavras-passe guardadas com hash `scrypt` e salt; nunca em texto.
- Sessões com token aleatório (na base só se guarda o seu hash) e expiração.
- Perfis administrador e participante, verificados na API em cada operação.
- Comunicação por HTTPS; HTTP só em desenvolvimento.
- Segredos, chaves e ficheiros `.env` fora do repositório (ver `.gitignore`). Só o **certificado público** de demonstração está no repositório (`mobile/assets/certs/`).

## Equipa

| Área | Elemento |
|---|---|
| Aplicação web | António Sousa |
| Aplicação móvel e repositório | Frederico Vivas |
| API e base de dados | Renato Silva |
| Ambiente de execução (VM) | Marcos Silva |
| Segurança | Guilherme Foz |

Docente e mentor: João Pereira.

## Como contribuir

Um ramo por tarefa e Pull Request revisto por outro elemento antes de integrar. Ver [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Estado

Dezembro de 2026. API, base de dados, web e app móvel funcionam em conjunto em ambiente local, e a API corre na VM com HTTPS. **Em curso:** prova da app contra a VM com o certificado de demonstração, cópia de segurança e restauro na VM, plano de testes e relatório final.
