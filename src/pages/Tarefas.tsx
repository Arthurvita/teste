import { useState, useMemo } from 'react';
import { Plus, ListTodo, Pencil, Trash2, Copy, Filter } from 'lucide-react';
import TaskCalendar from '@/components/TaskCalendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useTasks } from '@/contexts/TaskContext';
import { useCondominios } from '@/contexts/CondominioContext';
import { useAuth } from '@/contexts/AuthContext';
import { Task, TaskStatus, TaskFrequency } from '@/types';
import { formatDate, isOverdue } from '@/utils/dateUtils';

const Tarefas = () => {
  const { tasks, addTask, updateTask, deleteTask, duplicateTask } = useTasks();
  const { condominios, getCondominioById } = useCondominios();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterCondominio, setFilterCondominio] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // Get all users from localStorage
  const allUsers = useMemo(() => {
    const users = JSON.parse(localStorage.getItem('condomanager_users') || '[]');
    return users.map((u: any) => ({ id: u.id, name: u.name }));
  }, []);
  
  const [formData, setFormData] = useState({
    condominioId: '',
    titulo: '',
    descricao: '',
    responsavelId: user?.id || '',
    status: 'pendente' as TaskStatus,
    frequencia: 'semanal' as TaskFrequency,
    dataInicio: new Date().toISOString().split('T')[0],
    vencimentoLegal: new Date().toISOString().split('T')[0],
    vencimentoInterno: new Date().toISOString().split('T')[0],
    diasPersonalizados: 7,
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filterCondominio !== 'all' && task.condominioId !== filterCondominio) return false;
      if (filterStatus !== 'all' && task.status !== filterStatus) return false;
      return true;
    });
  }, [tasks, filterCondominio, filterStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask) {
      updateTask(editingTask.id, formData);
    } else {
      addTask(formData);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      condominioId: '',
      titulo: '',
      descricao: '',
      responsavelId: user?.id || '',
      status: 'pendente',
      frequencia: 'semanal',
      dataInicio: new Date().toISOString().split('T')[0],
      vencimentoLegal: new Date().toISOString().split('T')[0],
      vencimentoInterno: new Date().toISOString().split('T')[0],
      diasPersonalizados: 7,
    });
    setEditingTask(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      condominioId: task.condominioId,
      titulo: task.titulo,
      descricao: task.descricao,
      responsavelId: task.responsavelId,
      status: task.status,
      frequencia: task.frequencia,
      dataInicio: task.dataInicio.split('T')[0],
      vencimentoLegal: task.vencimentoLegal.split('T')[0],
      vencimentoInterno: task.vencimentoInterno.split('T')[0],
      diasPersonalizados: task.diasPersonalizados || 7,
    });
    setIsDialogOpen(true);
  };

  const getStatusBadgeVariant = (status: TaskStatus) => {
    switch (status) {
      case 'concluida': return 'default';
      case 'em-andamento': return 'secondary';
      case 'pendente': return 'outline';
    }
  };

  const getStatusLabel = (status: TaskStatus) => {
    const labels = {
      'pendente': 'Pendente',
      'em-andamento': 'Em Andamento',
      'concluida': 'Concluída'
    };
    return labels[status];
  };

  const getFrequenciaLabel = (freq: TaskFrequency) => {
    const labels = {
      'diaria': 'Diária',
      'semanal': 'Semanal',
      'mensal': 'Mensal',
      'personalizada': 'Personalizada'
    };
    return labels[freq];
  };

  const getResponsavelName = (responsavelId: string) => {
    const user = allUsers.find((u: any) => u.id === responsavelId);
    return user?.name || 'Não atribuído';
  };

  return (
    <div className="space-y-8">
      <TaskCalendar tasks={tasks} onTaskClick={handleEdit} />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tarefas</h1>
          <p className="text-muted-foreground">Gerencie as tarefas dos condomínios</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Tarefa
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="condominio">Condomínio *</Label>
                <Select
                  value={formData.condominioId}
                  onValueChange={(value) => setFormData({ ...formData, condominioId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um condomínio" />
                  </SelectTrigger>
                  <SelectContent>
                    {condominios.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="titulo">Título *</Label>
                <Input
                  id="titulo"
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsavel">Responsável *</Label>
                <Select
                  value={formData.responsavelId}
                  onValueChange={(value) => setFormData({ ...formData, responsavelId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um responsável" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUsers.map((u: any) => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as TaskStatus })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pendente">Pendente</SelectItem>
                      <SelectItem value="em-andamento">Em Andamento</SelectItem>
                      <SelectItem value="concluida">Concluída</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="frequencia">Frequência</Label>
                  <Select
                    value={formData.frequencia}
                    onValueChange={(value) => setFormData({ ...formData, frequencia: value as TaskFrequency })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diaria">Diária</SelectItem>
                      <SelectItem value="semanal">Semanal</SelectItem>
                      <SelectItem value="mensal">Mensal</SelectItem>
                      <SelectItem value="personalizada">Personalizada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.frequencia === 'personalizada' && (
                <div className="space-y-2">
                  <Label htmlFor="diasPersonalizados">Dias entre repetições</Label>
                  <Input
                    id="diasPersonalizados"
                    type="number"
                    min="1"
                    value={formData.diasPersonalizados}
                    onChange={(e) => setFormData({ ...formData, diasPersonalizados: parseInt(e.target.value) })}
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataInicio">Data de Início</Label>
                  <Input
                    id="dataInicio"
                    type="date"
                    value={formData.dataInicio}
                    onChange={(e) => setFormData({ ...formData, dataInicio: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vencimentoLegal">Vencimento Legal *</Label>
                  <Input
                    id="vencimentoLegal"
                    type="date"
                    value={formData.vencimentoLegal}
                    onChange={(e) => setFormData({ ...formData, vencimentoLegal: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vencimentoInterno">Vencimento Interno *</Label>
                  <Input
                    id="vencimentoInterno"
                    type="date"
                    value={formData.vencimentoInterno}
                    onChange={(e) => setFormData({ ...formData, vencimentoInterno: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingTask ? 'Salvar Alterações' : 'Criar Tarefa'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filtros:</span>
        </div>
        <Select value={filterCondominio} onValueChange={setFilterCondominio}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Todos os condomínios" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os condomínios</SelectItem>
            {condominios.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="em-andamento">Em Andamento</SelectItem>
            <SelectItem value="concluida">Concluída</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ListTodo className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma tarefa encontrada.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const condominio = getCondominioById(task.condominioId);
            const overdue = task.status !== 'concluida' && isOverdue(task.vencimentoInterno);

            return (
              <Card key={task.id} className={overdue ? 'border-destructive' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{task.titulo}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{condominio?.nome}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" variant="outline" onClick={() => duplicateTask(task.id)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="outline" onClick={() => handleEdit(task)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir a tarefa "{task.titulo}"?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteTask(task.id)}>
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {task.descricao && (
                    <p className="text-sm text-muted-foreground">{task.descricao}</p>
                  )}
                  <div className="text-sm mb-2">
                    <strong>Responsável:</strong> {getResponsavelName(task.responsavelId)}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={getStatusBadgeVariant(task.status)}>
                      {getStatusLabel(task.status)}
                    </Badge>
                    <Badge variant="outline">{getFrequenciaLabel(task.frequencia)}</Badge>
                    {overdue && <Badge variant="destructive">Atrasada</Badge>}
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-muted-foreground mt-2">
                    <span>Início: {formatDate(task.dataInicio)}</span>
                    <span>Vencimento Legal: {formatDate(task.vencimentoLegal)}</span>
                    <span>Vencimento Interno: {formatDate(task.vencimentoInterno)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Tarefas;
