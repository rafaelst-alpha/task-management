# 📋 Task Manager

Aplicativo web de gestão de tarefas moderno com interface Kanban, construído 100% no ecossistema **Bun** — sem Node.js, Vite ou Webpack.

---

## 🚀 Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Runtime & Bundler | [Bun](https://bun.sh) |
| Frontend | React 19 + Tailwind CSS 4 |
| Backend | [ElysiaJS](https://elysiajs.com) |
| Banco de Dados | SQLite nativo (`bun:sqlite`) |
| Ícones | Phosphor Icons (SVG inline) |

---

## 📁 Estrutura do Projeto

```
Task_Management/
├── build.ts                  # Script de build do frontend (Bun)
├── package.json
├── tsconfig.json
├── data/                     # Banco SQLite (gerado automaticamente)
│   └── tasks.db
├── dist/client/              # Build de produção (gerado)
│   ├── index.html
│   ├── index.[hash].js
│   └── styles.css
└── src/
    ├── client/               # Frontend React
    │   ├── index.tsx         # Entry point
    │   ├── App.tsx           # Componente principal
    │   ├── api.ts            # Camada de comunicação com API
    │   ├── types.ts          # Tipagens TypeScript
    │   ├── styles.css        # Tailwind CSS
    │   └── components/
    │       ├── Header.tsx          # Cabeçalho com contadores e botão "Nova Tarefa"
    │       ├── KanbanBoard.tsx     # Board com 3 colunas de status
    │       ├── TaskCard.tsx        # Card individual de tarefa
    │       ├── TaskModal.tsx       # Modal de criação/edição
    │       ├── TaskDetailModal.tsx # Modal de detalhes + comentários
    │       └── ConfirmDialog.tsx   # Diálogo de confirmação de exclusão
    └── server/               # Backend ElysiaJS
        ├── index.ts          # Servidor principal (porta 3000)
        ├── database.ts       # Inicialização SQLite + seed
        └── routes/
            ├── tasks.ts      # CRUD de tarefas
            ├── comments.ts   # CRUD de comentários
            └── meta.ts       # Categorias e prioridades
```

---

## ⚙️ Pré-requisitos

- **Bun** >= 1.0 ([instalação](https://bun.sh))

```bash
curl -fsSL https://bun.sh/install | bash
```

---

## 🛠️ Instalação

```bash
# Clone ou navegue até o diretório do projeto
cd Task_Management

# Instale as dependências
bun install
```

---

## 🏗️ Build

O build compila o React com o bundler nativo do Bun e processa o CSS com Tailwind:

```bash
bun run build.ts
```

Isso gera a pasta `dist/client/` com HTML, JS e CSS otimizados.

---

## ▶️ Executar

```bash
# Produção
bun run src/server/index.ts

# Ou via script do package.json
bun run start
```

A aplicação estará disponível em **http://localhost:3000**.

---

## 🔌 API REST

Base URL: `http://localhost:3000/api`

### Tarefas

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/tasks` | Lista todas as tarefas |
| `GET` | `/api/tasks/:id` | Detalhes de uma tarefa (com comentários) |
| `POST` | `/api/tasks` | Cria nova tarefa |
| `PUT` | `/api/tasks/:id` | Atualiza tarefa |
| `PATCH` | `/api/tasks/:id/status` | Atualiza apenas o status |
| `DELETE` | `/api/tasks/:id` | Exclui tarefa |

### Comentários

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/comments` | Adiciona comentário a uma tarefa |
| `DELETE` | `/api/comments/:id` | Remove comentário |

### Metadados

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/categories` | Lista categorias |
| `GET` | `/api/priorities` | Lista prioridades |

### Exemplo de Payload — Criar Tarefa

```json
{
  "title": "Implementar login",
  "description": "Configurar autenticação OAuth2",
  "priority_id": 3,
  "category_id": 1,
  "due_date": "2026-07-15",
  "status": "todo"
}
```

---

## 🗄️ Banco de Dados

O SQLite é gerenciado nativamente pelo Bun (`bun:sqlite`), sem dependências externas. O banco é criado automaticamente na primeira execução em `data/tasks.db`.

### Tabelas

- **priorities** — Níveis de prioridade (Baixa, Média, Alta, Urgente)
- **categories** — Categorias (Desenvolvimento, Design, Marketing, Pessoal, Reunião)
- **tasks** — Tarefas com título, descrição, status, prioridade, categoria e data de vencimento
- **comments** — Comentários vinculados a tarefas (com autor e timestamp)

### Dados de Exemplo

O sistema inclui **5 tarefas pré-carregadas** com comentários de exemplo para demonstrar todas as funcionalidades.

---

## 🎨 Interface

### Dashboard (Tela Única)

- **Kanban Board** com 3 colunas: A Fazer, Em Progresso, Concluída
- **Contadores** de tarefas pendentes, concluídas e total no header
- **Botão "Nova Tarefa"** sempre visível no topo
- **Cards** com: título, categoria (badge colorido), prioridade, data de vencimento, e ações rápidas

### Modal de Criação/Edição

- Campos: título, descrição, prioridade, categoria, data de vencimento
- Validação de campo obrigatório (título)
- Reutilizado para criar e editar tarefas

### Modal de Detalhes

- Descrição completa, data de vencimento, prioridade, categoria
- Botão "Marcar como Concluída"
- Botão "Excluir" (com confirmação)
- Seção de comentários com campo para adicionar novos

### Diálogo de Confirmação

- Exibido antes de qualquer exclusão
- Mostra o nome da tarefa que será removida

---

## 📐 Arquitetura

```
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│  React 19 + Tailwind CSS 4 (SPA)               │
└────────────────────┬────────────────────────────┘
                     │ HTTP (fetch)
┌────────────────────▼────────────────────────────┐
│              ElysiaJS Server                     │
│  Porta 3000 — API REST + Static Files           │
└────────────────────┬────────────────────────────┘
                     │ bun:sqlite
┌────────────────────▼────────────────────────────┐
│              SQLite Database                     │
│  data/tasks.db (WAL mode)                       │
└─────────────────────────────────────────────────┘
```

- **Frontend**: SPA React compilada pelo bundler nativo do Bun, servida como arquivo estático pelo ElysiaJS.
- **Backend**: ElysiaJS rodando no runtime Bun com tipagem end-to-end via TypeBox.
- **Banco**: SQLite embutido via `bun:sqlite`, zero dependências externas, com WAL mode para performance.

---

## 📝 Scripts Disponíveis

| Script | Comando | Descrição |
|--------|---------|-----------|
| `build` | `bun run build.ts` | Compila frontend (JS + CSS + HTML) |
| `start` | `bun run src/server/index.ts` | Inicia o servidor de produção |
| `dev` | `bun run --hot src/server/index.ts` | Servidor com hot reload |

---

## 🧩 Funcionalidades

- ✅ CRUD completo de tarefas
- ✅ Interface Kanban com 3 colunas
- ✅ Alteração rápida de status (botão no card)
- ✅ Modal reutilizável para criar/editar
- ✅ Modal de detalhes com comentários
- ✅ Sistema de comentários por tarefa
- ✅ Confirmação antes de exclusão
- ✅ Indicador visual de tarefa atrasada
- ✅ Contadores em tempo real (pendentes/concluídas/total)
- ✅ Design responsivo (mobile + desktop)
- ✅ 5 tarefas de exemplo pré-carregadas
- ✅ 100% Bun — sem Node.js, Vite ou Webpack

---

## 📄 Licença

Projeto interno — uso livre.
