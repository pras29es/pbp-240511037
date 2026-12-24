import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Courses from './pages/Courses.jsx';
import Tasks from './pages/Tasks.jsx';
import Materials from './pages/Materials.jsx';
import Schedule from './pages/Schedule.jsx';
import Documentation from './pages/Documentation.jsx';
import Monitor from './pages/Monitor.jsx';
import Discussions from './pages/Discussions.jsx';
import Files from './pages/Files.jsx';
import AiAssistant from './pages/AiAssistant.jsx';
import Settings from './pages/Settings.jsx';
import SearchResults from './pages/SearchResults.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-page-bg text-center">
        <span className="font-display text-2xl font-bold tracking-tight text-ink-50">
          Kuliahku
        </span>
        <p className="text-sm text-ink-200">Menyiapkan ruang kuliahmu.</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/app"
          element={
            <Protected>
              <AppShell />
            </Protected>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="courses" element={<Courses />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="materials" element={<Materials />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="documentation" element={<Documentation />} />
          <Route path="monitor" element={<Monitor />} />
          <Route path="discussions" element={<Discussions />} />
          <Route path="files" element={<Files />} />
          <Route path="ai" element={<AiAssistant />} />
          <Route path="settings" element={<Settings />} />
          <Route path="search" element={<SearchResults />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
