import React, { createContext, useContext, useState, useEffect } from 'react';
import { Condominio } from '@/types';
import { saveCondominios, getCondominios } from '@/utils/localStorage';
import { toast } from '@/hooks/use-toast';

interface CondominioContextData {
  condominios: Condominio[];
  addCondominio: (condominio: Omit<Condominio, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCondominio: (id: string, condominio: Partial<Omit<Condominio, 'id' | 'createdAt'>>) => void;
  deleteCondominio: (id: string) => void;
  getCondominioById: (id: string) => Condominio | undefined;
}

const CondominioContext = createContext<CondominioContextData>({} as CondominioContextData);

export const CondominioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [condominios, setCondominios] = useState<Condominio[]>([]);

  useEffect(() => {
    const stored = getCondominios();
    setCondominios(stored);
  }, []);

  const addCondominio = (condominioData: Omit<Condominio, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCondominio: Condominio = {
      ...condominioData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...condominios, newCondominio];
    setCondominios(updated);
    saveCondominios(updated);

    toast({
      title: "Condomínio cadastrado",
      description: `${newCondominio.nome} foi adicionado com sucesso.`,
    });
  };

  const updateCondominio = (id: string, condominioData: Partial<Omit<Condominio, 'id' | 'createdAt'>>) => {
    const updated = condominios.map(c =>
      c.id === id ? { ...c, ...condominioData, updatedAt: new Date().toISOString() } : c
    );
    setCondominios(updated);
    saveCondominios(updated);

    toast({
      title: "Condomínio atualizado",
      description: "As alterações foram salvas.",
    });
  };

  const deleteCondominio = (id: string) => {
    const updated = condominios.filter(c => c.id !== id);
    setCondominios(updated);
    saveCondominios(updated);

    toast({
      title: "Condomínio removido",
      description: "O condomínio foi excluído.",
      variant: "destructive",
    });
  };

  const getCondominioById = (id: string) => {
    return condominios.find(c => c.id === id);
  };

  return (
    <CondominioContext.Provider
      value={{
        condominios,
        addCondominio,
        updateCondominio,
        deleteCondominio,
        getCondominioById,
      }}
    >
      {children}
    </CondominioContext.Provider>
  );
};

export const useCondominios = () => {
  const context = useContext(CondominioContext);
  if (!context) {
    throw new Error('useCondominios must be used within a CondominioProvider');
  }
  return context;
};
