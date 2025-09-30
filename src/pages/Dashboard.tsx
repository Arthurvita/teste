import { useMemo } from 'react';
import { Building2, ListTodo, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCondominios } from '@/contexts/CondominioContext';
import { useTasks } from '@/contexts/TaskContext';
import { useComunicados } from '@/contexts/ComunicadoContext';
import { formatDate } from '@/utils/dateUtils';

const Dashboard = () => {
  const { condominios } = useCondominios();
  const { tasks, getOverdueTasks } = useTasks();
  const { comunicados } = useComunicados();

  const stats = useMemo(() => {
    const overdueTasks = getOverdueTasks();
    const pendentes = tasks.filter(t => t.status === 'pendente').length;
    const emAndamento = tasks.filter(t => t.status === 'em-andamento').length;
    const concluidas = tasks.filter(t => t.status === 'concluida').length;
    
    const ultimosComunicados = comunicados
      .sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime())
      .slice(0, 5);

    return {
      totalCondominios: condominios.length,
      tarefasPendentes: pendentes,
      tarefasEmAndamento: emAndamento,
      tarefasConcluidas: concluidas,
      tarefasAtrasadas: overdueTasks.length,
      ultimosComunicados,
    };
  }, [condominios, tasks, comunicados, getOverdueTasks]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral do sistema</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Condomínios"
          value={stats.totalCondominios}
          icon={Building2}
          variant="default"
        />
        <StatsCard
          title="Tarefas Pendentes"
          value={stats.tarefasPendentes}
          icon={ListTodo}
          variant="warning"
        />
        <StatsCard
          title="Em Andamento"
          value={stats.tarefasEmAndamento}
          icon={Clock}
          variant="default"
        />
        <StatsCard
          title="Concluídas"
          value={stats.tarefasConcluidas}
          icon={CheckCircle2}
          variant="success"
        />
      </div>

      {stats.tarefasAtrasadas > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Atenção: Tarefas Atrasadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Você tem <strong>{stats.tarefasAtrasadas}</strong> tarefa(s) atrasada(s) que precisa(m) de atenção.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Últimos Comunicados</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.ultimosComunicados.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum comunicado publicado ainda.</p>
          ) : (
            <div className="space-y-4">
              {stats.ultimosComunicados.map((comunicado) => (
                <div key={comunicado.id} className="flex items-start justify-between pb-4 border-b last:border-0">
                  <div>
                    <h4 className="font-medium">{comunicado.titulo}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {comunicado.descricao.substring(0, 100)}...
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                    {formatDate(comunicado.dataPublicacao)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
