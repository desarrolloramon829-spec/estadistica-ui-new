import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Footer from '../components/Footer';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, contraseña });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('usuario', JSON.stringify(response.data.usuario));

      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Sección Imagen - 75% */}
        <div className="login-imagen">
          <img
            src="/oficina-seccion.jpg"
            alt="Centro de Análisis Estratégico"
            className="login-bg-image"
          />
          <div className="login-imagen-overlay"></div>
          <div className="login-imagen-content">
            <div className="login-badge">
              <img
                src="/SECCION ANALISIS.png"
                alt="Sección Análisis"
                className="login-badge-logo"
              />
            </div>
            <h2 className="login-imagen-titulo">
              División Centro de Análisis Estratégico
            </h2>
            <p className="login-imagen-subtitulo">
              Departamento Inteligencia Criminal
            </p>
            <div className="login-imagen-linea"></div>
            <p className="login-imagen-desc">
              Sistema Integrado de Información Criminal
            </p>
          </div>
        </div>

        {/* Sección Formulario - 25% */}
        <div className="login-formulario">
          <div className="login-box">
            <div className="login-header">
              <div className="login-logo-container">
                <img src="/escudo-dic.png" alt="DIC" className="login-escudo" />
              </div>
              <h1>S.I.D.I.C</h1>
              <p>Sistema de Estadísticas</p>
              <span className="login-divider"></span>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">
                  <span className="label-icon">📧</span>
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="usuario@policia.gob.ar"
                  required
                />
                <span className="input-focus-border"></span>
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  <span className="label-icon">🔒</span>
                  Contraseña
                </label>
                <input
                  type="password"
                  id="password"
                  value={contraseña}
                  onChange={e => setContraseña(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <span className="input-focus-border"></span>
              </div>

              {error && (
                <div className="error-message">
                  <span className="error-icon">⚠️</span>
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-login">
                <span className="btn-text">
                  {loading ? 'Ingresando...' : 'Ingresar al Sistema'}
                </span>
                <span className="btn-shimmer"></span>
              </button>
            </form>

            <div className="login-footer-text">
              <p>Policía de Tucumán</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Login;
