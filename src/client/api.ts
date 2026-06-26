import type { Task, Comment, Category, Priority, TaskFormData } from "./types";

const BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const api = {
  getTasks: () => request<Task[]>("/tasks"),
  
  getTask: (id: number) => request<Task & { comments: Comment[] }>(`/tasks/${id}`),
  
  createTask: (data: TaskFormData) =>
    request<Task>("/tasks", { method: "POST", body: JSON.stringify(data) }),
  
  updateTask: (id: number, data: TaskFormData) =>
    request<Task>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  
  updateTaskStatus: (id: number, status: string) =>
    request<Task>(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  
  deleteTask: (id: number) =>
    request<{ success: boolean }>(`/tasks/${id}`, { method: "DELETE" }),
  
  getCategories: () => request<Category[]>("/categories"),
  
  getPriorities: () => request<Priority[]>("/priorities"),
  
  addComment: (task_id: number, content: string, author?: string) =>
    request<Comment>("/comments", {
      method: "POST",
      body: JSON.stringify({ task_id, content, author: author || "Usuário" }),
    }),
  
  deleteComment: (id: number) =>
    request<{ success: boolean }>(`/comments/${id}`, { method: "DELETE" }),
};
