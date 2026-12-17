# Arquitetura

## Visão geral
Sistema Integrado de Gestão de Cursos e Inscrições: aplicação web, aplicação móvel, API e base de dados.

## Componentes e responsabilidades
- Web e app móvel: interface com o utilizador.
- API (Node.js, sem dependências): autenticação, perfis, validação e regras de inscrição.
- Base de dados (SQLite): guarda os dados num ficheiro.
- VM Windows Server 2016 (VirtualBox): ambiente de execução.

## Comunicação entre componentes
Web e app móvel comunicam apenas com a API, por HTTPS (porta 3443). Só a API acede à base de dados.

## Persistência e modelo de dados
SQLite embutida na API (`node:sqlite`), num único ficheiro, em modo WAL. Tabelas: utilizador, curso, inscricao e sessao.
A base garante email único, chaves estrangeiras, restrições CHECK, uma só inscrição ativa por participante e curso (índice único parcial) e recusa inscrições acima da capacidade (trigger).
A verificação das vagas e o registo são feitos numa transação `BEGIN IMMEDIATE`. As vagas são calculadas, não guardadas.

## Decisões técnicas
**DT09:** SQLite em vez de um servidor de base de dados. Cumpre persistência, integridade, cópia e recuperação sem serviços, credenciais de base de dados ou dependências. Limitações: um único processo escreve no ficheiro e `node:sqlite` pode surgir como experimental, conforme a versão do Node.