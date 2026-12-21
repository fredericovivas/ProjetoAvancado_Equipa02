#Requires -RunAsAdministrator
# Cria as pastas, a conta de servico svc_api e aplica as permissoes minimas.
# Correr em PowerShell de 64 bits. A palavra-passe e pedida no ecra e nao fica gravada.
$base = "C:\ProjetoAvancado"
"api","web","db","config","logs","backup" | ForEach-Object { New-Item -ItemType Directory -Force "$base\$_" | Out-Null }

if (-not (Get-LocalUser -Name svc_api -ErrorAction SilentlyContinue)) {
    $senha = Read-Host "Palavra-passe da conta svc_api (12 ou mais caracteres)" -AsSecureString
    New-LocalUser -Name svc_api -Password $senha -Description "Conta de servico da API" `
        -PasswordNeverExpires -UserMayNotChangePassword -AccountNeverExpires | Out-Null
    Add-LocalGroupMember -Group "Users" -Member "svc_api"
}

icacls "$base\config" /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "svc_api:(OI)(CI)R"
icacls "$base\backup" /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F"
icacls "$base\api"    /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "svc_api:(OI)(CI)RX"
icacls "$base\logs"   /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "svc_api:(OI)(CI)M"
icacls "$base\db"     /inheritance:r /grant "Administrators:(OI)(CI)F" "SYSTEM:(OI)(CI)F" "svc_api:(OI)(CI)M"

Write-Host "Falta atribuir 'Log on as a batch job' a svc_api em secpol.msc."
