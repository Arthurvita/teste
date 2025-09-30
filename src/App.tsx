import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { CondominioProvider } from "./contexts/CondominioContext";
import { TaskProvider } from "./contexts/TaskContext";
import { ComunicadoProvider } from "./contexts/ComunicadoContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./pages/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Condominios from "./pages/Condominios";
import Tarefas from "./pages/Tarefas";
import Comunicados from "./pages/Comunicados";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <CondominioProvider>
            <TaskProvider>
              <ComunicadoProvider>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Dashboard />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/condominios"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Condominios />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/tarefas"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Tarefas />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/comunicados"
                    element={
                      <ProtectedRoute>
                        <Layout>
                          <Comunicados />
                        </Layout>
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </ComunicadoProvider>
            </TaskProvider>
          </CondominioProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
