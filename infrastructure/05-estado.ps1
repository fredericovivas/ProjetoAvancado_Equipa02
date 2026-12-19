# Mostra o estado da API: tarefa, dono do processo e ultimas linhas do registo.
Get-ScheduledTaskInfo -TaskName "API-Cursos" | Select-Object LastRunTime, LastTaskResult
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | ForEach-Object {
    "PID " + $_.ProcessId + " dono: " + (Invoke-CimMethod -InputObject $_ -MethodName GetOwner).User }
Get-Content C:\ProjetoAvancado\logs\api.log -Encoding UTF8 -Tail 5
