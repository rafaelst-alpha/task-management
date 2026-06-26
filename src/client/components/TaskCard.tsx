import React from "react";
import type { Task } from "../types";

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onView: () => void;
  onDelete: () => void;
  onStatusChange: (status: string) => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

function isOverdue(dateStr: string | null, status: string): boolean {
  if (!dateStr || status === "done") return false;
  return new Date(dateStr + "T23:59:59") < new Date();
}

export function TaskCard({ task, onEdit, onView, onDelete, onStatusChange }: TaskCardProps) {
  const overdue = isOverdue(task.due_date, task.status);
  
  const nextStatus = task.status === "todo" ? "in_progress" : task.status === "in_progress" ? "done" : "todo";
  const statusIcon = task.status === "todo" 
    ? "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Z" // circle
    : task.status === "in_progress"
    ? "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm45.66-109.66a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32,0l-40-40a8,8,0,0,1,11.32-11.32L128,132.69l34.34-34.35A8,8,0,0,1,173.66,106.34Z" // arrow circle
    : "M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"; // check circle

  return (
    <div
      onClick={onView}
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group"
    >
      {/* Top: Category + Priority */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{ backgroundColor: task.category_color + "20", color: task.category_color }}
        >
          {task.category_name}
        </span>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: task.priority_color + "20", color: task.priority_color }}
        >
          {task.priority_name}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-2 line-clamp-2">
        {task.title}
      </h3>

      {/* Due date */}
      {task.due_date && (
        <div className={`flex items-center gap-1.5 text-xs mb-3 ${overdue ? "text-red-500 font-medium" : "text-slate-500"}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256">
            <path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V208Z"/>
          </svg>
          {overdue ? "Atrasada — " : ""}{formatDate(task.due_date)}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button
          onClick={(e) => { e.stopPropagation(); onStatusChange(nextStatus); }}
          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          title={task.status === "done" ? "Mover para A Fazer" : task.status === "in_progress" ? "Marcar como Concluída" : "Iniciar"}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill={task.status === "done" ? "#22c55e" : "#6366f1"} viewBox="0 0 256 256">
            <path d={statusIcon}/>
          </svg>
        </button>
        
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
            title="Editar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256">
              <path d="M227.31,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120Z"/>
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
            title="Excluir"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256">
              <path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
