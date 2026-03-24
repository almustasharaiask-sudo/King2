import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout, ProtectedRoute } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Consultant } from './pages/Consultant';
import { Defense } from './pages/Defense';
import { Judge } from './pages/Judge';
import { Analyst } from './pages/Analyst';
import { Financial } from './pages/Financial';
import { Consultation } from './pages/Consultation';
import { Templates } from './pages/Templates';
import { Admin } from './pages/Admin';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="consultant" element={<Consultant />} />
            <Route path="defense" element={<Defense />} />
            <Route path="judge" element={<Judge />} />
            <Route path="analyst" element={<Analyst />} />
            <Route path="financial" element={<Financial />} />
            <Route path="consultation" element={<Consultation />} />
            <Route path="templates" element={<Templates />} />
            <Route
              path="admin"
              element={
                <ProtectedRoute adminOnly>
                  <Admin />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
