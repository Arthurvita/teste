import { format, isPast, addDays, addWeeks, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatDate = (date: string | Date): string => {
  return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
};

export const formatDateTime = (date: string | Date): string => {
  return format(new Date(date), "dd/MM/yyyy HH:mm", { locale: ptBR });
};

export const isOverdue = (date: string): boolean => {
  return isPast(new Date(date)) && !isToday(date);
};

export const isToday = (date: string): boolean => {
  const today = new Date();
  const checkDate = new Date(date);
  return (
    today.getDate() === checkDate.getDate() &&
    today.getMonth() === checkDate.getMonth() &&
    today.getFullYear() === checkDate.getFullYear()
  );
};

export const calculateNextDate = (
  startDate: string,
  frequency: 'diaria' | 'semanal' | 'mensal' | 'personalizada',
  customDays?: number
): string => {
  const date = new Date(startDate);
  
  switch (frequency) {
    case 'diaria':
      return addDays(date, 1).toISOString();
    case 'semanal':
      return addWeeks(date, 1).toISOString();
    case 'mensal':
      return addMonths(date, 1).toISOString();
    case 'personalizada':
      return addDays(date, customDays || 1).toISOString();
    default:
      return date.toISOString();
  }
};
