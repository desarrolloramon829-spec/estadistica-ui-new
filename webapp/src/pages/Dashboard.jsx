import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  MapPin,
  Users,
  FileText,
  LogOut,
  Map,
  Bell,
  RotateCcw,
} from 'lucide-react';
import Footer from '../components/Footer';
import './Dashboard.css';
import io from 'socket.io-client';

function Dashboard() {
  const [usuario, setUsuario] = useState(null);
  const [regionales, setRegionales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificacionesErrores, setNotificacionesErrores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const usuarioData = localStorage.getItem('usuario');
    if (usuarioData) {
      setUsuario(JSON.parse(usuarioData));
    }
    cargarRegionales();
    cargarNotificacionesErrores();

    console.log('🔧 Inicializando socket connection...');

    // Conectar al socket para notificaciones de errores
    const socketConnection = io('http://localhost:3001');

    socketConnection.on('connect', () => {
      console.log(
        '📡 Dashboard conectado al socket para notificaciones de errores - ID:',
        socketConnection.id
      );
    });

    socketConnection.on('nuevos-errores', data => {
      console.log(
        '🔔 Nuevos errores recibidos en Dashboard:',
        data.errores ? data.errores.length : 0,
        'errores'
      );
      const nuevosErrores = data.errores || [];
      setNotificacionesErrores(prev =>
        [...nuevosErrores, ...prev].slice(0, 50)
      );
    });

    socketConnection.on('disconnect', () => {
      console.log('📡 Dashboard desconectado del socket');
    });

    socketConnection.on('connect_error', error => {
      console.error('📡 Error de conexión socket:', error);
    });

    // Cleanup
    return () => {
      socketConnection.disconnect();
    };
  }, []);

  const cargarRegionales = async () => {
    try {
      const response = await api.get('/regionales');
      setRegionales(response.data);
    } catch (error) {
      console.error('Error cargando regionales:', error);
    } finally {
      setLoading(false);
    }
  };

  const cargarNotificacionesErrores = async () => {
    try {
      const response = await api.get('/registros/errores-globales');
      const errores = response.data.errores || [];
      setNotificacionesErrores(errores.slice(0, 20)); // Limitar a 20 errores más recientes
    } catch (error) {
      console.error('Error cargando notificaciones de errores:', error);
    }
  };

  const ejecutarDeteccionErrores = async () => {
    try {
      console.log('🔍 Ejecutando detección de errores...');
      const response = await api.post('/registros/ejecutar-detectar-errores');
      console.log('✅ Resultado:', response.data);
      // Mostrar el panel de notificaciones
      setMostrarNotificacionesErrores(true);
      // Recargar notificaciones después de ejecutar
      await cargarNotificacionesErrores();
    } catch (error) {
      console.error('❌ Error ejecutando detección de errores:', error);
      alert('Error ejecutando detección de errores');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  const handleRegionalClick = regionalId => {
    navigate(`/regional/${regionalId}`);
  };

  const searchRecords = async term => {
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await api.get(
        `/registros/buscar/${encodeURIComponent(term)}`
      );
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error buscando registros:', error);
      setSearchResults([]);
    }
  };

  const handleSearchChange = e => {
    const term = e.target.value;
    setSearchTerm(term);
    searchRecords(term);
  };

  const openModal = async record => {
    try {
      const response = await api.get(`/registros/detalle/${record.id_hecho}`);
      setSelectedRecord(response.data);
      setShowModal(true);
    } catch (error) {
      console.error('Error obteniendo detalle del registro:', error);
      alert('Error al cargar el detalle del registro');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRecord(null);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-content">
          <div className="nav-brand">
            <img
              src="/SECCION ANALISIS.png"
              alt="Sección Análisis"
              className="logo-seccion"
            />
            <img
              src="/ESTADISTICA-Y-SITUACION.png"
              alt="Estadística y Situación"
              className="logo-estadistica"
            />
          </div>
          <div className="nav-user">
            <div className="nav-notifications">
              <button
                className={`btn-notificaciones-errores ${notificacionesErrores.length > 0 ? 'tiene-notificaciones' : ''}`}
                onClick={() => navigate('/notificaciones-errores')}
                title="Ver notificaciones de errores de carga"
              >
                <Bell size={18} />
                {notificacionesErrores.length > 0 && (
                  <span className="contador-notificaciones-errores">
                    {notificacionesErrores.length}
                  </span>
                )}
              </button>

              <button
                className="btn-reload-errores"
                onClick={ejecutarDeteccionErrores}
                title="Buscar nuevos errores de carga"
              >
                <RotateCcw size={18} />
              </button>
            </div>

            <span className="user-name">
              {usuario?.nombre} {usuario?.apellido}
            </span>
            <span className="user-role">{usuario?.rol}</span>
            <button onClick={handleLogout} className="btn-logout">
              <LogOut size={18} />
              Salir
            </button>
          </div>
        </div>
      </nav>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Bienvenido al Sistema</h1>
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por sumario o allanamiento..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
          {searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(record => (
                <div
                  key={record.id_hecho}
                  className="search-result-item"
                  onClick={() => openModal(record)}
                >
                  <strong>Sumario: {record.sumario || 'N/A'}</strong> |
                  Allanamiento: {record.id_allanamiento || 'N/A'} | Fecha:{' '}
                  {record.fecha_delito || 'N/A'}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sections-container">
          <div
            className="section-card"
            onClick={() => navigate('/estadisticas-avanzadas')}
          >
            <FileText size={48} />
            <h2>Estadísticas Avanzadas</h2>
            <p>Análisis detallados con gráficos y comparativas</p>
          </div>

          <div
            className="section-card informe"
            onClick={() => navigate('/informe')}
          >
            <FileText size={48} />
            <h2>Informes</h2>
            <p>Crea informes PDF con gráficos y análisis</p>
          </div>

          {usuario?.rol === 'admin' && (
            <div
              className="section-card admin"
              onClick={() => navigate('/operadores')}
            >
              <Users size={48} />
              <h2>Gestión de Operadores</h2>
              <p>Asignar comisarías y ver errores</p>
            </div>
          )}

          {usuario?.rol === 'filtrador' || usuario?.rol === 'admin' ? (
            <>
              {/* <div className="section-card filtrador">
                                <Users size={48} />
                                <h2>Sección Filtradores</h2>
                                <p>Gestión y corrección de registros</p>
                            </div> */}
              <div
                className="section-card mapa"
                onClick={() => navigate('/mapa')}
              >
                <Map size={48} />
                <h2>Mapa Delictual</h2>
                <p>Visualización geográfica de todos los hechos</p>
              </div>
            </>
          ) : null}
        </div>

        <div className="regionales-header">
          <h2>Regionales</h2>
        </div>

        <div className="regionales-grid">
          {regionales.map(regional => (
            <div
              key={regional.id_regional}
              className="regional-card"
              onClick={() => handleRegionalClick(regional.id_regional)}
            >
              <MapPin size={40} />
              <h3>{regional.nombre_regional}</h3>
              <p>Ver comisarías</p>
            </div>
          ))}
        </div>
      </main>

      {showModal && selectedRecord && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Detalles del Registro</h2>
            <div className="modal-body">
              <p>
                <strong>ID:</strong> {selectedRecord.id}
              </p>
              <p>
                <strong>Nro. Imagen Sumario:</strong>{' '}
                {selectedRecord.nro_imagen_sumario || 'N/A'}
              </p>
              <p>
                <strong>ID Allanamiento:</strong>{' '}
                {selectedRecord.id_allanamiento || 'N/A'}
              </p>
              <p>
                <strong>Jurisdicción:</strong>{' '}
                {selectedRecord.jurisdiccion || 'N/A'}
              </p>
              <p>
                <strong>Dependencia:</strong>{' '}
                {selectedRecord.dependencia || 'N/A'}
              </p>
              <p>
                <strong>Fecha Delito:</strong>{' '}
                {selectedRecord.fecha_delito || 'N/A'}
              </p>
              <p>
                <strong>Hora Delito:</strong>{' '}
                {selectedRecord.hora_delito || 'N/A'}
              </p>
              <p>
                <strong>Franja Horaria:</strong>{' '}
                {selectedRecord.franja_horaria || 'N/A'}
              </p>
              <p>
                <strong>Delito Cometido:</strong>{' '}
                {selectedRecord.delito_cometido || 'N/A'}
              </p>
              <p>
                <strong>Modus Operandi:</strong>{' '}
                {selectedRecord.modus_operandi || 'N/A'}
              </p>
              <p>
                <strong>Lugar Hecho:</strong>{' '}
                {selectedRecord.lugar_hecho || 'N/A'}
              </p>
              <p>
                <strong>Detalle Lugar:</strong>{' '}
                {selectedRecord.detalle_lugar || 'N/A'}
              </p>
              <p>
                <strong>Dirección Hecho:</strong>{' '}
                {selectedRecord.direccion_hecho || 'N/A'}
              </p>
              <p>
                <strong>Arma Utilizada:</strong>{' '}
                {selectedRecord.arma_utilizada || 'N/A'}
              </p>
              <p>
                <strong>Elemento Sustraído:</strong>{' '}
                {selectedRecord.elemento_sustraido || 'N/A'}
              </p>
              <p>
                <strong>Hecho Resuelto:</strong>{' '}
                {selectedRecord.hecho_resuelto || 'N/A'}
              </p>
              <p>
                <strong>Vehículos Utilizados:</strong>{' '}
                {selectedRecord.vehiculos_utilizados || 'N/A'}
              </p>
              <p>
                <strong>Reseña Hecho:</strong>{' '}
                {selectedRecord.reseña_hecho || 'N/A'}
              </p>
              <p>
                <strong>Coord X:</strong> {selectedRecord.coord_x || 'N/A'}
              </p>
              <p>
                <strong>Coord Y:</strong> {selectedRecord.coord_y || 'N/A'}
              </p>
              <p>
                <strong>Mencionado:</strong>{' '}
                {selectedRecord.mencionado || 'N/A'}
              </p>
              <p>
                <strong>Resuelto Por:</strong>{' '}
                {selectedRecord.resuelto_por || 'N/A'}
              </p>

              <p>
                <strong>Fecha de Carga:</strong>{' '}
                {selectedRecord.fecha_registro
                  ? new Date(selectedRecord.fecha_registro).toLocaleString(
                      'es-ES'
                    )
                  : 'N/A'}
              </p>
            </div>
            <button onClick={closeModal} className="modal-close">
              Cerrar
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Dashboard;
