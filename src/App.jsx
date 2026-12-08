import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Simulado from './pages/Simulado.jsx';
import Simulados from './pages/Simulados.jsx';
import Resultado from './pages/Resultado.jsx';
import TesteUtilizado from './pages/TesteUtilizado.jsx';
import Admin from './pages/Admin.jsx';

// Só deixa passar quem está logado; os demais vão para /entrar.
function RequireAuth({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? children : <Navigate to="/entrar" state={{ from: loc.pathname }} replace />;
}

// Só administradores acessam /admin (no protótipo a checagem é no front; em produção, valide no backend).
function RequireAdmin({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/entrar" state={{ from: loc.pathname }} replace />;
  return user.role === 'admin' ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/simulados" element={<RequireAuth><Simulados /></RequireAuth>} />
          <Route path="/simulado/:id" element={<RequireAuth><Simulado /></RequireAuth>} />
          <Route path="/simulado" element={<Navigate to="/simulados" replace />} />
          <Route path="/resultado" element={<RequireAuth><Resultado /></RequireAuth>} />
          <Route path="/teste-utilizado" element={<RequireAuth><TesteUtilizado /></RequireAuth>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200/70 bg-white px-5 py-6 text-center text-xs text-slate-500 md:px-14">
        PreparaPro · Cursos e Concursos · Área da Saúde
      </footer>
    </>
  );
}
