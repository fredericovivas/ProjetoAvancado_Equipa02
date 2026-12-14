# Web – Painel de administração

Interface web de administração do Sistema Integrado de Gestão de Cursos e Inscrições.

## Estado atual
Protótipo funcional com **dados simulados em memória**. Ainda não comunica com a API.
Os dados reaparecem nos valores iniciais sempre que a página é recarregada.

## Funcionalidades
**Administrador** (`admin@exemplo.pt`)
- Cursos organizados por tipo (licenciaturas e CTeSP), com filtro: listar, criar e editar, com vagas calculadas
- Detalhe do curso com lista de inscritos e cancelamento de inscrições
- Participantes: lista com número de inscrições
- Inscrições: lista geral com filtro por curso e por participante

**Participante** (`ana@exemplo.pt`)
- As minhas inscrições e estado de cada curso (inscrito, vagas ou completo), só leitura
- Não acede às páginas de administração: é redirecionado para a sua área

O login é simulado: confere só o email e **não verifica a palavra-passe**.

## Como correr
Requer Node.js.

```
cd web
npm start
```

Abrir http://localhost:5173 e entrar com uma das contas de teste, com qualquer palavra-passe.

## Estrutura
```
web/
├── *.html              páginas
├── css/styles.css      estilos (tema claro e escuro)
└── js/
    ├── *.js            lógica de cada página
    ├── session.js      proteção das páginas e logout
    └── services/       camada de dados
```

## Ligação à API
Toda a comunicação com dados passa por `js/services/`. Quando a API existir, só estes ficheiros
mudam (de dados simulados para `fetch`); as páginas ficam iguais. `mockData.js` deixa de ser usado.

## Limitações conhecidas
- Autenticação e autorização ainda não são reais.
- Os dados não persistem entre recarregamentos.
- Criar inscrições não faz parte da interface web (é feito pelo participante na app móvel).