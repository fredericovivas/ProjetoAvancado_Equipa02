# API de Gestão de Cursos e Inscrições (Grupo 02)

Node.js 22.13 ou superior, SQLite incluído no Node (`node:sqlite`). Sem dependências externas.
O Node 22 mostra um aviso de que o SQLite é experimental; é esperado.

## Instalação

1. Copiar `.env.example` para `.env`.
2. Criar o certificado de demonstração (o `openssl` vem com o Git para Windows). Substituir
   `192.168.56.10` pelo IP da máquina onde a API corre:

       mkdir certs
       openssl req -x509 -newkey rsa:2048 -nodes -days 120 -keyout certs/key.pem -out certs/cert.pem -subj "/CN=api-cursos" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:192.168.56.10"

   No PowerShell, usar `mkdir certs` e o mesmo comando `openssl`.
3. Preencher `ADMIN_NOME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env`, correr
   `npm run criar-admin` e depois apagar a palavra-passe do ficheiro.
4. `npm start`
5. No Windows Server, permitir a porta 3443 na firewall.

## Testes

    npm test

## Dados de exemplo

Definir `SEED_PASSWORD` na sessão do PowerShell (não guardar em ficheiro) e correr
`npm run seed`. Cria cursos e participantes fictícios, sem duplicar.

## Registos, cópia de segurança e recuperação

- Registos: `registos/api.log`, ou `LOG_FILE` (sem palavras-passe nem tokens).
- Cópia: `npm run backup` cria um ficheiro em `copias/`, ou em `BACKUP_DIR`.
- Verificação: `npm run verificar-copia -- <ficheiro.db>` (integridade e contagens).
- Recuperação: parar a API; apagar `cursos.db`, `cursos.db-wal` e `cursos.db-shm`;
  copiar a cópia escolhida para o caminho de `DB_PATH`; verificar; iniciar a API.

No PowerShell, se os scripts estiverem bloqueados, usar `npm.cmd` em vez de `npm`.
As restantes variáveis estão em `.env.example`.
A API está documentada em [`docs/API_DOCUMENTATION.md`](../docs/API_DOCUMENTATION.md).

## Aplicação móvel

    flutter run --dart-define=API_URL=https://192.168.56.10:3443

Com um certificado autoassinado, a app tem de confiar explicitamente nele: incluir `cert.pem`
(nunca `key.pem`) como asset e carregá-lo num `SecurityContext` com `setTrustedCertificatesBytes`.
Não usar `badCertificateCallback` a devolver sempre `true`.

## Limitações

- Não há limite de tentativas de login.
- Não há alteração ou recuperação de palavra-passe, nem edição ou remoção de contas e cursos.
- A API não arranca sozinha com o Windows; falta configurar um serviço ou tarefa agendada.
- Os registos não têm rotação.
