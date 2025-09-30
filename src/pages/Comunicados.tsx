import { useState, useMemo } from 'react';
import { Plus, Megaphone, Pencil, Trash2, Filter, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useComunicados } from '@/contexts/ComunicadoContext';
import { useCondominios } from '@/contexts/CondominioContext';
import { Comunicado } from '@/types';
import { formatDate } from '@/utils/dateUtils';

const Comunicados = () => {
  const { comunicados, addComunicado, updateComunicado, deleteComunicado } = useComunicados();
  const { condominios, getCondominioById } = useCondominios();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingComunicado, setEditingComunicado] = useState<Comunicado | null>(null);
  const [filterCondominio, setFilterCondominio] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    condominioId: '',
    titulo: '',
    descricao: '',
    arquivo: '',
    dataPublicacao: new Date().toISOString().split('T')[0],
  });

  const filteredComunicados = useMemo(() => {
    return comunicados.filter(comunicado => {
      if (filterCondominio !== 'all' && comunicado.condominioId !== filterCondominio) return false;
      if (searchTerm && !comunicado.titulo.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !comunicado.descricao.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      return true;
    }).sort((a, b) => new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime());
  }, [comunicados, filterCondominio, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingComunicado) {
      updateComunicado(editingComunicado.id, formData);
    } else {
      addComunicado(formData);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      condominioId: '',
      titulo: '',
      descricao: '',
      arquivo: '',
      dataPublicacao: new Date().toISOString().split('T')[0],
    });
    setEditingComunicado(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (comunicado: Comunicado) => {
    setEditingComunicado(comunicado);
    setFormData({
      condominioId: comunicado.condominioId,
      titulo: comunicado.titulo,
      descricao: comunicado.descricao,
      arquivo: comunicado.arquivo || '',
      dataPublicacao: comunicado.dataPublicacao.split('T')[0],
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Comunicados</h1>
          <p className="text-muted-foreground">Gerencie os comunicados dos condomínios</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Comunicado
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingComunicado ? 'Editar Comunicado' : 'Novo Comunicado'}
              </DialogTitle>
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
                <Label htmlFor="descricao">Descrição *</Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="arquivo">Arquivo (opcional)</Label>
                <Input
                  id="arquivo"
                  placeholder="Nome ou link do arquivo"
                  value={formData.arquivo}
                  onChange={(e) => setFormData({ ...formData, arquivo: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Para simplificar, armazene apenas o nome ou link do arquivo
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dataPublicacao">Data de Publicação</Label>
                <Input
                  id="dataPublicacao"
                  type="date"
                  value={formData.dataPublicacao}
                  onChange={(e) => setFormData({ ...formData, dataPublicacao: e.target.value })}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingComunicado ? 'Salvar Alterações' : 'Publicar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Buscar comunicados..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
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
        </div>
      </div>

      {filteredComunicados.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum comunicado encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredComunicados.map((comunicado) => {
            const condominio = getCondominioById(comunicado.condominioId);

            return (
              <Card key={comunicado.id}>
                <CardHeader>
                  <CardTitle className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{comunicado.titulo}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{condominio?.nome}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="icon" variant="outline" onClick={() => handleEdit(comunicado)}>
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
                              Tem certeza que deseja excluir o comunicado "{comunicado.titulo}"?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteComunicado(comunicado.id)}>
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm">{comunicado.descricao}</p>
                  {comunicado.arquivo && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span>{comunicado.arquivo}</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Publicado em: {formatDate(comunicado.dataPublicacao)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Comunicados;
