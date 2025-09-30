import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';
import { saveUser, getUser } from '@/utils/localStorage';
import { toast } from '@/hooks/use-toast';

interface AuthContextData {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = getUser();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulated authentication - in production, this would call an API
    const users = JSON.parse(localStorage.getItem('condomanager_users') || '[]');
    const foundUser = users.find((u: any) => u.email === email && u.password === password);

    if (foundUser) {
      const userData: User = {
        id: foundUser.id,
        email: foundUser.email,
        name: foundUser.name,
        createdAt: foundUser.createdAt,
      };
      setUser(userData);
      saveUser(userData);
      toast({
        title: "Login realizado",
        description: `Bem-vindo(a), ${userData.name}!`,
      });
      return true;
    }

    toast({
      title: "Erro no login",
      description: "Email ou senha inválidos",
      variant: "destructive",
    });
    return false;
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    const users = JSON.parse(localStorage.getItem('condomanager_users') || '[]');
    
    if (users.some((u: any) => u.email === email)) {
      toast({
        title: "Erro no cadastro",
        description: "Este email já está cadastrado",
        variant: "destructive",
      });
      return false;
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password,
      name,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('condomanager_users', JSON.stringify(users));

    const userData: User = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      createdAt: newUser.createdAt,
    };

    setUser(userData);
    saveUser(userData);

    toast({
      title: "Cadastro realizado",
      description: "Sua conta foi criada com sucesso!",
    });

    return true;
  };

  const logout = () => {
    setUser(null);
    saveUser(null);
    toast({
      title: "Logout realizado",
      description: "Até logo!",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
