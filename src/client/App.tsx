import React, { useState, useEffect, useCallback } from "react";
import type { Task, Category, Priority } from "./types";
import { api } from "./api";
import { KanbanBoard } from "./components/KanbanBoard";
import { TaskModal } from "./components/TaskModal";
import { TaskDetailModal } from "./components/TaskDetailModal";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { Header } from "./components/Header";

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; title: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (e) {
      console.error("Error fetching tasks:", e);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const [tasksData, catsData, priosData] = await Promise.all([
          api.getTasks(),
          api.getCategories(),
          api.getPriorities(),
        ]);
        setTasks(tasksData);
        setCategories(catsData);
        setPriorities(priosData);
      } catch (e) {
        console.error("Error initializing:", e);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleViewTask = async (task: Task) => {
    try {
      const fullTask = await api.getTask(task.id);
      setDetailTask(fullTask);
    } catch (e) {
      console.error("Error fetching task details:", e);
    }
  };

  const handleStatusChange = async (taskId: number, newStatus: string) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      await fetchTasks();
      if (detailTask && detailTask.id === taskId) {
        const updated = await api.getTask(taskId);
        setDetailTask(updated);
      }
    } catch (e) {
      console.error("Error updating status:", e);
    }
  };

  const handleDeleteRequest = (taskId: number, title: string) => {
    setDeleteConfirm({ id: taskId, title });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    try {
      await api.deleteTask(deleteConfirm.id);
      await fetchTasks();
      if (detailTask && detailTask.id === deleteConfirm.id) {
        setDetailTask(null);
      }
    } catch (e) {
      console.error("Error deleting task:", e);
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleTaskSaved = async () => {
    setShowTaskModal(false);
    setEditingTask(null);
    await fetchTasks();
  };

  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        onCreateTask={handleCreateTask}
        todoCount={todoCount}
        inProgressCount={inProgressCount}
        doneCount={doneCount}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <KanbanBoard
          tasks={tasks}
          onEditTask={handleEditTask}
          onViewTask={handleViewTask}
          onDeleteTask={handleDeleteRequest}
          onStatusChange={handleStatusChange}
        />
      </main>

      {showTaskModal && (
        <TaskModal
          task={editingTask}
          categories={categories}
          priorities={priorities}
          onClose={() => { setShowTaskModal(false); setEditingTask(null); }}
          onSaved={handleTaskSaved}
        />
      )}

      {detailTask && (
        <TaskDetailModal
          task={detailTask}
          onClose={() => setDetailTask(null)}
          onEdit={() => { setDetailTask(null); handleEditTask(detailTask); }}
          onDelete={() => handleDeleteRequest(detailTask.id, detailTask.title)}
          onStatusChange={(status) => handleStatusChange(detailTask.id, status)}
          onRefresh={async () => {
            const updated = await api.getTask(detailTask.id);
            setDetailTask(updated);
          }}
        />
      )}

      {deleteConfirm && (
        <ConfirmDialog
          title="Excluir Tarefa"
          message={`Tem certeza que deseja excluir "${deleteConfirm.title}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  );
}
