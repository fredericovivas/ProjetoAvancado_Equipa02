# Operação e instalação

Ambiente de execução do Sistema Integrado de Gestão de Cursos e Inscrições (tarefas T16, T18 e T21). Este documento descreve **o que está configurado e testado**. Os scripts estão em `infrastructure/`. Nunca se guardam aqui palavras-passe, chaves ou valores do `api.env`.

## Ambiente

| Item | Valor |
|---|---|
| Máquina virtual | `PA-G02-SRV` (VirtualBox 7.2) |
| Sistema | Windows Server 2016 Standard Evaluation, Desktop Experience |
| Recursos | 4 GB de RAM, 2 CPUs, disco de 60 GB (dinâmico) |
| Rede | Modo bridge, na placa de rede do anfitrião; IP fixo `192.168.1.230/23`, gateway `192.168.1.1` (rede de casa) |
| Software | Node.js 22.24 (npm 10.9), Git 2.56, OpenSSL do Git |
| API | `https://<IP da VM>:3443` (HTTPS feito pela própria API) |
| Conta do serviço | `svc_api` (utilizador local, sem direitos de administrador) |

Estrutura de pastas na VM:

| Pasta | Conteúdo | Permissões da `svc_api` |
|---|---|---|
| `C:\ProjetoAvancado\api` | Código da API (copiado do repositório) | Ler e executar |
| `C:\ProjetoAvancado\config` | `api.env` e `certs\` (certificado e chave) | Só ler |
| `C:\ProjetoAvancado\db` | `cursos.db` (SQLite) e ficheiros `-wal` e `-shm` | Modificar |
| `C:\ProjetoAvancado\logs` | `api.log` | Modificar |
| `C:\ProjetoAvancado\backup` | Cópias de segurança | Nenhuma |

Em todas as pastas, `Administrators` e `SYSTEM` têm controlo total, e a herança do disco foi retirada (o grupo `Users` não tem acesso).

## Serviços e dependências

Node.js 22.13 ou superior (na VM, 22.24). A API não tem dependências npm e a base de dados é um ficheiro SQLite embutido no Node, por isso **não há servidor de base de dados nem `npm install`**. O Git é usado só pelo `openssl` que traz.

## Instalação e configuração

1. **Máquina virtual.** Criar a VM sem instalação assistida, instalar o Windows Server 2016 (Standard, Desktop Experience), mudar o nome para `PA-G02-SRV` e instalar as Guest Additions.
2. **Rede.** Modo bridge, IP fixo na VM e, no router, reserva desse IP para o MAC da VM.
3. **Pastas, conta e permissões:** `infrastructure/01-preparar-ambiente.ps1`.
4. **Direito de executar tarefas:** em `secpol.msc`, *Local Policies > User Rights Assignment > Log on as a batch job*, adicionar `svc_api`.
5. **Node.js e Git:** descarregar dos sites oficiais e verificar o Node com o hash SHA-256 publicado.
6. **Código da API:** copiar `api/` do repositório para `C:\ProjetoAvancado\api` (pasta partilhada só de leitura do VirtualBox, `robocopy ... /E`). Correr `npm test` (esperado: todos os testes a passar).
7. **Certificado TLS:** `infrastructure/03-gerar-certificado.ps1`.
8. **Configuração:** criar `C:\ProjetoAvancado\config\api.env` a partir de `infrastructure/api.env.exemplo`.
9. **Administrador da API:** com `ADMIN_NOME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` definidos **só na sessão do PowerShell**, correr `node --env-file=C:\ProjetoAvancado\config\api.env scripts\criar-admin.js` na pasta da API.
10. **Dados de exemplo (opcional):** com `SEED_PASSWORD` só na sessão, `node --env-file=... scripts\seed.js`.
11. **Firewall:** `infrastructure/02-firewall.ps1`.
12. **Arranque automático:** `infrastructure/04-tarefa-agendada.ps1`.

O ficheiro `api.env` fica **fora do repositório**, em `config\`. Os caminhos usam `/` (o Node aceita) e são absolutos, porque caminhos relativos criam uma base vazia noutra pasta sem avisar.

## Arranque e paragem

A API corre como tarefa agendada `API-Cursos`, com a conta `svc_api`, e arranca com o Windows.

```powershell
Start-ScheduledTask -TaskName "API-Cursos"    # arrancar
Stop-ScheduledTask  -TaskName "API-Cursos"    # parar
Get-ScheduledTaskInfo -TaskName "API-Cursos"  # estado (267009 = a correr)
```

Para ver quem corre a API:

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | ForEach-Object { "PID " + $_.ProcessId + " dono: " + (Invoke-CimMethod -InputObject $_ -MethodName GetOwner).User }
```

Deve indicar `svc_api`. A tarefa repete o arranque até 3 vezes, de minuto a minuto, se falhar. Nota: depois de a parar, a base de dados pode ficar com os ficheiros `-wal` e `-shm`; é normal.

## Rede e permissões

- **Firewall:** regra de entrada `API Cursos (HTTPS 3443)`, TCP 3443, só para a rede local (`RemoteAddress LocalSubnet`).
- **Permissões:** princípio dos mínimos privilégios (tabela acima). A `svc_api` não consegue escrever em `config` nem ler `backup` (testado com `runas`: acesso negado).
- **Direito «Log on as a batch job»** para a `svc_api`, sem o qual o Windows recusa a tarefa (evento 4625, estado `0xC000015B`).

## Certificado TLS (comunicações)

A API exige HTTPS. O certificado é **autoassinado e de demonstração** (RSA 2048, 120 dias) e **só vale para os IPs com que foi gerado**. A chave privada (`key.pem`) fica em `config\certs\` e nunca sai da VM; só se partilha o `cert.pem`.

Verificar nomes e validade:

```powershell
certutil -dump C:\ProjetoAvancado\config\certs\cert.pem | findstr /i "NotBefore NotAfter Alternative IP"
```

## Mudar de rede (hotspot, escola)

O IP da VM depende da rede, por isso, ao mudar:
1. Ver o IP, a máscara e o gateway da rede nova (`ipconfig` no anfitrião).
2. Pôr na VM um IP dessa rede (fixo e livre, ou o do DHCP, conforme a rede).
3. Refazer o certificado com o IP novo: `03-gerar-certificado.ps1 -Ips <IP novo>` e reiniciar a tarefa.
4. Avisar quem desenvolve a app móvel do IP novo e do certificado novo.
5. Testar a partir de um telemóvel **antes** da demonstração.

## Registos (logs)

`C:\ProjetoAvancado\logs\api.log`: arranque, método, caminho, estado e duração de cada pedido. **Não guarda palavras-passe nem tokens.** As horas estão em UTC (a VM está no fuso do Pacífico). Não há rotação automática.

```powershell
Get-Content C:\ProjetoAvancado\logs\api.log -Encoding UTF8 -Tail 20
```

## Cópia de segurança

A API traz o script `scripts/backup.js`, que cria uma cópia consistente da base de dados (`VACUUM INTO`) **mesmo com a API a correr**. A cópia vai para `BACKUP_DIR` (`C:\ProjetoAvancado\backup`, só acessível a `Administrators` e `SYSTEM`) com o nome `cursos-AAAA-MM-DDTHH-mm-ss-mmmZ.db` (hora UTC).

Na VM, em PowerShell de 64 bits como administrador (script: `infrastructure/06-copia-seguranca.ps1`):

```powershell
cd C:\ProjetoAvancado\api
node --env-file=C:\ProjetoAvancado\config\api.env scripts\backup.js
$copia = (Get-ChildItem C:\ProjetoAvancado\backup\cursos-*.db | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
node scripts\verificar-copia.js $copia
```

Usa-se o `node` diretamente, e não `npm run backup`, porque este procura um `.env` na pasta da API e a configuração está em `config\api.env`. O `verificar-copia.js` mostra a integridade, as violações de chaves estrangeiras e as contagens de utilizadores, cursos e inscrições. **Nunca se copia o ficheiro `.db` à mão com a API a correr.** A cópia não está agendada (fica como melhoria: uma tarefa diária).

## Recuperação de dados

Procedimento **testado na VM a 29/12/2026** (CT12). Em PowerShell de 64 bits como administrador, na pasta `C:\ProjetoAvancado\api`:

```powershell
# 1. Parar a API
Stop-ScheduledTask -TaskName "API-Cursos"
# 2. Pôr de lado a base atual (não apagar), incluindo os ficheiros -wal e -shm
New-Item -ItemType Directory -Force C:\ProjetoAvancado\backup\_antes-da-recuperacao | Out-Null
Move-Item "C:\ProjetoAvancado\db\cursos.db*" C:\ProjetoAvancado\backup\_antes-da-recuperacao\
# 3. Repor a cópia mais recente e verificá-la
$copia = (Get-ChildItem C:\ProjetoAvancado\backup\cursos-*.db | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
Copy-Item $copia C:\ProjetoAvancado\db\cursos.db
node scripts\verificar-copia.js C:\ProjetoAvancado\db\cursos.db
# 4. Arrancar a API
Start-ScheduledTask -TaskName "API-Cursos"
```

Resultado do teste: depois de a base ter sido retirada (pasta `db` vazia), a cópia foi reposta com `integridade ok`, 0 violações, 6 utilizadores e 7 cursos (iguais aos de antes); o ficheiro herdou as permissões da pasta (`svc_api` com Modificar); a API arrancou como `svc_api` e o login de um participante de exemplo funcionou. **Se a API arrancar com `db\` vazia, cria uma base nova e vazia sem avisar**, por isso a ordem dos passos é importante.

## Verificação

| Prova | Como | Resultado esperado |
|---|---|---|
| API funciona na VM | `npm test` na pasta da API | Todos os testes a passar (12/12 a 18/12/2026) |
| API protegida | `curl.exe -k https://<IP>:3443/cursos` (no anfitrião) | `401 Sessão inexistente ou expirada.` |
| Telemóvel chega à API | Abrir o mesmo endereço no telemóvel | Aviso do certificado e a mesma mensagem |
| Arranque automático | Reiniciar a VM sem iniciar sessão e repetir o teste | Resposta cerca de 20 s depois do arranque |
| Conta sem privilégios | Dono do processo `node` | `svc_api` |
| Cópia e recuperação (CT12) | Cópia, retirar a base, repor a cópia, `verificar-copia.js` e login | Contagens iguais, `integridade ok` e login com sucesso |
| Permissões mínimas | `runas /user:PA-G02-SRV\svc_api powershell` e escrever em `config` e `backup` | Acesso negado |

Tempo de um login (VM, 4 GB): cerca de 1,9 s o primeiro e 0,6 a 0,7 s os seguintes.

## Problemas conhecidos

- O Windows Server 2016 **não traz `curl.exe`** (usar o do anfitrião ou `Invoke-RestMethod`).
- Janelas de PowerShell abertas antes de instalar o Node **não o encontram**: terminar sessão e entrar, ou atualizar o `Path` na janela.
- É preciso o **PowerShell de 64 bits** (o de 32 bits não tem o módulo das contas locais).
- A VM pode ficar presa no ecrã `PXE-E06: Option ROM requires DDIM support`: ordem de arranque sem o disco; corrigir em *Definições > Sistema* (disco primeiro, rede desmarcada).
- O Internet Explorer do servidor bloqueia downloads (segurança reforçada): descarregar com `Invoke-WebRequest`.

## Riscos operacionais e mitigação

- **Perda do ficheiro da base de dados:** cópias verificadas e recuperação testada (CT12); snapshots da VM.
- **Certificado a expirar ou IP diferente:** refazer o certificado (secção *Mudar de rede*).
- **Rede da demonstração isola os aparelhos:** testar antes; plano B com NAT e reencaminhamento da porta 3443.
- **Versão do Node diferente:** correr `npm test` antes de usar.
- **Falta de memória com vários logins** (cada login usa cerca de 128 MB): VM com 4 GB.
- **A tarefa não arranca:** verificar o direito *Log on as a batch job* e as permissões da `svc_api`.
