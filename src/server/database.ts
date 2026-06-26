import { Database } from "bun:sqlite";
import { join } from "path";

const dbPath = join(import.meta.dir, "../../data/tasks.db");

// Ensure data directory exists
import { mkdirSync } from "fs";
mkdirSync(join(import.meta.dir, "../../data"), { recursive: true });

const db = new Database(dbPath, { create: true });

// Enable WAL mode for better performance
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#6366f1'
  );

  CREATE TABLE IF NOT EXISTS priorities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    level INTEGER NOT NULL,
    color TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'done')),
    priority_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    due_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (priority_id) REFERENCES priorities(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    author TEXT NOT NULL DEFAULT 'Usuário',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
  );
`);

// Seed data
function seedDatabase() {
  const priorityCount = db.query("SELECT COUNT(*) as count FROM priorities").get() as { count: number };
  
  if (priorityCount.count === 0) {
    const insertPriority = db.prepare("INSERT INTO priorities (name, level, color) VALUES (?, ?, ?)");
    insertPriority.run("Baixa", 1, "#22c55e");
    insertPriority.run("Média", 2, "#eab308");
    insertPriority.run("Alta", 3, "#f97316");
    insertPriority.run("Urgente", 4, "#ef4444");
  }

  const categoryCount = db.query("SELECT COUNT(*) as count FROM categories").get() as { count: number };
  
  if (categoryCount.count === 0) {
    const insertCategory = db.prepare("INSERT INTO categories (name, color) VALUES (?, ?)");
    insertCategory.run("Desenvolvimento", "#6366f1");
    insertCategory.run("Design", "#ec4899");
    insertCategory.run("Marketing", "#14b8a6");
    insertCategory.run("Pessoal", "#f59e0b");
    insertCategory.run("Reunião", "#8b5cf6");
  }

  const taskCount = db.query("SELECT COUNT(*) as count FROM tasks").get() as { count: number };
  
  if (taskCount.count === 0) {
    const insertTask = db.prepare(
      "INSERT INTO tasks (title, description, status, priority_id, category_id, due_date) VALUES (?, ?, ?, ?, ?, ?)"
    );
    
    insertTask.run(
      "Implementar autenticação OAuth2",
      "Configurar login social com Google e GitHub usando OAuth2. Incluir refresh tokens e logout seguro.",
      "todo",
      3, 1,
      "2026-07-15"
    );
    insertTask.run(
      "Redesign da landing page",
      "Atualizar a landing page com o novo design system. Foco em mobile-first e acessibilidade.",
      "in_progress",
      2, 2,
      "2026-07-01"
    );
    insertTask.run(
      "Campanha de email marketing Q3",
      "Planejar e executar campanha de email para o terceiro trimestre. Segmentar por perfil de usuário.",
      "todo",
      2, 3,
      "2026-07-20"
    );
    insertTask.run(
      "Otimizar queries do banco de dados",
      "Analisar e otimizar as queries mais lentas. Adicionar índices necessários e revisar N+1 queries.",
      "in_progress",
      4, 1,
      "2026-06-30"
    );
    insertTask.run(
      "Preparar apresentação de resultados",
      "Criar slides para a reunião mensal com métricas de performance e próximos passos do produto.",
      "done",
      1, 5,
      "2026-06-25"
    );

    // Seed comments
    const insertComment = db.prepare(
      "INSERT INTO comments (task_id, content, author) VALUES (?, ?, ?)"
    );
    insertComment.run(1, "Precisamos verificar as políticas de rate limiting da API do Google.", "Ana Silva");
    insertComment.run(1, "Já criei o app no Google Cloud Console. Credenciais prontas.", "Carlos Mendes");
    insertComment.run(2, "O novo protótipo no Figma está aprovado pelo cliente.", "Maria Oliveira");
    insertComment.run(4, "Identificamos 3 queries com N+1 no módulo de relatórios.", "João Pedro");
    insertComment.run(5, "Apresentação feita com sucesso! Ótimo feedback da equipe.", "Ana Silva");
  }
}

seedDatabase();

export default db;
