import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Task } from '@/types';
import { Calendar } from 'lucide-react';
import { formatDate } from '@/utils/dateUtils';

interface TaskCalendarProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

const TaskCalendar = ({ tasks, onTaskClick }: TaskCalendarProps) => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    
    tasks.forEach(task => {
      const taskDate = new Date(task.vencimentoInterno);
      if (taskDate.getMonth() === currentMonth && taskDate.getFullYear() === currentYear) {
        const day = taskDate.getDate();
        const key = day.toString();
        if (!map.has(key)) {
          map.set(key, []);
        }
        map.get(key)!.push(task);
      }
    });
    
    return map;
  }, [tasks, currentMonth, currentYear]);

  const getDayStatus = (day: number) => {
    const tasksForDay = tasksByDate.get(day.toString()) || [];
    if (tasksForDay.length === 0) return null;
    
    const hasPending = tasksForDay.some(t => t.status !== 'concluida');
    const hasCompleted = tasksForDay.some(t => t.status === 'concluida');
    
    if (hasPending) return 'pending';
    if (hasCompleted) return 'completed';
    return null;
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells before first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square p-2 border border-border/50" />
      );
    }
    
    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getDayStatus(day);
      const tasksForDay = tasksByDate.get(day.toString()) || [];
      const isToday = day === currentDate.getDate();
      
      days.push(
        <div
          key={day}
          className={`aspect-square p-2 border border-border/50 relative cursor-pointer hover:bg-accent/50 transition-colors ${
            isToday ? 'bg-accent/30 font-bold' : ''
          }`}
          onClick={() => tasksForDay.length > 0 && onTaskClick?.(tasksForDay[0])}
        >
          <div className="text-sm">{day}</div>
          {status && (
            <div className="absolute bottom-1 right-1">
              <div
                className={`w-2 h-2 rounded-full ${
                  status === 'pending' ? 'bg-destructive' : 'bg-success'
                }`}
              />
            </div>
          )}
          {tasksForDay.length > 1 && (
            <Badge variant="secondary" className="absolute top-1 right-1 text-xs px-1 py-0">
              {tasksForDay.length}
            </Badge>
          )}
        </div>
      );
    }
    
    return days;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Calendário de Tarefas - {monthNames[currentMonth]} {currentYear}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-destructive" />
              <span>Em aberto</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success" />
              <span>Concluída</span>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-0 border border-border rounded-lg overflow-hidden">
            {weekDays.map(day => (
              <div
                key={day}
                className="p-2 text-center text-sm font-semibold bg-muted border-b border-border"
              >
                {day}
              </div>
            ))}
            {renderCalendarDays()}
          </div>
          
          {tasks.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Próximas Tarefas</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {tasks
                  .filter(t => t.status !== 'concluida')
                  .sort((a, b) => new Date(a.vencimentoInterno).getTime() - new Date(b.vencimentoInterno).getTime())
                  .slice(0, 5)
                  .map(task => (
                    <div
                      key={task.id}
                      className="text-sm p-2 rounded-md bg-muted hover:bg-accent cursor-pointer transition-colors"
                      onClick={() => onTaskClick?.(task)}
                    >
                      <div className="font-medium">{task.titulo}</div>
                      <div className="text-xs text-muted-foreground">
                        Vencimento interno: {formatDate(task.vencimentoInterno)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TaskCalendar;
