@echo off
set ALLOW_HTTP=true
set HOST=127.0.0.1
set CORS_ORIGIN=http://localhost:5173
cd /d "%~dp0..\api"
if exist dados\cursos.db goto arrancar
echo Primeira utilizacao: criar o administrador.
set /p ADMIN_NOME=Nome: 
set /p ADMIN_EMAIL=Email: 
set /p ADMIN_PASSWORD=Palavra-passe (minimo 8 caracteres): 
node scripts\criar-admin.js || (pause & exit /b 1)
:arrancar
start "API" cmd /k node server.js
cd /d "%~dp0"
call npm start