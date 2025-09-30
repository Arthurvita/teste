import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task } from '@/types';
import { saveTasks, getTasks } from '@/utils/localStorage';
import { toast } from '@/hooks/use-toast';

interface TaskContextData {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => void;
  getTasksByCondominio: (condominioId: string) => Task[];
  getOverdueTasks: () => Task[];
}

const TaskContext = createContext<TaskContextData>({} as TaskContextData);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const stored = getTasks();
    setTasks(stored);
  }, []);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    saveTasks(updated);

    toast({
      title: "Tarefa criada",
      description: `${newTask.titulo} foi adicionada.`,
    });
  };

  const updateTask = (id: string, taskData: Partial<Task>) => {
    const updated = tasks.map(t =>
      t.id === id ? { ...t, ...taskData, updatedAt: new Date().toISOString() } : t
    );
    setTasks(updated);
    saveTasks(updated);

    toast({
      title: "Tarefa atualizada",
      description: "As alterações foram salvas.",
    });
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveTasks(updated);

    toast({
      title: "Tarefa removida",
      description: "A tarefa foi excluída.",
    });
  };

  const duplicateTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const duplicated: Task = {
      ...task,
      id: crypto.randomUUID(),
      titulo: `${task.titulo} (Cópia)`,
      status: 'pendente',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...tasks, duplicated];
    setTasks(updated);
    saveTasks(updated);

    toast({
      title: "Tarefa duplicada",
      description: "Uma cópia foi criada.",
    });
  };

  const getTasksByCondominio = (condominioId: string) => {
    return tasks.filter(t => t.condominioId === condominioId);
  };

  const getOverdueTasks = () => {
    const now = new Date();
    return tasks.filter(t => 
      t.status !== 'concluida' && new Date(t.vencimentoInterno) < now
    );
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        duplicateTask,
        getTasksByCondominio,
        getOverdueTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
