import React from "react";
import type { Task } from "../types";
import { TaskCard } from "./TaskCard";

interface KanbanBoardProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onViewTask: (task: Task) => void;
  onDeleteTask: (id: number, title: string) => void;
  onStatusChange: (id: number, status: string) => void;
}

const columns = [
  { id: "todo", label: "A Fazer", color: "border-amber-400", bgColor: "bg-amber-50", textColor: "text-amber-700", dotColor: "bg-amber-400" },
  { id: "in_progress", label: "Em Progresso", color: "border-blue-400", bgColor: "bg-blue-50", textColor: "text-blue-700", dotColor: "bg-blue-400" },
  { id: "done", label: "Concluída", color: "border-emerald-400", bgColor: "bg-emerald-50", textColor: "text-emerald-700", dotColor: "bg-emerald-400" },
];

export function KanbanBoard({ tasks, onEditTask, onViewTask, onDeleteTask, onStatusChange }: KanbanBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {columns.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);
        return (
          <div key={col.id} className="flex flex-col">
            <div className={`flex items-center gap-2 mb-4 pb-3 border-b-2 ${col.color}`}>
              <span className={`w-3 h-3 rounded-full ${col.dotColor}`}></span>
              <h2 className="font-semibold text-slate-700">{col.label}</h2>
              <span className={`ml-auto inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${col.bgColor} ${col.textColor}`}>
                {columnTasks.length}
              </span>
            </div>
            <div className="flex flex-col gap-3 min-h-[200px]">
              {columnTasks.length === 0 ? (
                <div className="flex items-center justify-center h-32 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
                  Nenhuma tarefa
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={() => onEditTask(task)}
                    onView={() => onViewTask(task)}
                    onDelete={() => onDeleteTask(task.id, task.title)}
                    onStatusChange={(status) => onStatusChange(task.id, status)}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
