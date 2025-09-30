export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Condominio {
  id: string;
  cnpj: string;
  nome: string;
  endereco: string;
  numeroUnidades: number;
  telefone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'pendente' | 'em-andamento' | 'concluida';
export type TaskFrequency = 'diaria' | 'semanal' | 'mensal' | 'personalizada';

export interface Task {
  id: string;
  condominioId: string;
  titulo: string;
  descricao: string;
  responsavelId: string;
  status: TaskStatus;
  frequencia: TaskFrequency;
  dataInicio: string;
  vencimentoLegal: string;
  vencimentoInterno: string;
  diasPersonalizados?: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comunicado {
  id: string;
  condominioId: string;
  titulo: string;
  descricao: string;
  arquivo?: string;
  dataPublicacao: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalCondominios: number;
  tarefasPendentes: number;
  tarefasEmAndamento: number;
  tarefasConcluidas: number;
  tarefasAtrasadas: number;
  ultimosComunicados: Comunicado[];
}
