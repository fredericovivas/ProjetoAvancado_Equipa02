#Requires -RunAsAdministrator
# Gera o certificado TLS autoassinado de demonstracao (120 dias) para os IPs indicados.
# Exemplo: .\03-gerar-certificado.ps1 -Ips 192.168.1.230,172.20.10.5
param([string[]]$Ips = @("192.168.1.230"))
$pasta = "C:\ProjetoAvancado\config\certs"
$openssl = "C:\Program Files\Git\usr\bin\openssl.exe"
New-Item -ItemType Directory -Force $pasta | Out-Null
$san = "DNS:localhost,IP:127.0.0.1," + (($Ips | ForEach-Object { "IP:$_" }) -join ",")
$env:MSYS2_ARG_CONV_EXCL = '*'
& $openssl req -x509 -newkey rsa:2048 -nodes -days 120 -keyout "$pasta\key.pem" -out "$pasta\cert.pem" `
    -subj "/CN=api-cursos" -addext "subjectAltName=$san"
& $openssl x509 -in "$pasta\cert.pem" -noout -subject -dates -ext subjectAltName
Write-Host "Partilhar so o cert.pem. Nunca o key.pem. Reiniciar a tarefa: Stop-ScheduledTask / Start-ScheduledTask -TaskName API-Cursos"
