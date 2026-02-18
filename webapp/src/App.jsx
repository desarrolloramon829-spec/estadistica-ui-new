import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { InformeProvider } from './context/InformeContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Regional from './pages/Regional';
import Comisaria from './pages/Comisaria';
import EstadisticasAvanzadas from './pages/EstadisticasAvanzadas';
import GestionOperadores from './pages/GestionOperadores';
import MapaDelitos from './pages/MapaDelitos';
import GeneradorInformes from './pages/GeneradorInformes';
import NotificacionesErrores from './pages/NotificacionesErrores';
import './App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <InformeProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/regional/:id"
            element={
              <ProtectedRoute>
                <Regional />
              </ProtectedRoute>
            }
          />
          <Route
            path="/comisaria/:id"
            element={
              <ProtectedRoute>
                <Comisaria />
              </ProtectedRoute>
            }
          />
          <Route
            path="/estadisticas-avanzadas"
            element={
              <ProtectedRoute>
                <EstadisticasAvanzadas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operadores"
            element={
              <ProtectedRoute>
                <GestionOperadores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mapa"
            element={
              <ProtectedRoute>
                <MapaDelitos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/informe"
            element={
              <ProtectedRoute>
                <GeneradorInformes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notificaciones-errores"
            element={
              <ProtectedRoute>
                <NotificacionesErrores />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </InformeProvider>
  );
}

export default App;