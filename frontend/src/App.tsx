import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { isLoggedIn } from './lib/api';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Focus from './pages/Focus';
import Habits from './pages/Habits';
import Collection from './pages/Collection';
import StatsPage from './pages/Stats';
import History from './pages/History';
import Quotes from './pages/Quotes';
import Settings from './pages/Settings';
import About from './pages/About';
import type { ReactNode } from 'react';

function Protected({ children }: { children: ReactNode }) {
  const { user, ready } = useApp();
  if (!ready) return <div className="flex min-h-screen items-center justify-center bg-[#121212] text-zinc-400">INJAZ…</div>;
  if (!user && !isLoggedIn()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Listens for 401s from the API client and sends the user back to /login.
function UnauthorizedRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    const handler = () => navigate('/login', { replace: true });
    window.addEventListener('injaz:unauthorized', handler);
    return () => window.removeEventListener('injaz:unauthorized', handler);
  }, [navigate]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <UnauthorizedRedirect />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<Protected><Layout /></Protected>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/focus" element={<Focus />} />
            <Route path="/habits" element={<Habits />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/history" element={<History />} />
            <Route path="/quotes" element={<Quotes />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
