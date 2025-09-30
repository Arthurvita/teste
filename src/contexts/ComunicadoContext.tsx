import React, { createContext, useContext, useState, useEffect } from 'react';
import { Comunicado } from '@/types';
import { saveComunicados, getComunicados } from '@/utils/localStorage';
import { toast } from '@/hooks/use-toast';

interface ComunicadoContextData {
  comunicados: Comunicado[];
  addComunicado: (comunicado: Omit<Comunicado, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateComunicado: (id: string, comunicado: Partial<Comunicado>) => void;
  deleteComunicado: (id: string) => void;
  getComunicadosByCondominio: (condominioId: string) => Comunicado[];
}

const ComunicadoContext = createContext<ComunicadoContextData>({} as ComunicadoContextData);

export const ComunicadoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);

  useEffect(() => {
    const stored = getComunicados();
    setComunicados(stored);
  }, []);

  const addComunicado = (comunicadoData: Omit<Comunicado, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newComunicado: Comunicado = {
      ...comunicadoData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [...comunicados, newComunicado];
    setComunicados(updated);
    saveComunicados(updated);

    toast({
      title: "Comunicado publicado",
      description: `${newComunicado.titulo} foi adicionado.`,
    });
  };

  const updateComunicado = (id: string, comunicadoData: Partial<Comunicado>) => {
    const updated = comunicados.map(c =>
      c.id === id ? { ...c, ...comunicadoData, updatedAt: new Date().toISOString() } : c
    );
    setComunicados(updated);
    saveComunicados(updated);

    toast({
      title: "Comunicado atualizado",
      description: "As alterações foram salvas.",
    });
  };

  const deleteComunicado = (id: string) => {
    const updated = comunicados.filter(c => c.id !== id);
    setComunicados(updated);
    saveComunicados(updated);

    toast({
      title: "Comunicado removido",
      description: "O comunicado foi excluído.",
    });
  };

  const getComunicadosByCondominio = (condominioId: string) => {
    return comunicados.filter(c => c.condominioId === condominioId).sort((a, b) => 
      new Date(b.dataPublicacao).getTime() - new Date(a.dataPublicacao).getTime()
    );
  };

  return (
    <ComunicadoContext.Provider
      value={{
        comunicados,
        addComunicado,
        updateComunicado,
        deleteComunicado,
        getComunicadosByCondominio,
      }}
    >
      {children}
    </ComunicadoContext.Provider>
  );
};

export const useComunicados = () => {
  const context = useContext(ComunicadoContext);
  if (!context) {
    throw new Error('useComunicados must be used within a ComunicadoProvider');
  }
  return context;
};
