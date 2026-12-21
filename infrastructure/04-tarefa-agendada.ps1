#Requires -RunAsAdministrator
# Cria a tarefa API-Cursos: arranca a API com o Windows, como svc_api.
# Requer o direito "Log on as a batch job" para svc_api (secpol.msc).
$s = Read-Host "Palavra-passe da conta svc_api" -AsSecureString
$p = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
$acao = New-ScheduledTaskAction -Execute "C:\Program Files\nodejs\node.exe" `
    -Argument "--env-file=C:\ProjetoAvancado\config\api.env server.js" -WorkingDirectory "C:\ProjetoAvancado\api"
$gatilho = New-ScheduledTaskTrigger -AtStartup
$def = New-ScheduledTaskSettingsSet -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) `
    -ExecutionTimeLimit ([TimeSpan]::Zero) -StartWhenAvailable
Register-ScheduledTask -TaskName "API-Cursos" -Action $acao -Trigger $gatilho -Settings $def `
    -User "PA-G02-SRV\svc_api" -Password $p -RunLevel Limited
Remove-Variable p, s
