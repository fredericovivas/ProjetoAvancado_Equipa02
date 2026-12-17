# Operação e instalação

## Serviços e dependências
Node.js 22.13 ou superior (testado com v26.15.0). Sem dependências npm nem servidor de base de dados.

## Instalação e configuração
Ver `api/README.md` e `api/.env.example`. Na VM usar caminhos absolutos em `DB_PATH`, `LOG_FILE` e `BACKUP_DIR`.

## Arranque e paragem
Na pasta `api/`: `npm start`. Parar com Ctrl+C. O arranque automático com o Windows não está configurado.

## Rede e permissões
Porta 3443 aberta na firewall. A conta do serviço precisa de ler a API e de modificar as pastas da base, dos registos e das cópias.

## Registos (logs)
Método, caminho, estado e duração, sem palavras-passe nem tokens.

## Cópia de segurança
`npm run backup`, seguido de `npm run verificar-copia -- <ficheiro>`.

## Recuperação de dados
Parar a API, retirar `cursos.db`, `-wal` e `-shm`, copiar a cópia para `DB_PATH`, verificar e arrancar. Testado localmente a 17/12/2026 (CT12); falta repetir na VM.

## Riscos operacionais e mitigação
- Perda do ficheiro: cópias regulares e verificadas.
- Versão do Node diferente na VM: correr `npm test` antes de usar.
- Falta de memória com vários logins: VM com 4 GB.