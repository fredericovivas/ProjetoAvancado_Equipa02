#Requires -RunAsAdministrator
# Cria uma copia de seguranca da base de dados e verifica-a (a API pode estar a correr).
Set-Location C:\ProjetoAvancado\api
node --env-file=C:\ProjetoAvancado\config\api.env scripts\backup.js
$copia = (Get-ChildItem C:\ProjetoAvancado\backup\cursos-*.db | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
node scripts\verificar-copia.js $copia
