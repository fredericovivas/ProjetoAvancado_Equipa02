#Requires -RunAsAdministrator
# Abre a porta 3443 (HTTPS da API) so para a rede local.
$nome = "API Cursos (HTTPS 3443)"
if (-not (Get-NetFirewallRule -DisplayName $nome -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName $nome -Direction Inbound -Protocol TCP -LocalPort 3443 `
        -Action Allow -RemoteAddress LocalSubnet | Out-Null
}
Get-NetFirewallRule -DisplayName $nome | Select-Object DisplayName, Enabled, Direction, Action
