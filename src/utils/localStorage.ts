import { User, Condominio, Task, Comunicado } from '@/types';

const STORAGE_KEYS = {
  USER: 'condomanager_user',
  CONDOMINIOS: 'condomanager_condominios',
  TASKS: 'condomanager_tasks',
  COMUNICADOS: 'condomanager_comunicados',
};

// User
export const saveUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

// Condomínios
export const saveCondominios = (condominios: Condominio[]) => {
  localStorage.setItem(STORAGE_KEYS.CONDOMINIOS, JSON.stringify(condominios));
};

export const getCondominios = (): Condominio[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CONDOMINIOS);
  return data ? JSON.parse(data) : [];
};

// Tasks
export const saveTasks = (tasks: Task[]) => {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
};

export const getTasks = (): Task[] => {
  const data = localStorage.getItem(STORAGE_KEYS.TASKS);
  return data ? JSON.parse(data) : [];
};

// Comunicados
export const saveComunicados = (comunicados: Comunicado[]) => {
  localStorage.setItem(STORAGE_KEYS.COMUNICADOS, JSON.stringify(comunicados));
};

export const getComunicados = (): Comunicado[] => {
  const data = localStorage.getItem(STORAGE_KEYS.COMUNICADOS);
  return data ? JSON.parse(data) : [];
};

// Clear all data
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
};
