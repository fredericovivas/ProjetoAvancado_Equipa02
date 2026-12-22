@echo off
rem Arranca a API (sem a alterar) e a web, para desenvolvimento local.
set ALLOW_HTTP=true
set HOST=127.0.0.1
set CORS_ORIGIN=http://localhost:5173
cd /d "%~dp0..\api"
start "API" cmd /k npm start
cd /d "%~dp0"
call npm start
