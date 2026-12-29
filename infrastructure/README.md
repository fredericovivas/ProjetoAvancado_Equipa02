# Ambiente de execução

Configuração dos serviços, permissões, registos, cópias de segurança e recuperação (Windows Server 2016 em VirtualBox). **Nunca guardar segredos aqui.** O detalhe de cada passo está em `docs/OPERATIONS.md`.

**Tecnologia:** Windows Server 2016 / VirtualBox, Node.js 22, SQLite (embutido).

## Como executar

Em PowerShell **de 64 bits, como administrador**, na VM:

| Ordem | Ficheiro | O que faz |
|---|---|---|
| 1 | `01-preparar-ambiente.ps1` | Cria as pastas, a conta `svc_api` (pede a palavra-passe) e aplica as permissões |
| manual | `secpol.msc` | Atribuir *Log on as a batch job* à `svc_api` |
| 2 | `02-firewall.ps1` | Abre a porta 3443 para a rede local |
| 3 | `03-gerar-certificado.ps1` | Gera o certificado TLS de demonstração (`-Ips` para outros IPs) |
| manual | `api.env.exemplo` | Copiar para `C:\ProjetoAvancado\config\api.env` |
| 4 | `04-tarefa-agendada.ps1` | Cria a tarefa que arranca a API com o Windows |
| qualquer altura | `05-estado.ps1` | Mostra o estado da tarefa, o dono do processo e o registo |
| qualquer altura | `06-copia-seguranca.ps1` | Cria e verifica uma cópia de segurança da base de dados |

Estes scripts reúnem os comandos que foram executados e verificados um a um na VM; ainda não foram corridos como ficheiros completos.
