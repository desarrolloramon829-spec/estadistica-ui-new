import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import api from '../services/api';
import './GestionOperadores.css';

function GestionOperadores() {
    const navigate = useNavigate();
    const [operadores, setOperadores] = useState([]);
    const [comisariasDisponibles, setComisariasDisponibles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [operadorEditando, setOperadorEditando] = useState(null);
    const [nuevoOperador, setNuevoOperador] = useState({ nombre_completo: '', numero_orden: '' });
    const [modalComisarias, setModalComisarias] = useState(false);
    const [operadorComisarias, setOperadorComisarias] = useState(null);
    const [busquedaComisarias, setBusquedaComisarias] = useState('');

    useEffect(() => {
        cargarOperadores();
        cargarComisariasDisponibles();
    }, []);

    const cargarOperadores = async () => {
        try {
            setLoading(true);
            const response = await api.get('/operadores');
            setOperadores(response.data);
        } catch (error) {
            console.error('Error cargando operadores:', error);
            alert('Error al cargar operadores');
        } finally {
            setLoading(false);
        }
    };

    const cargarComisariasDisponibles = async () => {
        try {
            const response = await api.get('/operadores/comisarias-disponibles');
            setComisariasDisponibles(response.data);
        } catch (error) {
            console.error('Error cargando comisarías disponibles:', error);
        }
    };

    const abrirModalNuevo = () => {
        setNuevoOperador({ nombre_completo: '', numero_orden: '' });
        setOperadorEditando(null);
        setModalAbierto(true);
    };

    const abrirModalEditar = (operador) => {
        setNuevoOperador({
            nombre_completo: operador.nombre_completo,
            numero_orden: operador.numero_orden || ''
        });
        setOperadorEditando(operador);
        setModalAbierto(true);
    };

    const cerrarModal = () => {
        setModalAbierto(false);
        setNuevoOperador({ nombre_completo: '', numero_orden: '' });
        setOperadorEditando(null);
    };

    const guardarOperador = async () => {
        if (!nuevoOperador.nombre_completo.trim()) {
            alert('El nombre es obligatorio');
            return;
        }

        try {
            if (operadorEditando) {
                await api.put(`/operadores/${operadorEditando.id}`, nuevoOperador);
            } else {
                await api.post('/operadores', nuevoOperador);
            }
            cargarOperadores();
            cerrarModal();
        } catch (error) {
            console.error('Error guardando operador:', error);
            alert('Error al guardar operador');
        }
    };

    const eliminarOperador = async (id, nombre) => {
        if (!confirm(`¿Eliminar operador ${nombre}? Sus comisarías quedarán sin asignar.`)) return;

        try {
            await api.delete(`/operadores/${id}`);
            cargarOperadores();
            cargarComisariasDisponibles();
        } catch (error) {
            console.error('Error eliminando operador:', error);
            alert('Error al eliminar operador');
        }
    };

    const abrirModalComisarias = (operador) => {
        setOperadorComisarias(operador);
        setModalComisarias(true);
    };

    const cerrarModalComisarias = () => {
        setModalComisarias(false);
        setOperadorComisarias(null);
        setBusquedaComisarias('');
        cargarOperadores();
        cargarComisariasDisponibles();
    };

    const agregarComisaria = async (idComisaria) => {
        try {
            await api.post(`/operadores/${operadorComisarias.id}/comisarias`, {
                id_comisaria: idComisaria
            });
            
            // Actualizar localmente
            const comisaria = comisariasDisponibles.find(c => c.id === idComisaria);
            setOperadorComisarias(prev => ({
                ...prev,
                comisarias: [...prev.comisarias, { ...comisaria, errores: 0 }]
            }));
            setComisariasDisponibles(prev => prev.filter(c => c.id !== idComisaria));
        } catch (error) {
            console.error('Error agregando comisaría:', error);
            alert('Error al agregar comisaría');
        }
    };

    const quitarComisaria = async (idComisaria) => {
        try {
            await api.delete(`/operadores/${operadorComisarias.id}/comisarias/${idComisaria}`);
            
            // Actualizar localmente
            const comisaria = operadorComisarias.comisarias.find(c => c.id === idComisaria);
            setOperadorComisarias(prev => ({
                ...prev,
                comisarias: prev.comisarias.filter(c => c.id !== idComisaria)
            }));
            setComisariasDisponibles(prev => [...prev, comisaria]);
        } catch (error) {
            console.error('Error quitando comisaría:', error);
            alert('Error al quitar comisaría');
        }
    };

    const irAComisaria = (idComisaria) => {
        navigate(`/comisaria/${idComisaria}`);
    };

    const getDesglosErrores = (comisaria) => {
        const errores = [];
        if (comisaria.errores_sin_identificador > 0) errores.push(`Sin identificador: ${comisaria.errores_sin_identificador}`);
        if (comisaria.errores_formato_sumario > 0) errores.push(`Formato inválido: ${comisaria.errores_formato_sumario}`);
        if (comisaria.errores_sin_fecha > 0) errores.push(`Sin fecha: ${comisaria.errores_sin_fecha}`);
        if (comisaria.errores_delito_modus > 0) errores.push(`Delito-Modus: ${comisaria.errores_delito_modus}`);
        if (comisaria.errores_franja_horaria > 0) errores.push(`Franja horaria: ${comisaria.errores_franja_horaria}`);
        if (comisaria.errores_elemento_sustraido > 0) errores.push(`Elemento: ${comisaria.errores_elemento_sustraido}`);
        if (comisaria.errores_arma_robo_agravado > 0) errores.push(`Arma: ${comisaria.errores_arma_robo_agravado}`);
        if (comisaria.errores_lugar_detalle > 0) errores.push(`Lugar-Detalle: ${comisaria.errores_lugar_detalle}`);
        if (comisaria.errores_allanamiento_incorrecto > 0) errores.push(`Allanamiento: ${comisaria.errores_allanamiento_incorrecto}`);
        if (comisaria.errores_anio_2024 > 0) errores.push(`Año 2024: ${comisaria.errores_anio_2024}`);
        return errores.length > 0 ? errores.join(' | ') : 'Sin errores';
    };

    // Filtrar comisarías disponibles por búsqueda
    const comisariasDisponiblesFiltradas = comisariasDisponibles.filter(comisaria =>
        comisaria.nombre.toLowerCase().includes(busquedaComisarias.toLowerCase())
    );

    if (loading) {
        return (
            <div className="gestion-operadores">
                <div className="spinner-container">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="gestion-operadores">
            <div className="header-gestion">
                <div className="titulo-seccion">
                    <Users size={32} />
                    <h1>Gestión de Operadores</h1>
                </div>
                <button className="btn-nuevo-operador" onClick={abrirModalNuevo}>
                    <Plus size={20} />
                    Nuevo Operador
                </button>
            </div>

            <div className="tabla-operadores">
                <table>
                    <thead>
                        <tr>
                            <th>Nº</th>
                            <th>Apellido y Nombre</th>
                            <th>Comisarías Asignadas</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {operadores.map((operador, index) => (
                            <tr key={operador.id}>
                                <td>{operador.numero_orden || index + 1}</td>
                                <td className="nombre-operador">{operador.nombre_completo}</td>
                                <td className="comisarias-lista">
                                    {operador.comisarias && operador.comisarias.length > 0 ? (
                                        <div className="comisarias-wrapper">
                                            {operador.comisarias.map(comisaria => (
                                                <div key={comisaria.id} className="comisaria-item">
                                                    <span 
                                                        className="comisaria-link"
                                                        onClick={() => irAComisaria(comisaria.id)}
                                                    >
                                                        {comisaria.nombre}
                                                    </span>
                                                    {comisaria.errores > 0 && (
                                                        <span className="badge-errores" title={getDesglosErrores(comisaria)}>
                                                            ({comisaria.errores})
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="sin-comisarias">Sin comisarías asignadas</span>
                                    )}
                                </td>
                                <td className="acciones-operador">
                                    <button 
                                        className="btn-accion btn-editar-comisarias"
                                        onClick={() => abrirModalComisarias(operador)}
                                        title="Gestionar comisarías"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button 
                                        className="btn-accion btn-editar"
                                        onClick={() => abrirModalEditar(operador)}
                                        title="Editar operador"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button 
                                        className="btn-accion btn-eliminar"
                                        onClick={() => eliminarOperador(operador.id, operador.nombre_completo)}
                                        title="Eliminar operador"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {operadores.length === 0 && (
                            <tr>
                                <td colSpan="4" className="sin-datos">
                                    No hay operadores registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Crear/Editar Operador */}
            {modalAbierto && (
                <div className="modal-overlay" onClick={cerrarModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{operadorEditando ? 'Editar Operador' : 'Nuevo Operador'}</h2>
                            <button className="btn-cerrar" onClick={cerrarModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Apellido y Nombre *</label>
                                <input
                                    type="text"
                                    value={nuevoOperador.nombre_completo}
                                    onChange={(e) => setNuevoOperador({
                                        ...nuevoOperador,
                                        nombre_completo: e.target.value
                                    })}
                                    placeholder="Ej: VALLEJO JESUS"
                                />
                            </div>
                            <div className="form-group">
                                <label>Número de Orden</label>
                                <input
                                    type="number"
                                    value={nuevoOperador.numero_orden}
                                    onChange={(e) => setNuevoOperador({
                                        ...nuevoOperador,
                                        numero_orden: e.target.value
                                    })}
                                    placeholder="Ej: 1"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-cancelar" onClick={cerrarModal}>
                                Cancelar
                            </button>
                            <button className="btn-guardar" onClick={guardarOperador}>
                                <Check size={18} />
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Gestionar Comisarías */}
            {modalComisarias && operadorComisarias && (
                <div className="modal-overlay" onClick={cerrarModalComisarias}>
                    <div className="modal-content modal-comisarias" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Comisarías de {operadorComisarias.nombre_completo}</h2>
                            <button className="btn-cerrar" onClick={cerrarModalComisarias}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="seccion-comisarias">
                                <h3>Comisarías Asignadas ({operadorComisarias.comisarias.length})</h3>
                                <div className="lista-comisarias-asignadas">
                                    {operadorComisarias.comisarias.length > 0 ? (
                                        operadorComisarias.comisarias.map(comisaria => (
                                            <div key={comisaria.id} className="comisaria-asignada">
                                                <span className="nombre-comisaria">{comisaria.nombre}</span>
                                                {comisaria.errores > 0 && (
                                                    <span className="badge-errores-modal">
                                                        {comisaria.errores} errores
                                                    </span>
                                                )}
                                                <button
                                                    className="btn-quitar"
                                                    onClick={() => quitarComisaria(comisaria.id)}
                                                    title="Quitar comisaría"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="sin-comisarias">Sin comisarías asignadas</p>
                                    )}
                                </div>
                            </div>

                            <div className="seccion-comisarias">
                                <h3>Comisarías Disponibles ({comisariasDisponiblesFiltradas.length}{busquedaComisarias ? ` de ${comisariasDisponibles.length}` : ''})</h3>
                                <div className="busqueda-comisarias">
                                    <input
                                        type="text"
                                        placeholder="Buscar comisaría..."
                                        value={busquedaComisarias}
                                        onChange={(e) => setBusquedaComisarias(e.target.value)}
                                        className="input-busqueda"
                                    />
                                </div>
                                <div className="lista-comisarias-disponibles">
                                    {comisariasDisponiblesFiltradas.length > 0 ? (
                                        comisariasDisponiblesFiltradas.map(comisaria => (
                                            <div key={comisaria.id} className="comisaria-disponible">
                                                <span className="nombre-comisaria">{comisaria.nombre}</span>
                                                <button
                                                    className="btn-agregar"
                                                    onClick={() => agregarComisaria(comisaria.id)}
                                                    title="Asignar comisaría"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="sin-comisarias">
                                            {busquedaComisarias ? 'No se encontraron comisarías con ese nombre' : 'Todas las comisarías están asignadas'}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-guardar" onClick={cerrarModalComisarias}>
                                <Check size={18} />
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GestionOperadores;
