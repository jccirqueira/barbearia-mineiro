import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import TVPanel from './pages/TVPanel';
import AIChatWidget from './components/AIChatWidget';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Agendamentos = lazy(() => import('./pages/Agendamentos'));
const Servicos = lazy(() => import('./pages/Servicos'));
const Financeiro = lazy(() => import('./pages/Financeiro'));
const Compromissos = lazy(() => import('./pages/Compromissos'));
const Clientes = lazy(() => import('./pages/Clientes'));
const Indisponibilidade = lazy(() => import('./pages/Indisponibilidade'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function NotFound() {
  return (
    <div className="min-h-screen bg-barber-bg flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gold mb-4">404</h1>
        <p className="text-gray-400 text-lg">Página não encontrada</p>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
        <ToastProvider>
          <ErrorBoundary>
            <AIChatWidget />

            <Routes>
              <Route path="/login" element={<Login />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
                  <Route path="agendamentos" element={<Suspense fallback={<PageLoader />}><Agendamentos /></Suspense>} />
                  <Route path="servicos" element={<Suspense fallback={<PageLoader />}><Servicos /></Suspense>} />
                  <Route path="financeiro" element={<Suspense fallback={<PageLoader />}><Financeiro /></Suspense>} />
                  <Route path="compromissos" element={<Suspense fallback={<PageLoader />}><Compromissos /></Suspense>} />
                  <Route path="clientes" element={<Suspense fallback={<PageLoader />}><Clientes /></Suspense>} />
                  <Route path="indisponibilidade" element={<Suspense fallback={<PageLoader />}><Indisponibilidade /></Suspense>} />
                </Route>
              </Route>

              <Route path="/tv" element={<TVPanel />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
