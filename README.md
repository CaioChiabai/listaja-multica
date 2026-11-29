# ListaJá — TODO List Simples

Aplicação web de lista de tarefas construída com **React + Vite + TypeScript**.

## Funcionalidades

- Adicionar novas tarefas digitando um título e confirmando
- Marcar tarefas como concluídas (checkbox)
- Excluir tarefas concluídas ou indesejadas
- Tarefas persistidas no `localStorage` (sobrevivem ao recarregar a página)
- Validação: rejeita títulos vazios com mensagem de erro

## Cenários Gherkin

### Cenário 1 — adicionar tarefa válida
Dado que a lista está vazia
Quando eu digito "Estudar Multica" e confirmo
Então a lista mostra "Estudar Multica" como pendente

### Cenário 2 — recusar título vazio
Dado que o campo está vazio
Quando eu confirmo
Então nenhuma tarefa é criada e aparece uma mensagem de erro

### Cenário 3 — manter as tarefas ao recarregar
Dado que existe a tarefa "Estudar Multica"
Quando eu recarrego a página
Então a tarefa continua na lista

## Como rodar localmente

```bash
npm install
npm run dev
```

## Stack

- React 19
- Vite 8
- TypeScript 7
- localStorage para persistência
