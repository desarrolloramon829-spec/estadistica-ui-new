import { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus, FileText, Download, Plus } from 'lucide-react';
import { useInforme } from '../context/InformeContext';
import { useNavigate } from 'react-router-dom';
import './EstadisticasAvanzadas.css';

// Colores para gráficos multibarras
const COLORES = [
    '#E53935', '#00ACC1', '#7E57C2', '#26A69A', '#FFA726',
    '#66BB6A', '#EC407A', '#5C6BC0', '#FFCA28', '#8D6E63'
];

function EstadisticasAvanzadas() {
    const { agregarElemento, cantidadElementos } = useInforme();
    const navigate = useNavigate();
    
    // Estados para filtros
    const [alcance, setAlcance] = useState('general'); // 'general', 'regional', 'comisaria'
    const [regionales, setRegionales] = useState([]);
    const [regionalSeleccionada, setRegionalSeleccionada] = useState('');
    const [comisarias, setComisarias] = useState([]);
    const [comisariaSeleccionada, setComisariaSeleccionada] = useState([]);
    const [incluirEstafas, setIncluirEstafas] = useState(true); // Filtro para estafas
    
    // Período
    const [periodo, setPeriodo] = useState('semanal'); // 'semanal', 'mensual', 'anual', 'personalizado'
    const [fechaDesde, setFechaDesde] = useState('');
    const [fechaHasta, setFechaHasta] = useState('');
    
    // Datos estadísticos
    const [loading, setLoading] = useState(false);
    const [resumen, setResumen] = useState(null);
    const [topDelitos, setTopDelitos] = useState([]); // Top 8 comparativo
    const [top15Delitos, setTop15Delitos] = useState([]); // Top 15 del mes actual
    const [top15Comparativo, setTop15Comparativo] = useState([]); // Top 15 comparativo completo
    const [periodoInfo, setPeriodoInfo] = useState(null); // Guardar info del período actual y anterior
    const [datosDiaSemana, setDatosDiaSemana] = useState([]);
    const [datosFranjaHoraria, setDatosFranjaHoraria] = useState([]);
    const [datosVehiculos, setDatosVehiculos] = useState([]);
    const [datosArmas, setDatosArmas] = useState([]);
    const [datosElementos, setDatosElementos] = useState([]);
    const [datosAmbito, setDatosAmbito] = useState([]);
    const [delitosXDia, setDelitosXDia] = useState([]);
    const [delitosXFranja, setDelitosXFranja] = useState([]);
    const [tabActiva, setTabActiva] = useState('resumen');
    const [panelHechosAbierto, setPanelHechosAbierto] = useState(false);
    const [hechosFiltrados, setHechosFiltrados] = useState([]);
    const [panelHechosElementoAbierto, setPanelHechosElementoAbierto] = useState(false);
    const [hechosElementoFiltrados, setHechosElementoFiltrados] = useState([]);
    
    // Estados para filtrado por elemento
    const [elementoSeleccionado, setElementoSeleccionado] = useState('');
    const [estadisticasElemento, setEstadisticasElemento] = useState(null);
    const [loadingElemento, setLoadingElemento] = useState(false);

    // Estados para IA
    const [analisisIA, setAnalisisIA] = useState(null);
    const [loadingIA, setLoadingIA] = useState(false);
    const [historialIA, setHistorialIA] = useState([]);
    const [mostrarHistorial, setMostrarHistorial] = useState(false);
    const [analisisSeleccionado, setAnalisisSeleccionado] = useState(null);

    // Estados para delito-modalidad
    const [delitosDisponibles, setDelitosDisponibles] = useState([]);
    const [modalidadesDisponibles, setModalidadesDisponibles] = useState([]);
    const [delitosSeleccionados, setDelitosSeleccionados] = useState([]);
    const [modalidadesSeleccionadas, setModalidadesSeleccionadas] = useState([]);
    const [loadingDelitoModalidad, setLoadingDelitoModalidad] = useState(false);
    const [datosDelitoModalidad, setDatosDelitoModalidad] = useState(null);

    // Estados para evolución mensual
    const [anioSeleccionado, setAnioSeleccionado] = useState(new Date().getFullYear());
    const [datosEvolucionMensual, setDatosEvolucionMensual] = useState([]);

    // Estados para comparativo anual
    const [datosComparativoAnual, setDatosComparativoAnual] = useState(null);
    const [loadingComparativoAnual, setLoadingComparativoAnual] = useState(false);
    const [mes1, setMes1] = useState('1');
    const [anio1, setAnio1] = useState(new Date().getFullYear().toString());
    const [mes2, setMes2] = useState('1');
    const [anio2, setAnio2] = useState((new Date().getFullYear() - 1).toString());
    const [mesSeleccionadoComparativo, setMesSeleccionadoComparativo] = useState(0); // 0 = Enero

    useEffect(() => {
        cargarRegionales();
        calcularFechasPorDefecto();
    }, []);

    useEffect(() => {
        if ((alcance === 'regional' || alcance === 'comisaria') && regionalSeleccionada) {
            cargarComisarias(regionalSeleccionada);
        }
    }, [alcance, regionalSeleccionada]);

    const calcularFechasPorDefecto = () => {
        const hoy = new Date();
        const hace7Dias = new Date();
        hace7Dias.setDate(hoy.getDate() - 7);
        
        setFechaHasta(hoy.toISOString().split('T')[0]);
        setFechaDesde(hace7Dias.toISOString().split('T')[0]);
    };

    const cargarRegionales = async () => {
        try {
            const response = await api.get('/regionales');
            setRegionales(response.data);
        } catch (error) {
            console.error('Error cargando regionales:', error);
        }
    };

    const cargarComisarias = async (idRegional) => {
        try {
            const response = await api.get(`/regionales/${idRegional}/comisarias`);
            setComisarias(response.data);
        } catch (error) {
            console.error('Error cargando comisarías:', error);
        }
    };

    const cargarHechos = async () => {
        try {
            // Si no hay fechas, no cargar nada
            if (!fechaDesde || !fechaHasta) {
                setHechosFiltrados([]);
                return;
            }

            const params = {
                desde: fechaDesde,
                hasta: fechaHasta,
                limit: 1000
            };

            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada; // Enviar array de comisarias
            }

            const response = await api.get('/estadisticas/hechos', { params });
            const hechos = Array.isArray(response.data) ? response.data : (response.data.hechos || response.data.data || []);
            
            // Filtrar estafas si es necesario
            const hechosFiltrados = !incluirEstafas 
                ? hechos.filter(h => {
                    const delito = (h.delito || h.tipo_delito || '').toUpperCase();
                    return !delito.includes('ESTAFA') || (h.modus_operandi === 'CUENTO_DEL_TIO');
                })
                : hechos;
            
            setHechosFiltrados(hechosFiltrados);
        } catch (error) {
            console.error('Error cargando hechos:', error);
            setHechosFiltrados([]);
        }
    };

    const abrirPanelHechos = () => {
        setPanelHechosAbierto(true);
        cargarHechos();
    };

    // Función para generar análisis con IA
    const generarAnalisisIA = async () => {
        if (comisariaSeleccionada.length !== 1 || !fechaDesde || !fechaHasta) {
            alert('Seleccione exactamente una comisaría y período para el análisis IA');
            return;
        }

        setLoadingIA(true);
        try {
            const response = await api.post('/estadisticas/analisis-ia', {
                id_comisaria: comisariaSeleccionada[0], // Solo la primera (única) comisaria
                desde: fechaDesde,
                hasta: fechaHasta,
                excludeEstafas: !incluirEstafas,
                resumen: resumen
            });

            setAnalisisIA(response.data);
        } catch (error) {
            console.error('Error generando análisis IA:', error);
            alert('Error generando análisis con IA');
        } finally {
            setLoadingIA(false);
        }
    };

    // Función para cargar historial de análisis IA
    const cargarHistorialIA = async () => {
        if (comisariaSeleccionada.length !== 1) return;

        try {
            const response = await api.get(`/estadisticas/historial-analisis/${comisariaSeleccionada[0]}`);
            setHistorialIA(response.data);
            setMostrarHistorial(true);
        } catch (error) {
            console.error('Error cargando historial IA:', error);
        }
    };

    // Función para ver análisis específico
    const verAnalisis = async (id) => {
        try {
            const response = await api.get(`/estadisticas/analisis/${id}`);
            setAnalisisSeleccionado(response.data);
        } catch (error) {
            console.error('Error obteniendo análisis:', error);
        }
    };

    // Funciones para delito-modalidad
    const cargarDelitos = async () => {
        try {
            const response = await api.get('/mapa/delitos');
            setDelitosDisponibles(response.data);
        } catch (error) {
            console.error('Error cargando delitos:', error);
        }
    };

    const cargarModalidades = async () => {
        if (delitosSeleccionados.length === 0) {
            setModalidadesDisponibles([]);
            return;
        }
        
        try {
            // Cargar modalidades para todos los delitos seleccionados
            const modalidadesUnicas = new Set();
            for (const delito of delitosSeleccionados) {
                const response = await api.get(`/mapa/modus-operandi/${encodeURIComponent(delito)}`);
                response.data.forEach(modalidad => modalidadesUnicas.add(modalidad));
            }
            setModalidadesDisponibles(Array.from(modalidadesUnicas));
        } catch (error) {
            console.error('Error cargando modalidades:', error);
        }
    };

    const generarEstadisticasDelitoModalidad = async () => {
        if (delitosSeleccionados.length === 0) return;

        setLoadingDelitoModalidad(true);
        try {
            const params = {
                delitos: delitosSeleccionados.join(','),
                desde: fechaDesde,
                hasta: fechaHasta,
                alcance,
                excludeEstafas: !incluirEstafas
            };

            if (modalidadesSeleccionadas.length > 0) {
                params.modalidades = modalidadesSeleccionadas.join(',');
            }

            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada.join(',');
            }

            const response = await api.get('/estadisticas/por-delito-modalidad', { params });
            setDatosDelitoModalidad(response.data);
        } catch (error) {
            console.error('Error generando estadísticas por delito-modalidad:', error);
            alert('Error generando estadísticas');
        } finally {
            setLoadingDelitoModalidad(false);
        }
    };

    // Función para cargar evolución mensual
    const cargarEvolucionMensual = async () => {
        if (comisariaSeleccionada.length !== 1) return;

        try {
            const response = await api.get('/estadisticas/evolucion-mensual', {
                params: {
                    id_comisaria: comisariaSeleccionada[0],
                    anio: anioSeleccionado,
                    excludeEstafas: !incluirEstafas
                }
            });
            setDatosEvolucionMensual(response.data);
        } catch (error) {
            console.error('Error cargando evolución mensual:', error);
        }
    };

    // Función para cargar comparativo anual
    const cargarComparativoAnual = async (incluirPeriodos = false) => {
        setLoadingComparativoAnual(true);
        try {
            const params = {
                anio_actual: new Date().getFullYear(),
                anio_anterior: new Date().getFullYear() - 1,
                excludeEstafas: !incluirEstafas
            };

            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada.join(',');
            }

            if (incluirPeriodos) {
                params.mes1 = mes1;
                params.anio1 = anio1;
                params.mes2 = mes2;
                params.anio2 = anio2;
            }

            const response = await api.get('/estadisticas/comparativo-anual', { params });
            setDatosComparativoAnual(response.data);
        } catch (error) {
            console.error('Error cargando comparativo anual:', error);
            setDatosComparativoAnual(null);
        } finally {
            setLoadingComparativoAnual(false);
        }
    };

    // Efecto para cargar delitos cuando se active el tab
    useEffect(() => {
        if (tabActiva === 'delitoModalidad' && delitosDisponibles.length === 0) {
            cargarDelitos();
        }
    }, [tabActiva]);

    // Efecto para cargar comparativo anual cuando se active el tab
    useEffect(() => {
        if (tabActiva === 'comparativoAnual' && !datosComparativoAnual) {
            cargarComparativoAnual();
        }
    }, [tabActiva, alcance, regionalSeleccionada, comisariaSeleccionada, incluirEstafas]);

    // Efecto para cargar modalidades cuando cambien delitos seleccionados
    useEffect(() => {
        cargarModalidades();
        // Resetear modalidades seleccionadas cuando cambien los delitos
        setModalidadesSeleccionadas([]);
    }, [delitosSeleccionados]);

    // Efecto para cargar evolución mensual cuando cambie año o comisaria
    useEffect(() => {
        if (alcance === 'comisaria' && comisariaSeleccionada.length === 1) {
            cargarEvolucionMensual();
        }
    }, [anioSeleccionado, comisariaSeleccionada, incluirEstafas]);

    const generarEstadisticas = async () => {
        if (!fechaDesde || !fechaHasta) {
            alert('Seleccione un rango de fechas');
            return;
        }

        setLoading(true);
        try {
            const params = {
                alcance,
                desde: fechaDesde,
                hasta: fechaHasta,
                excludeEstafas: !incluirEstafas
            };

            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada; // Enviar array de comisarias
            }

            const [
                resumenRes,
                topDelitosRes,
                diaSemanaRes,
                franjaRes,
                vehiculosRes,
                armasRes,
                elementosRes,
                ambitoRes
            ] = await Promise.all([
                api.get('/estadisticas/resumen', { params }),
                api.get('/estadisticas/top-delitos', { params: { ...params, limit: 20 } }), // Pedir 20 para compensar filtrado
                api.get('/estadisticas/por-dia-semana', { params }),
                api.get('/estadisticas/por-franja', { params }),
                api.get('/estadisticas/vehiculos', { params }),
                api.get('/estadisticas/armas', { params }),
                api.get('/estadisticas/elementos', { params }),
                api.get('/estadisticas/ambito', { params })
            ]);

            // Procesar top delitos PRIMERO para poder usarlos en el resumen
            let delitosRaw = topDelitosRes.data.delitos;
            if (!incluirEstafas) {
                delitosRaw = filtrarEstafas(delitosRaw, 'delito');
            }
            const delitosLimpios = delitosRaw
                .map(d => ({
                    ...d,
                    delito: limpiarNombreDelito(d.delito)
                }))
                .filter(d => d.delito); // Remover vacíos
            
            // Filtrar resumen basándose en los delitos filtrados
            let resumenFiltrado = { ...resumenRes.data };
            
            if (!incluirEstafas) {
                // Recalcular totales basándose en delitos filtrados (sin estafas)
                const totalActual = delitosLimpios.reduce((sum, item) => sum + (item.cantidadActual || 0), 0);
                const totalAnterior = delitosLimpios.reduce((sum, item) => sum + (item.cantidadAnterior || 0), 0);
                const totalOriginalActual = resumenRes.data.total.actual;
                const totalOriginalAnterior = resumenRes.data.total.anterior;
                
                // Calcular la proporción de estafas removidas
                const proporcionActual = totalOriginalActual > 0 ? totalActual / totalOriginalActual : 1;
                const proporcionAnterior = totalOriginalAnterior > 0 ? totalAnterior / totalOriginalAnterior : 1;
                
                const variacionTotal = totalAnterior > 0 ? ((totalActual - totalAnterior) / totalAnterior * 100).toFixed(1) : '0';
                
                resumenFiltrado = {
                    ...resumenRes.data,
                    total: {
                        actual: totalActual,
                        anterior: totalAnterior,
                        variacion: parseFloat(variacionTotal)
                    },
                    // Recalcular otras métricas proporcionalmente
                    denuncias: {
                        actual: Math.round(resumenRes.data.denuncias.actual * proporcionActual),
                        anterior: Math.round(resumenRes.data.denuncias.anterior * proporcionAnterior),
                        variacion: null
                    },
                    procedimientos: {
                        actual: Math.round(resumenRes.data.procedimientos.actual * proporcionActual),
                        anterior: Math.round(resumenRes.data.procedimientos.anterior * proporcionAnterior),
                        variacion: null
                    },
                    resueltos: {
                        actual: Math.round(resumenRes.data.resueltos.actual * proporcionActual),
                        anterior: Math.round(resumenRes.data.resueltos.anterior * proporcionAnterior),
                        variacion: null
                    }
                };
                
                // Calcular variación para denuncias
                if (resumenFiltrado.denuncias.anterior > 0) {
                    resumenFiltrado.denuncias.variacion = parseFloat(((resumenFiltrado.denuncias.actual - resumenFiltrado.denuncias.anterior) / resumenFiltrado.denuncias.anterior * 100).toFixed(1));
                }
                
                // Calcular variación para procedimientos
                if (resumenFiltrado.procedimientos.anterior > 0) {
                    resumenFiltrado.procedimientos.variacion = parseFloat(((resumenFiltrado.procedimientos.actual - resumenFiltrado.procedimientos.anterior) / resumenFiltrado.procedimientos.anterior * 100).toFixed(1));
                }
                
                // Calcular variación para resueltos
                if (resumenFiltrado.resueltos.anterior > 0) {
                    resumenFiltrado.resueltos.variacion = parseFloat(((resumenFiltrado.resueltos.actual - resumenFiltrado.resueltos.anterior) / resumenFiltrado.resueltos.anterior * 100).toFixed(1));
                }
            }
            
            setResumen(resumenFiltrado);
            
            // Guardar información del período
            // topDelitosRes.data.periodo = período buscado (actual)
            // topDelitosRes.data.periodoAnterior = período anterior calculado por backend
            setPeriodoInfo({
                anterior: topDelitosRes.data.periodoAnterior,
                actual: topDelitosRes.data.periodo
            });
            
            // Top 8 comparativo
            setTopDelitos(delitosLimpios.slice(0, 8));
            
            // Top 15 comparativo (completo con período anterior)
            setTop15Comparativo(delitosLimpios.slice(0, 15));
            
            // Top 15 del mes actual (solo período actual)
            const top15MesActual = delitosLimpios.slice(0, 15).map(d => {
                const total = delitosLimpios.reduce((sum, item) => sum + item.cantidadActual, 0);
                return {
                    ...d,
                    porcentaje: total > 0 ? ((d.cantidadActual / total) * 100).toFixed(1) : 0
                };
            });
            setTop15Delitos(top15MesActual);
            
            // Filtrar días de semana por estafas
            let diasFiltrados = diaSemanaRes.data.dias;
            if (!incluirEstafas && diaSemanaRes.data.dias && Array.isArray(diaSemanaRes.data.dias[0]?.delitos)) {
                diasFiltrados = diaSemanaRes.data.dias.map(dia => ({
                    ...dia,
                    delitos: (dia.delitos || []).filter(d => {
                        if ((d.delito || '').toUpperCase().includes('ESTAFA')) {
                            return false;
                        }
                        return true;
                    })
                }));
            }
            setDatosDiaSemana(diasFiltrados);
            
            // Filtrar franjas horarias por estafas
            let franjasFiltradasHorarias = franjaRes.data.franjas;
            if (!incluirEstafas && franjaRes.data.franjas && Array.isArray(franjaRes.data.franjas[0]?.delitos)) {
                franjasFiltradasHorarias = franjaRes.data.franjas.map(franja => ({
                    ...franja,
                    delitos: (franja.delitos || []).filter(d => {
                        if ((d.delito || '').toUpperCase().includes('ESTAFA')) {
                            return false;
                        }
                        return true;
                    })
                }));
            }
            setDatosFranjaHoraria(franjasFiltradasHorarias);
            
            // Procesar vehículos: dividir múltiples (campo se llama 'vehiculo')
            const vehiculosData = vehiculosRes.data.vehiculos || [];
            if (vehiculosData.length > 0) {
                const vehiculosProcesados = procesarDatosMultiples(vehiculosData, 'vehiculo', 'cantidad');
                const totalVehiculos = vehiculosProcesados.reduce((sum, v) => sum + v.cantidad, 0);
                const vehiculosConPorcentaje = vehiculosProcesados.map(v => ({
                    ...v,
                    porcentaje: totalVehiculos > 0 ? ((v.cantidad / totalVehiculos) * 100).toFixed(1) : 0
                }));
                setDatosVehiculos(vehiculosConPorcentaje.slice(0, 10));
            } else {
                setDatosVehiculos([]);
            }
            
            // Procesar armas: dividir múltiples (campo se llama 'arma')
            const armasData = armasRes.data.armas || [];
            if (armasData.length > 0) {
                const armasProcesadas = procesarDatosMultiples(armasData, 'arma', 'cantidad');
                const totalArmas = armasProcesadas.reduce((sum, a) => sum + a.cantidad, 0);
                const armasConPorcentaje = armasProcesadas.map(a => ({
                    ...a,
                    porcentaje: totalArmas > 0 ? ((a.cantidad / totalArmas) * 100).toFixed(1) : 0
                }));
                setDatosArmas(armasConPorcentaje.slice(0, 10));
            } else {
                setDatosArmas([]);
            }
            
            // Procesar elementos: dividir múltiples (campo se llama 'elemento')
            const elementosData = elementosRes.data.elementos || [];
            if (elementosData.length > 0) {
                const elementosProcesados = procesarDatosMultiples(elementosData, 'elemento', 'cantidad');
                setDatosElementos(elementosProcesados.slice(0, 30));
            } else {
                setDatosElementos([]);
            }
            
            // Procesar ámbito de ocurrencia
            const ambitoData = ambitoRes.data.ambitos || [];
            if (ambitoData.length > 0) {
                const totalAmbito = ambitoData.reduce((sum, a) => sum + a.cantidad, 0);
                const ambitoConPorcentaje = ambitoData.map(a => ({
                    ...a,
                    porcentaje: totalAmbito > 0 ? ((a.cantidad / totalAmbito) * 100).toFixed(1) : 0
                }));
                setDatosAmbito(ambitoConPorcentaje.slice(0, 6));
            } else {
                setDatosAmbito([]);
            }

            // Delitos por día de la semana
            const delitosXDiaRes = await api.get('/estadisticas/delitos-por-dia', { params });
            const delitosXDiaLimpios = filtrarEstafas(delitosXDiaRes.data || [], 'delito')
                .map(d => ({
                    ...d,
                    delito: limpiarNombreDelito(d.delito)
                }));
            setDelitosXDia(delitosXDiaLimpios);

            // Delitos por franja horaria
            const delitosXFranjaRes = await api.get('/estadisticas/delitos-por-franja', { params });
            const delitosXFranjaLimpios = filtrarEstafas(delitosXFranjaRes.data || [], 'delito')
                .map(d => ({
                    ...d,
                    delito: limpiarNombreDelito(d.delito)
                }));
            setDelitosXFranja(delitosXFranjaLimpios);
        } catch (error) {
            console.error('Error generando estadísticas:', error);
            alert('Error al generar estadísticas');
        } finally {
            setLoading(false);
        }
    };

    const aplicarPeriodoPreestablecido = (tipoPeriodo) => {
        const hoy = new Date();
        let desde = new Date();
        
        switch(tipoPeriodo) {
            case 'semanal':
                desde.setDate(hoy.getDate() - 7);
                break;
            case 'mensual':
                // Primer día del mes actual
                desde.setDate(1);
                break;
            case 'anual':
                desde.setFullYear(hoy.getFullYear() - 1);
                break;
            default:
                return;
        }
        
        setFechaDesde(desde.toISOString().split('T')[0]);
        setFechaHasta(hoy.toISOString().split('T')[0]);
        setPeriodo(tipoPeriodo);
    };

    // Función para limpiar y procesar datos
    const limpiarDato = (dato) => {
        if (!dato || dato === '{}' || dato === '') return null;
        // Quitar llaves
        let limpio = dato.replace(/[{}]/g, '').trim();
        return limpio || null;
    };

    // Función para dividir datos múltiples y contabilizar por separado
    const procesarDatosMultiples = (datos, campoNombre, campoCantidad) => {
        if (!datos || datos.length === 0) return [];
        
        const conteo = {};
        
        datos.forEach(item => {
            const valor = item[campoNombre];
            const cantidad = parseInt(item[campoCantidad]) || 0;
            
            // Saltar valores vacíos, {}, #NINGUNO, #OTROS, etc.
            if (!valor || valor === '{}' || valor.trim() === '' || 
                valor.includes('#NINGUNO') || valor.includes('#NINGUNA') || 
                valor.includes('#OTROS') || valor.includes('#OTRO')) {
                return;
            }
            
            // Quitar llaves y limpiar
            const valorLimpio = valor.replace(/[{}]/g, '').trim();
            
            // Dividir por punto o coma (puede tener múltiples valores)
            const items = valorLimpio.split(/[.,]/).map(v => v.trim()).filter(v => v && v !== '');
            
            if (items.length === 0) return;
            
            // Si solo hay un item, usar cantidad completa. Si hay varios, dividir proporcionalmente
            const cantidadPorItem = items.length > 1 ? cantidad / items.length : cantidad;
            
            items.forEach(item => {
                if (conteo[item]) {
                    conteo[item] += cantidadPorItem;
                } else {
                    conteo[item] = cantidadPorItem;
                }
            });
        });
        
        // Convertir a array y ordenar
        return Object.entries(conteo)
            .map(([nombre, cantidad]) => ({ 
                [campoNombre]: nombre, 
                [campoCantidad]: Math.round(cantidad) 
            }))
            .filter(item => item[campoCantidad] > 0) // Solo mostrar con cantidad > 0
            .sort((a, b) => b[campoCantidad] - a[campoCantidad]);
    };

    // Función para limpiar nombre de delito (quitar código)
    const limpiarNombreDelito = (delito) => {
        if (!delito) return '';
        // Remover patrón ###-NOMBRE
        const match = delito.match(/^\d+-(.+)$/);
        return match ? match[1] : delito;
    };

    // Cargar estadísticas de un elemento seleccionado
    const cargarEstadisticasElemento = async (elemento) => {
        if (!elemento) return;
        
        setLoadingElemento(true);
        try {
            const params = { elemento };
            
            // Agregar filtros según alcance
            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada; // Enviar array de comisarias
            }
            
            // Agregar fechas
            if (fechaDesde) params.desde = fechaDesde;
            if (fechaHasta) params.hasta = fechaHasta;
            
            // Agregar filtro de estafas
            params.excludeEstafas = !incluirEstafas;
            
            // Obtener estadísticas específicas del elemento
            const response = await api.get('/estadisticas/estadisticas-elemento', { params });
            
            // Los datos ya incluyen totalPeriodo y porcentaje calculados correctamente
            setEstadisticasElemento(response.data);
        } catch (error) {
            console.error('Error cargando estadísticas del elemento:', error);
            alert('Error al cargar estadísticas del elemento');
        } finally {
            setLoadingElemento(false);
        }
    };

    // Cargar hechos filtrados por elemento específico
    const cargarHechosPorElemento = async (elemento) => {
        if (!elemento) return;
        
        try {
            const params = {
                elemento,
                desde: fechaDesde,
                hasta: fechaHasta,
                limit: 1000
            };

            // Agregar filtros según alcance
            if (alcance === 'regional' && regionalSeleccionada) {
                params.id_regional = regionalSeleccionada;
            } else if (alcance === 'comisaria' && comisariaSeleccionada.length > 0) {
                params.id_comisarias = comisariaSeleccionada;
            }

            const response = await api.get('/estadisticas/hechos-por-elemento', { params });
            const hechos = Array.isArray(response.data) ? response.data : (response.data.hechos || response.data.data || []);
            
            setHechosElementoFiltrados(hechos);
            setPanelHechosElementoAbierto(true);
        } catch (error) {
            console.error('Error cargando hechos por elemento:', error);
            setHechosElementoFiltrados([]);
        }
    };

    // Función para formatear fecha en formato español
    const formatearFecha = (fechaISO) => {
        if (!fechaISO) return '';
        const fecha = new Date(fechaISO + 'T00:00:00'); // Evitar problemas de zona horaria
        const dia = fecha.getDate();
        const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 
                       'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
        const mes = meses[fecha.getMonth()];
        return `${dia} DE ${mes}`;
    };

    // Filtrar solo CUENTO_DEL_TIO de estafas
    const filtrarEstafas = (datos, campoDelito) => {
        return datos.filter(item => {
            const delito = item[campoDelito] || '';
            // Si es estafa
            if (delito.toUpperCase().includes('ESTAFA')) {
                // Si el filtro está desactivado, excluir todas las estafas
                if (!incluirEstafas) {
                    return false;
                }
                // Si el filtro está activado, solo mostrar si el modus es CUENTO_DEL_TIO
                return item.modus_operandi === 'CUENTO_DEL_TIO';
            }
            return true;
        });
    };

    const exportarGraficoAInforme = (titulo, data, tipoGrafico, dataKey, nameKey, descripcion = '', multipleKeys = null) => {
        agregarElemento({
            tipo: 'grafico',
            titulo,
            data,
            tipoGrafico,
            dataKey,
            nameKey,
            descripcion,
            multipleKeys
        });
        alert(`✅ "${titulo}" agregado al informe`);
    };

    const exportarTablaAInforme = (titulo, columnas, filas, descripcion = '') => {
        agregarElemento({
            tipo: 'tabla',
            titulo,
            columnas,
            filas,
            descripcion
        });
        alert(`✅ "${titulo}" agregado al informe`);
    };

    const renderIndicador = (variacion) => {
        if (!variacion) return null;
        const { diff, porcentaje } = variacion;
        
        if (diff > 0) {
            return <span className="indicador-positivo"><TrendingUp size={16} /> +{porcentaje}%</span>;
        } else if (diff < 0) {
            return <span className="indicador-negativo"><TrendingDown size={16} /> {porcentaje}%</span>;
        } else {
            return <span className="indicador-neutro"><Minus size={16} /> 0%</span>;
        }
    };

    const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];

    return (
        <div className="estadisticas-avanzadas-container">
            {/* Header con Filtros */}
            <div className="estadisticas-header">
                <div className="header-title-section">
                    <h1>📊 Estadísticas Avanzadas</h1>
                    <div className="header-buttons">
                        {cantidadElementos > 0 && (
                            <button className="btn-ir-informe" onClick={() => navigate('/informe')}>
                                <FileText size={18} /> Ver Informe ({cantidadElementos})
                            </button>
                        )}
                        {alcance === 'comisaria' && comisariaSeleccionada.length === 1 && (
                            <button className="btn-historial-ia" onClick={cargarHistorialIA}>
                                📚 Historial IA
                            </button>
                        )}
                    </div>
                </div>
                
                <div className="filtros-principales">
                    {/* Selector de Alcance */}
                    <div className="filtro-alcance">
                        <label>Alcance:</label>
                        <div className="radio-group">
                            <label>
                                <input type="radio" value="general" checked={alcance === 'general'} 
                                       onChange={(e) => setAlcance(e.target.value)} />
                                General
                            </label>
                            <label>
                                <input type="radio" value="regional" checked={alcance === 'regional'} 
                                       onChange={(e) => setAlcance(e.target.value)} />
                                Regional
                            </label>
                            <label>
                                <input type="radio" value="comisaria" checked={alcance === 'comisaria'} 
                                       onChange={(e) => setAlcance(e.target.value)} />
                                Comisaría
                            </label>
                        </div>
                    </div>

                    {/* Filtro de Estafas */}
                    <div className="filtro-estafas">
                        <label className="checkbox-label">
                            <input 
                                type="checkbox" 
                                checked={incluirEstafas} 
                                onChange={(e) => setIncluirEstafas(e.target.checked)} 
                            />
                            <span>ESTAFAS</span>
                        </label>
                    </div>

                    {/* Selector Regional */}
                    {(alcance === 'regional' || alcance === 'comisaria') && (
                        <div className="filtro-select">
                            <label>Regional:</label>
                            <select value={regionalSeleccionada} onChange={(e) => setRegionalSeleccionada(e.target.value)}>
                                <option value="">Seleccionar...</option>
                                {regionales.map(r => (
                                    <option key={r.id_regional} value={r.id_regional}>{r.nombre_regional}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Selector Comisaría */}
                    {alcance === 'comisaria' && regionalSeleccionada && (
                        <div className="filtro-select">
                            <label>Comisarías (máx. 15):</label>
                            <select 
                                multiple 
                                value={comisariaSeleccionada} 
                                onChange={(e) => {
                                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                                    // Limitar a máximo 15 selecciones
                                    if (selectedOptions.length <= 15) {
                                        setComisariaSeleccionada(selectedOptions);
                                    }
                                }}
                                size="15"
                                style={{maxHeight: '100px'}}
                            >
                                {comisarias.map(c => (
                                    <option key={c.id} value={c.id}>{c.nombre}</option>
                                ))}
                            </select>
                            {comisariaSeleccionada.length > 0 && (
                                <small style={{color: 'var(--color-gris-texto)', marginTop: '4px', display: 'block'}}>
                                    {comisariaSeleccionada.length} comisaría{comisariaSeleccionada.length !== 1 ? 's' : ''} seleccionada{comisariaSeleccionada.length !== 1 ? 's' : ''}
                                </small>
                            )}
                        </div>
                    )}
                </div>

                {/* Selector de Período */}
                <div className="filtros-periodo">
                    <div className="periodo-buttons">
                        <button className={periodo === 'semanal' ? 'active' : ''} onClick={() => aplicarPeriodoPreestablecido('semanal')}>Semanal</button>
                        <button className={periodo === 'mensual' ? 'active' : ''} onClick={() => aplicarPeriodoPreestablecido('mensual')}>Mensual</button>
                        <button className={periodo === 'anual' ? 'active' : ''} onClick={() => aplicarPeriodoPreestablecido('anual')}>Anual</button>
                        <button className={periodo === 'personalizado' ? 'active' : ''} onClick={() => setPeriodo('personalizado')}>Personalizado</button>
                    </div>

                    <div className="fechas-grupo">
                        <div>
                            <label>Desde:</label>
                            <input type="date" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} />
                        </div>
                        <div>
                            <label>Hasta:</label>
                            <input type="date" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} />
                        </div>
                    </div>

                    <button className="btn-generar" onClick={generarEstadisticas} disabled={loading}>
                        {loading ? 'Generando...' : '🔍 Generar Estadísticas'}
                    </button>
                </div>
            </div>

            {/* Tabs de Navegación */}
            {resumen && (
                <>
                    <div className="tabs-estadisticas">
                        <button className={tabActiva === 'resumen' ? 'active' : ''} onClick={() => setTabActiva('resumen')}>Resumen</button>
                        <button className={tabActiva === 'top15comparativo' ? 'active' : ''} onClick={() => setTabActiva('top15comparativo')}>Comparativo</button>
                        <button className={tabActiva === 'top15mes' ? 'active' : ''} onClick={() => setTabActiva('top15mes')}>Delitos del Mes</button>
                        <button className={tabActiva === 'diasSemana' ? 'active' : ''} onClick={() => setTabActiva('diasSemana')}>Días de Semana</button>
                        <button className={tabActiva === 'franjas' ? 'active' : ''} onClick={() => setTabActiva('franjas')}>Franjas Horarias</button>
                        <button className={tabActiva === 'medios' ? 'active' : ''} onClick={() => setTabActiva('medios')}>Medios y Ámbito</button>
                        <button className={tabActiva === 'elementos' ? 'active' : ''} onClick={() => setTabActiva('elementos')}>Análisis de Elementos</button>
                        <button className={tabActiva === 'delitoModalidad' ? 'active' : ''} onClick={() => setTabActiva('delitoModalidad')}>Por Delito y Modalidad</button>
                        <button className={tabActiva === 'comparativoAnual' ? 'active' : ''} onClick={() => setTabActiva('comparativoAnual')}>Comparativo Anual</button>
                    </div>

                    {/* Contenido según tab activa */}
                    <div className="contenido-estadisticas">
                        {tabActiva === 'resumen' && resumen && (
                            <div className="seccion-resumen">
                                <div className="cards-resumen">
                    <div className="card-metrica">
                        <div className="metrica-icono total">📊</div>
                        <div className="metrica-info">
                            <span className="metrica-label">Total de Hechos</span>
                            <span className="metrica-valor">{resumen.total.actual}</span>
                            {resumen.total.variacion !== null && resumen.total.variacion !== undefined && (
                                <>
                                    {renderIndicador(resumen.total.variacion)}
                                    <span className="metrica-periodo-anterior">
                                        Período anterior: {resumen.total.anterior || 0}
                                    </span>
                                    {periodoInfo?.anterior && (
                                        <span className="metrica-rango-fechas">
                                            {formatearFecha(periodoInfo.anterior.desde)} al {formatearFecha(periodoInfo.anterior.hasta)}
                                        </span>
                                    )}
                                </>
                            )}
                            <button 
                                onClick={abrirPanelHechos}
                                className="btn-ver-hechos"
                                title="Ver listado detallado de hechos"
                            >
                                📋 Ver Hechos
                            </button>
                        </div>
                    </div>

                    <div className="card-metrica">
                        <div className="metrica-icono denuncias">📝</div>
                        <div className="metrica-info">
                            <span className="metrica-label">Denuncias</span>
                            <span className="metrica-valor">{resumen.denuncias.actual}</span>
                            {resumen.denuncias.variacion !== null && resumen.denuncias.variacion !== undefined && (
                                <>
                                    {renderIndicador(resumen.denuncias.variacion)}
                                    <span className="metrica-periodo-anterior">
                                        Período anterior: {resumen.denuncias.anterior || 0}
                                    </span>
                                    {periodoInfo?.anterior && (
                                        <span className="metrica-rango-fechas">
                                            {formatearFecha(periodoInfo.anterior.desde)} al {formatearFecha(periodoInfo.anterior.hasta)}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    <div className="card-metrica">
                        <div className="metrica-icono procedimientos">🚔</div>
                        <div className="metrica-info">
                            <span className="metrica-label">Procedimientos</span>
                            <span className="metrica-valor">{resumen.procedimientos.actual}</span>
                            {resumen.procedimientos.variacion !== null && resumen.procedimientos.variacion !== undefined && (
                                <>
                                    {renderIndicador(resumen.procedimientos.variacion)}
                                    <span className="metrica-periodo-anterior">
                                        Período anterior: {resumen.procedimientos.anterior || 0}
                                    </span>
                                    {periodoInfo?.anterior && (
                                        <span className="metrica-rango-fechas">
                                            {formatearFecha(periodoInfo.anterior.desde)} al {formatearFecha(periodoInfo.anterior.hasta)}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    <div className="card-metrica">
                        <div className="metrica-icono resueltos">✅</div>
                        <div className="metrica-info">
                            <span className="metrica-label">Resueltos</span>
                            <span className="metrica-valor">{resumen.resueltos.actual}</span>
                            {resumen.resueltos.variacion !== null && resumen.resueltos.variacion !== undefined && (
                                <>
                                    {renderIndicador(resumen.resueltos.variacion)}
                                    <span className="metrica-periodo-anterior">
                                        Período anterior: {resumen.resueltos.anterior || 0}
                                    </span>
                                    {periodoInfo?.anterior && (
                                        <span className="metrica-rango-fechas">
                                            {formatearFecha(periodoInfo.anterior.desde)} al {formatearFecha(periodoInfo.anterior.hasta)}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    

                                </div>

                                {/* Botón de Análisis IA - solo para una comisaría */}
                                {alcance === 'comisaria' && comisariaSeleccionada.length === 1 && (
                                    <div className="seccion-ia">
                                        <button 
                                            className="btn-analisis-ia" 
                                            onClick={generarAnalisisIA}
                                            disabled={loadingIA}
                                        >
                                            {loadingIA ? '🤖 Generando análisis...' : '🤖 Generar Análisis con IA'}
                                        </button>
                                        
                                        {analisisIA && (
                                            <div className="analisis-ia-resultado">
                                                <h3>📊 Análisis Inteligente - {new Date(analisisIA.fecha_analisis).toLocaleString()}</h3>
                                                <div className="analisis-contenido" dangerouslySetInnerHTML={{ __html: analisisIA.analisis }} />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Gráfico de Evolución Mensual - solo para una comisaría */}
                                {alcance === 'comisaria' && comisariaSeleccionada.length === 1 && datosEvolucionMensual.length > 0 && (
                                    <div className="seccion-evolucion-mensual">
                                        <div className="evolucion-header">
                                            <h3>Evolución Mensual de Hechos - {anioSeleccionado}</h3>
                                            <div className="selector-anio">
                                                <label>Año:</label>
                                                <select 
                                                    value={anioSeleccionado} 
                                                    onChange={(e) => setAnioSeleccionado(parseInt(e.target.value))}
                                                >
                                                    <option value={2025}>2025</option>
                                                    <option value={2026}>2026</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grafico-container-mejorado">
                                            <ResponsiveContainer width="100%" height={400}>
                                                <LineChart data={datosEvolucionMensual}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                    <XAxis dataKey="mes" fontSize={12} />
                                                    <YAxis fontSize={12} domain={[0, 'dataMax + 5']} />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }}
                                                        labelStyle={{ color: '#d4af37' }}
                                                    />
                                                    <Line 
                                                        type="monotone" 
                                                        dataKey="cantidad" 
                                                        stroke="#d4af37" 
                                                        strokeWidth={3}
                                                        dot={{ fill: '#d4af37', strokeWidth: 2, r: 6 }}
                                                        activeDot={{ r: 8, stroke: '#d4af37', strokeWidth: 2 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tab: Top 15 Comparativo */}
                        {tabActiva === 'top15comparativo' && top15Comparativo.length > 0 && (
                            <div className="seccion-delitos">
                                <div className="seccion-header-con-boton">
                                    <h2>Delitos - Comparativa</h2>
                                    <button 
                                        className="btn-exportar-mini"
                                        onClick={() => {
                                            const filas = top15Comparativo.map(d => [
                                                `${d.delito} - ${d.modalidad}`,
                                                d.cantidadAnterior,
                                                d.cantidadActual,
                                                d.cantidadAnterior + d.cantidadActual,
                                                (d.diferencia > 0 ? '+' : '') + d.diferencia,
                                                (d.variacionPorcentaje > 0 ? '+' : '') + d.variacionPorcentaje + '%'
                                            ]);
                                            exportarTablaAInforme(
                                                ' Delitos - Comparativa',
                                                [
                                                    'Delito / Modalidad', 
                                                    `${formatearFecha(periodoInfo?.anterior?.desde)} AL ${formatearFecha(periodoInfo?.anterior?.hasta)}`,
                                                    `${formatearFecha(periodoInfo?.actual?.desde)} AL ${formatearFecha(periodoInfo?.actual?.hasta)}`, 
                                                    'Total', 
                                                    'Diferencia', 
                                                    'Variación %'
                                                ],
                                                filas,
                                                `Período: ${fechaDesde} a ${fechaHasta}`
                                            );
                                        }}
                                    >
                                        <Plus size={16} /> Agregar Tabla
                                    </button>
                                </div>
                                <table className="tabla-top-delitos">
                                    <thead>
                                        <tr>
                                            <th>Delito / Modalidad</th>
                                            <th>{formatearFecha(periodoInfo?.anterior?.desde)} AL {formatearFecha(periodoInfo?.anterior?.hasta)}</th>
                                            <th>{formatearFecha(periodoInfo?.actual?.desde)} AL {formatearFecha(periodoInfo?.actual?.hasta)}</th>
                                            <th>Total</th>
                                            <th>Diferencia</th>
                                            <th>Variación %</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {top15Comparativo.map((delito, index) => (
                                            <tr key={index}>
                                                <td><strong>{delito.delito}</strong><br/><small>{delito.modalidad}</small></td>
                                                <td>{delito.cantidadAnterior}</td>
                                                <td>{delito.cantidadActual}</td>
                                                <td><strong>{delito.cantidadAnterior + delito.cantidadActual}</strong></td>
                                                <td className={delito.diferencia > 0 ? 'positivo' : delito.diferencia < 0 ? 'negativo' : ''}>
                                                    {delito.diferencia > 0 ? '+' : ''}{delito.diferencia}
                                                </td>
                                                <td className={delito.variacionPorcentaje > 0 ? 'positivo' : delito.variacionPorcentaje < 0 ? 'negativo' : ''}>
                                                    {delito.variacionPorcentaje > 0 ? '+' : ''}{delito.variacionPorcentaje}%
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="grafico-container-mejorado">
                                    <div className="grafico-header">
                                        <h3>Gráfico Comparativo</h3>
                                        <button 
                                            className="btn-exportar-grafico"
                                            onClick={() => {
                                                const dataConLabel = top15Comparativo.map(d => ({
                                                    ...d,
                                                    label: `${d.delito} - ${d.modalidad}`
                                                }));
                                                agregarElemento({
                                                    tipo: 'grafico',
                                                    titulo: ' Delitos - Gráfico Comparativo',
                                                    data: dataConLabel,
                                                    tipoGrafico: 'barComparativo',
                                                    dataKey: 'cantidadActual',
                                                    dataKey2: 'cantidadAnterior',
                                                    nameKey: 'label',
                                                    descripcion: `Comparativa de delitos del ${fechaDesde} al ${fechaHasta}`
                                                });
                                                alert('✅ "Top Delitos - Gráfico Comparativo" agregado al informe');
                                            }}
                                        >
                                            <Plus size={16} /> Agregar Gráfico
                                        </button>
                                    </div>
                                    <ResponsiveContainer width="100%" height={680}>
                                        <BarChart data={top15Comparativo.map(d => ({
                                            ...d,
                                            label: `${d.delito} - ${d.modalidad}`
                                        }))}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="label" angle={0} textAnchor="middle" height={50} fontSize={10} fontWeight="bold" />
                                            <YAxis fontSize={14} domain={[0, 'dataMax + 10']} />
                                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                            <Legend wrapperStyle={{ fontWeight: 'bold', color: '#1a1a1a' }} />
                                            <Bar dataKey="cantidadAnterior" fill="#1a1a1a" name={`${formatearFecha(periodoInfo?.anterior?.desde)} AL ${formatearFecha(periodoInfo?.anterior?.hasta)}`} radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                            <Bar dataKey="cantidadActual" fill="#d4af37" name={`${formatearFecha(periodoInfo?.actual?.desde)} AL ${formatearFecha(periodoInfo?.actual?.hasta)}`} radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {/* Tab: Top 15 del Mes */}
                        {tabActiva === 'top15mes' && top15Delitos.length > 0 && (
                            <div className="seccion-delitos">
                                <div className="seccion-header-con-boton">
                                    <h2>Delitos</h2>
                                    <button 
                                        className="btn-exportar-mini"
                                        onClick={() => {
                                            const filas = top15Delitos.map(d => [
                                                `${d.delito} - ${d.modalidad}`,
                                                d.cantidadActual,
                                                d.porcentaje + '%'
                                            ]);
                                            exportarTablaAInforme(
                                                'Top Delitos',
                                                ['Delito / Modalidad', 'Cantidad', 'Porcentaje'],
                                                filas,
                                                `Período: ${fechaDesde} a ${fechaHasta}`
                                            );
                                        }}
                                    >
                                        <Plus size={16} /> Agregar Tabla
                                    </button>
                                </div>
                                <table className="tabla-top-delitos">
                                    <thead>
                                        <tr>
                                            <th>Delito / Modalidad</th>
                                            <th>Cantidad</th>
                                            <th>Porcentaje</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {top15Delitos.map((delito, index) => (
                                            <tr key={index}>
                                                <td><strong>{delito.delito}</strong><br/><small>{delito.modalidad}</small></td>
                                                <td>{delito.cantidadActual}</td>
                                                <td>{delito.porcentaje}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <td><strong>TOTAL:</strong></td>
                                            <td>{top15Delitos.reduce((sum, d) => sum + d.cantidadActual, 0)}</td>
                                            <td>100%</td>
                                        </tr>
                                    </tfoot>
                                </table>

                                <div className="grafico-container-mejorado">
                                    <div className="grafico-header">
                                        <h3>Gráfico de Barras (Top 8)</h3>
                                        <button 
                                            className="btn-exportar-grafico"
                                            onClick={() => {
                                                const dataConLabel = top15Delitos.slice(0, 8).map(d => ({
                                                    ...d,
                                                    label: `${d.delito} - ${d.modalidad}`
                                                }));
                                                agregarElemento({
                                                    tipo: 'grafico',
                                                    titulo: 'Top 8 Delitos',
                                                    data: dataConLabel,
                                                    tipoGrafico: 'bar',
                                                    dataKey: 'cantidadActual',
                                                    nameKey: 'label',
                                                    descripcion: `Top 8 delitos del ${fechaDesde} al ${fechaHasta}`
                                                });
                                                alert('✅ "Top 8 Delitos" agregado al informe');
                                            }}
                                        >
                                            <Plus size={16} /> Agregar Gráfico
                                        </button>
                                    </div>
                                    <ResponsiveContainer width="100%" height={680}>
                                        <BarChart data={top15Delitos.slice(0, 8).map(d => ({
                                            ...d,
                                            label: `${d.delito} - ${d.modalidad}`
                                        }))}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="label" angle={0} textAnchor="middle" height={50} fontSize={10} fontWeight="bold" />
                                            <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                            <Legend wrapperStyle={{ fontWeight: 'bold', color: '#1a1a1a' }} />
                                            <Bar dataKey="cantidadActual" fill="#d4af37" name="Cantidad" radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {tabActiva === 'diasSemana' && (
                            <div className="seccion-dias-semana">
                                <h2>Análisis por Día de la Semana</h2>
                                
                                {/* Tabla con porcentajes */}
                                <div className="tabla-container">
                                    <div className="seccion-header-con-boton">
                                        <h3>Distribución Semanal</h3>
                                        <button 
                                            className="btn-exportar-mini"
                                            onClick={() => {
                                                const totalSemanal = datosDiaSemana.reduce((sum, d) => sum + d.cantidad, 0);
                                                const filas = datosDiaSemana.map(d => [
                                                    d.dia,
                                                    d.cantidad,
                                                    ((d.cantidad / totalSemanal) * 100).toFixed(1) + '%'
                                                ]);
                                                exportarTablaAInforme(
                                                    'Distribución por Día de la Semana',
                                                    ['Día', 'Cantidad', 'Porcentaje'],
                                                    filas,
                                                    `Período: ${fechaDesde} a ${fechaHasta}`
                                                );
                                            }}
                                        >
                                            <Plus size={16} /> Agregar Tabla
                                        </button>
                                    </div>
                                    <table className="tabla-distribucion">
                                        <thead>
                                            <tr>
                                                <th>Día</th>
                                                <th>Cantidad</th>
                                                <th>Porcentaje</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {datosDiaSemana.map((d, index) => {
                                                const totalSemanal = datosDiaSemana.reduce((sum, d) => sum + d.cantidad, 0);
                                                const porcentaje = ((d.cantidad / totalSemanal) * 100).toFixed(1);
                                                return (
                                                    <tr key={index}>
                                                        <td><strong>{d.dia}</strong></td>
                                                        <td>{d.cantidad}</td>
                                                        <td>{porcentaje}%</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <td><strong>TOTAL:</strong></td>
                                                <td>{datosDiaSemana.reduce((sum, d) => sum + d.cantidad, 0)}</td>
                                                <td>100%</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>

                                <div className="grafico-container-mejorado" style={{marginTop: '2rem'}}>
                                    <div className="grafico-header">
                                        <h3>Distribución por Día de la Semana (Gráfico)</h3>
                                        <button 
                                            className="btn-exportar-grafico"
                                            onClick={() => exportarGraficoAInforme(
                                                'Distribución por Día de la Semana',
                                                datosDiaSemana,
                                                'bar',
                                                'cantidad',
                                                'dia',
                                                `Distribución de hechos por día de la semana del ${fechaDesde} al ${fechaHasta}`
                                            )}
                                        >
                                            <Plus size={16} /> Agregar
                                        </button>
                                    </div>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart data={datosDiaSemana}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="dia" fontSize={10} />
                                            <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                            <Tooltip />
                                            <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#1a1a1a', fontWeight: 'bold' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Tabla de top delitos por día */}
                                {delitosXDia.length > 0 && (
                                    <div className="tabla-container" style={{marginTop: '2rem'}}>
                                        <div className="seccion-header-con-boton">
                                            <h3>Delitos por Día de la Semana</h3>
                                            <button 
                                                className="btn-exportar-mini"
                                                onClick={() => {
                                                    const filas = delitosXDia.map(d => [
                                                        `${d.delito} - ${d.modalidad}`,
                                                        d.lunes || 0,
                                                        d.martes || 0,
                                                        d.miercoles || 0,
                                                        d.jueves || 0,
                                                        d.viernes || 0,
                                                        d.sabado || 0,
                                                        d.domingo || 0
                                                    ]);
                                                    exportarTablaAInforme(
                                                        'Top Delitos por Día de la Semana',
                                                        ['Delito / Modalidad', 'L', 'M', 'X', 'J', 'V', 'S', 'D'],
                                                        filas,
                                                        `Período: ${fechaDesde} a ${fechaHasta}`
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar Tabla
                                            </button>
                                        </div>
                                        <table className="tabla-top-delitos-dia">
                                            <thead>
                                                <tr>
                                                    <th>Delito / Modalidad</th>
                                                    <th>Lunes</th>
                                                    <th>Martes</th>
                                                    <th>Miércoles</th>
                                                    <th>Jueves</th>
                                                    <th>Viernes</th>
                                                    <th>Sábado</th>
                                                    <th>Domingo</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {delitosXDia.map((d, index) => (
                                                    <tr key={index}>
                                                        <td><strong>{d.delito}</strong><br/><small>{d.modalidad}</small></td>
                                                        <td>{d.lunes || 0}</td>
                                                        <td>{d.martes || 0}</td>
                                                        <td>{d.miercoles || 0}</td>
                                                        <td>{d.jueves || 0}</td>
                                                        <td>{d.viernes || 0}</td>
                                                        <td>{d.sabado || 0}</td>
                                                        <td>{d.domingo || 0}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Gráfico multibarras */}
                                {delitosXDia.length > 0 && (
                                    <div className="grafico-container-mejorado" style={{marginTop: '2rem'}}>
                                        <div className="grafico-header">
                                            <h3>Delitos por Día de la Semana (Gráfico)</h3>
                                            <button 
                                                className="btn-exportar-grafico"
                                                onClick={() => {
                                                    // Transformar datos para el gráfico de barras agrupadas
                                                    const diasOrdenados = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
                                                    const datosGrafico = diasOrdenados.map(dia => {
                                                        const obj = { dia };
                                                        delitosXDia.forEach(d => {
                                                            const key = `${d.delito} - ${d.modalidad}`;
                                                            const diaKey = dia.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                            obj[key] = d[diaKey] || 0;
                                                        });
                                                        return obj;
                                                    });
                                                    
                                                    exportarGraficoAInforme(
                                                        'Delitos por Día de la Semana',
                                                        datosGrafico,
                                                        'bar',
                                                        null,
                                                        'dia',
                                                        `Distribución de delitos por día - ${fechaDesde} a ${fechaHasta}`,
                                                        delitosXDia.map(d => `${d.delito} - ${d.modalidad}`)
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        </div>
                                        <ResponsiveContainer width="100%" height={400}>
                                            <BarChart data={(() => {
                                                const diasOrdenados = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
                                                return diasOrdenados.map(dia => {
                                                    const obj = { dia };
                                                    delitosXDia.forEach(d => {
                                                        const key = `${d.delito} - ${d.modalidad}`;
                                                        const diaKey = dia.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                        obj[key] = d[diaKey] || 0;
                                                    });
                                                    return obj;
                                                });
                                            })()}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="dia" fontSize={10} />
                                                <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                                <Tooltip />
                                                <Legend />
                                                {delitosXDia.map((d, index) => (
                                                    <Bar 
                                                        key={index} 
                                                        dataKey={`${d.delito} - ${d.modalidad}`} 
                                                        fill={COLORES[index % COLORES.length]}
                                                        label={{ position: 'top', fontSize: 14, fill: '#1a1a1a', fontWeight: 'bold' }}
                                                    />
                                                ))}
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}
                            </div>
                        )}

                        {tabActiva === 'franjas' && (
                            <div className="seccion-franjas">
                                <h2>Análisis por Franja Horaria</h2>
                                
                                {/* Tabla con porcentajes */}
                                <div className="tabla-container">
                                    <div className="seccion-header-con-boton">
                                        <h3>Distribución por Franja Horaria</h3>
                                        <button 
                                            className="btn-exportar-mini"
                                            onClick={() => {
                                                const totalFranjas = datosFranjaHoraria.reduce((sum, d) => sum + d.cantidad, 0);
                                                const filas = datosFranjaHoraria.map(d => [
                                                    d.franja_horaria,
                                                    d.cantidad,
                                                    ((d.cantidad / totalFranjas) * 100).toFixed(1) + '%'
                                                ]);
                                                exportarTablaAInforme(
                                                    'Distribución por Franja Horaria',
                                                    ['Franja Horaria', 'Cantidad', 'Porcentaje'],
                                                    filas,
                                                    `Período: ${fechaDesde} a ${fechaHasta}`
                                                );
                                            }}
                                        >
                                            <Plus size={16} /> Agregar Tabla
                                        </button>
                                    </div>
                                    <table className="tabla-distribucion">
                                        <thead>
                                            <tr>
                                                <th>Franja Horaria</th>
                                                <th>Cantidad</th>
                                                <th>Porcentaje</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {datosFranjaHoraria.map((d, index) => {
                                                const totalFranjas = datosFranjaHoraria.reduce((sum, d) => sum + d.cantidad, 0);
                                                const porcentaje = ((d.cantidad / totalFranjas) * 100).toFixed(1);
                                                return (
                                                    <tr key={index}>
                                                        <td><strong>{d.franja_horaria}</strong></td>
                                                        <td>{d.cantidad}</td>
                                                        <td>{porcentaje}%</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <td><strong>TOTAL:</strong></td>
                                                <td>{datosFranjaHoraria.reduce((sum, d) => sum + d.cantidad, 0)}</td>
                                                <td>100%</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>

                                <div className="grafico-container-mejorado" style={{marginTop: '2rem'}}>
                                    <div className="grafico-header">
                                        <h3>Distribución por Franja Horaria (Gráfico)</h3>
                                        <button 
                                            className="btn-exportar-grafico"
                                            onClick={() => exportarGraficoAInforme(
                                                'Distribución por Franja Horaria',
                                                datosFranjaHoraria,
                                                'bar',
                                                'cantidad',
                                                'franja',
                                                `Distribución de hechos por franja horaria del ${fechaDesde} al ${fechaHasta}`
                                            )}
                                        >
                                            <Plus size={16} /> Agregar
                                        </button>
                                    </div>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <BarChart data={datosFranjaHoraria}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="franja" fontSize={10} />
                                            <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                            <Tooltip />
                                            <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#1a1a1a', fontWeight: 'bold' }} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Tabla de top delitos por franja */}
                                {delitosXFranja.length > 0 && (
                                    <div className="tabla-container" style={{marginTop: '2rem'}}>
                                        <div className="seccion-header-con-boton">
                                            <h3>Delitos por Franja Horaria</h3>
                                            <button 
                                                className="btn-exportar-mini"
                                                onClick={() => {
                                                    const filas = delitosXFranja.map(d => [
                                                        `${d.delito} - ${d.modalidad}`,
                                                        d.madrugada || 0,
                                                        d.manana || 0,
                                                        d.vespertina || 0,
                                                        d.siesta || 0,
                                                        d.tarde || 0,
                                                        d.noche || 0
                                                    ]);
                                                    exportarTablaAInforme(
                                                        'Top Delitos por Franja Horaria',
                                                        ['Delito / Modalidad', 'Madrugada', 'Mañana', 'Vespertina', 'Siesta', 'Tarde', 'Noche'],
                                                        filas,
                                                        `Período: ${fechaDesde} a ${fechaHasta}`
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar Tabla
                                            </button>
                                        </div>
                                        <table className="tabla-top-delitos-franja">
                                            <thead>
                                                <tr>
                                                    <th>Delito / Modalidad</th>
                                                    <th>Madrugada<br/><small>(00-05)</small></th>
                                                    <th>Mañana<br/><small>(05-09)</small></th>
                                                    <th>Vespertina<br/><small>(09-13)</small></th>
                                                    <th>Siesta<br/><small>(13-17)</small></th>
                                                    <th>Tarde<br/><small>(17-20)</small></th>
                                                    <th>Noche<br/><small>(20-24)</small></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {delitosXFranja.map((d, index) => (
                                                    <tr key={index}>
                                                        <td><strong>{d.delito}</strong><br/><small>{d.modalidad}</small></td>
                                                        <td>{d.madrugada || 0}</td>
                                                        <td>{d.manana || 0}</td>
                                                        <td>{d.vespertina || 0}</td>
                                                        <td>{d.siesta || 0}</td>
                                                        <td>{d.tarde || 0}</td>
                                                        <td>{d.noche || 0}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Gráfico multibarras */}
                                {delitosXFranja.length > 0 && (
                                    <div className="grafico-container-mejorado" style={{marginTop: '2rem'}}>
                                        <div className="grafico-header">
                                            <h3>Delitos por Franja Horaria (Gráfico)</h3>
                                            <button 
                                                className="btn-exportar-grafico"
                                                onClick={() => {
                                                    // Transformar datos para el gráfico de barras agrupadas
                                                    const franjasOrdenadas = ['Madrugada', 'Mañana', 'Vespertina', 'Siesta', 'Tarde', 'Noche'];
                                                    const datosGrafico = franjasOrdenadas.map(franja => {
                                                        const obj = { franja };
                                                        delitosXFranja.forEach(d => {
                                                            const key = `${d.delito} - ${d.modalidad}`;
                                                            // Normalizar el nombre de la franja
                                                            const franjaKey = franja.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                            obj[key] = d[franjaKey] || 0;
                                                        });
                                                        return obj;
                                                    });
                                                    
                                                    exportarGraficoAInforme(
                                                        'Delitos por Franja Horaria',
                                                        datosGrafico,
                                                        'bar',
                                                        null,
                                                        'franja',
                                                        `Distribución de delitos por franja horaria - ${fechaDesde} a ${fechaHasta}`,
                                                        delitosXFranja.map(d => `${d.delito} - ${d.modalidad}`)
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        </div>
                                        <ResponsiveContainer width="100%" height={400}>
                                            <BarChart data={(() => {
                                                const franjasOrdenadas = ['Madrugada', 'Mañana', 'Vespertina', 'Siesta', 'Tarde', 'Noche'];
                                                return franjasOrdenadas.map(franja => {
                                                    const obj = { franja };
                                                    delitosXFranja.forEach(d => {
                                                        const key = `${d.delito} - ${d.modalidad}`;
                                                        // Normalizar el nombre de la franja
                                                        const franjaKey = franja.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                                                        obj[key] = d[franjaKey] || 0;
                                                    });
                                                    return obj;
                                                });
                                            })()}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="franja" fontSize={10} />
                                                <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                                <Tooltip />
                                                <Legend />
                                                {delitosXFranja.map((d, index) => (
                                                    <Bar 
                                                        key={index} 
                                                        dataKey={`${d.delito} - ${d.modalidad}`} 
                                                        fill={COLORES[index % COLORES.length]}
                                                        label={{ position: 'top', fontSize: 14, fill: '#1a1a1a', fontWeight: 'bold' }}
                                                    />
                                                ))}
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}
                            </div>
                        )}

                        {tabActiva === 'medios' && (
                            <div className="seccion-medios">
                                <h2>Medios Utilizados y Ámbito de Ocurrencia</h2>
                                
                                {/* Vehículos */}
                                <div className="subseccion-medios">
                                    <h3>Vehículos Utilizados</h3>
                                    <div className="tabla-container" style={{marginBottom: '2rem'}}>
                                        <div className="seccion-header-con-boton">
                                            <h4>Tabla de Vehículos</h4>
                                            <button 
                                                className="btn-exportar-mini"
                                                onClick={() => {
                                                    const filas = datosVehiculos.map(v => [
                                                        v.vehiculo,
                                                        v.cantidad,
                                                        v.porcentaje + '%'
                                                    ]);
                                                    exportarTablaAInforme(
                                                        'Vehículos Utilizados',
                                                        ['Vehículo', 'Cantidad', 'Porcentaje'],
                                                        filas,
                                                        `Período: ${fechaDesde} a ${fechaHasta}`
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar Tabla
                                            </button>
                                        </div>
                                        <table className="tabla-distribucion">
                                            <thead>
                                                <tr>
                                                    <th>Vehículo</th>
                                                    <th>Cantidad</th>
                                                    <th>Porcentaje</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {datosVehiculos.map((v, index) => (
                                                    <tr key={index}>
                                                        <td><strong>{v.vehiculo}</strong></td>
                                                        <td>{v.cantidad}</td>
                                                        <td>{v.porcentaje}%</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr>
                                                    <td><strong>TOTAL:</strong></td>
                                                    <td>{datosVehiculos.reduce((sum, v) => sum + v.cantidad, 0)}</td>
                                                    <td>100%</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                    <div className="grafico-container-mejorado">
                                        <div className="grafico-header">
                                            <h4>Gráfico de Vehículos</h4>
                                            <button 
                                                className="btn-exportar-grafico"
                                                onClick={() => exportarGraficoAInforme(
                                                    'Vehículos Utilizados',
                                                    datosVehiculos,
                                                    'bar',
                                                    'cantidad',
                                                    'vehiculo',
                                                    `Top 10 vehículos utilizados del ${fechaDesde} al ${fechaHasta}`
                                                )}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        </div>
                                        <ResponsiveContainer width="100%" height={450}>
                                            <BarChart data={datosVehiculos} layout="vertical">
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                <XAxis type="number" fontSize={10} domain={[0, 'dataMax + 10']} />
                                                <YAxis dataKey="vehiculo" type="category" width={150} fontSize={9} fontWeight="bold" />
                                                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                                <Bar dataKey="cantidad" fill="#d4af37" radius={[0, 8, 8, 0]} label={{ position: 'right', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Armas */}
                                <div className="subseccion-medios" style={{marginTop: '3rem'}}>
                                    <h3>Armas Utilizadas</h3>
                                    <div className="tabla-container" style={{marginBottom: '2rem'}}>
                                        <div className="seccion-header-con-boton">
                                            <h4>Tabla de Armas</h4>
                                            <button 
                                                className="btn-exportar-mini"
                                                onClick={() => {
                                                    const filas = datosArmas.map(a => [
                                                        a.arma,
                                                        a.cantidad,
                                                        a.porcentaje + '%'
                                                    ]);
                                                    exportarTablaAInforme(
                                                        'Armas Utilizadas',
                                                        ['Arma', 'Cantidad', 'Porcentaje'],
                                                        filas,
                                                        `Período: ${fechaDesde} a ${fechaHasta}`
                                                    );
                                                }}
                                            >
                                                <Plus size={16} /> Agregar Tabla
                                            </button>
                                        </div>
                                        <table className="tabla-distribucion">
                                            <thead>
                                                <tr>
                                                    <th>Arma</th>
                                                    <th>Cantidad</th>
                                                    <th>Porcentaje</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {datosArmas.map((a, index) => (
                                                    <tr key={index}>
                                                        <td><strong>{a.arma}</strong></td>
                                                        <td>{a.cantidad}</td>
                                                        <td>{a.porcentaje}%</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr>
                                                    <td><strong>TOTAL:</strong></td>
                                                    <td>{datosArmas.reduce((sum, a) => sum + a.cantidad, 0)}</td>
                                                    <td>100%</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                    <div className="grafico-container-mejorado">
                                        <div className="grafico-header">
                                            <h4>Gráfico de Armas</h4>
                                            <button 
                                                className="btn-exportar-grafico"
                                                onClick={() => exportarGraficoAInforme(
                                                    'Armas Utilizadas',
                                                    datosArmas,
                                                    'bar',
                                                    'cantidad',
                                                    'arma',
                                                    `Tipos de armas utilizadas del ${fechaDesde} al ${fechaHasta}`
                                                )}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        </div>
                                        <ResponsiveContainer width="100%" height={450}>
                                            <BarChart data={datosArmas}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                <XAxis dataKey="arma" fontSize={10} fontWeight="bold" angle={0} textAnchor="middle" height={50} />
                                                <YAxis fontSize={12} domain={[0, 'dataMax + 10']} />
                                                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                                <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Ámbito de Ocurrencia */}
                                {datosAmbito.length > 0 && (
                                    <div className="subseccion-medios" style={{marginTop: '3rem'}}>
                                        <h3>Ámbito de Ocurrencia Delictual</h3>
                                        <div className="tabla-container" style={{marginBottom: '2rem'}}>
                                            <div className="seccion-header-con-boton">
                                                <h4>Tabla de Ámbito</h4>
                                                <button 
                                                    className="btn-exportar-mini"
                                                    onClick={() => {
                                                        const filas = datosAmbito.map(a => [
                                                            a.ambito,
                                                            a.cantidad,
                                                            a.porcentaje + '%'
                                                        ]);
                                                        exportarTablaAInforme(
                                                            'Ámbito de Ocurrencia Delictual',
                                                            ['Ámbito', 'Cantidad', 'Porcentaje'],
                                                            filas,
                                                            `Período: ${fechaDesde} a ${fechaHasta}`
                                                        );
                                                    }}
                                                >
                                                    <Plus size={16} /> Agregar Tabla
                                                </button>
                                            </div>
                                            <table className="tabla-distribucion">
                                                <thead>
                                                    <tr>
                                                        <th>Ámbito</th>
                                                        <th>Cantidad</th>
                                                        <th>Porcentaje</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {datosAmbito.map((a, index) => (
                                                        <tr key={index}>
                                                            <td><strong>{a.ambito}</strong></td>
                                                            <td>{a.cantidad}</td>
                                                            <td>{a.porcentaje}%</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot>
                                                    <tr>
                                                        <td><strong>TOTAL:</strong></td>
                                                        <td>{datosAmbito.reduce((sum, a) => sum + a.cantidad, 0)}</td>
                                                        <td>100%</td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                        <div className="grafico-container-mejorado">
                                            <div className="grafico-header">
                                                <h4>Gráfico de Ámbito</h4>
                                                <button 
                                                    className="btn-exportar-grafico"
                                                    onClick={() => exportarGraficoAInforme(
                                                        'Ámbito de Ocurrencia Delictual',
                                                        datosAmbito,
                                                        'bar',
                                                        'cantidad',
                                                        'ambito',
                                                        `Ámbito de ocurrencia delictual del ${fechaDesde} al ${fechaHasta}`
                                                    )}
                                                >
                                                    <Plus size={16} /> Agregar
                                                </button>
                                            </div>
                                            <ResponsiveContainer width="100%" height={520}>
                                                <BarChart data={datosAmbito}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                    <XAxis dataKey="ambito" fontSize={10} fontWeight="bold" angle={0} textAnchor="middle" height={50} />
                                                    <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                                    <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                                    <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                {/* Elementos Sustraídos */}
                                <div className="subseccion-medios" style={{marginTop: '3rem'}}>
                                    <h3>Elementos Sustraídos</h3>
                                    <div className="grafico-container-mejorado">
                                        <div className="grafico-header">
                                            <h4>Gráfico de Elementos</h4>
                                            <button 
                                                className="btn-exportar-grafico"
                                                onClick={() => exportarGraficoAInforme(
                                                    'Elementos Sustraídos',
                                                    datosElementos,
                                                    'bar',
                                                    'cantidad',
                                                    'elemento',
                                                    `elementos sustraídos del ${fechaDesde} al ${fechaHasta}`
                                                )}
                                            >
                                                <Plus size={16} /> Agregar
                                            </button>
                                        </div>
                                        <ResponsiveContainer width="100%" height={520}>
                                            <BarChart data={datosElementos.slice(0, 10)}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                <XAxis dataKey="elemento" angle={0} textAnchor="middle" height={50} fontSize={10} fontWeight="bold" />
                                                <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #d4af37', borderRadius: '8px', color: '#d4af37' }} />
                                                <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontWeight: 'bold', fill: '#1a1a1a' }} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab: Análisis de Elementos */}
                        {tabActiva === 'elementos' && datosElementos.length > 0 && (
                            <div className="seccion-elementos">
                                <h2>Análisis Detallado de Elementos Sustraídos</h2>
                                
                                <div className="elemento-selector">
                                    <label htmlFor="elemento-select">Seleccionar Elemento:</label>
                                    <select 
                                        id="elemento-select"
                                        value={elementoSeleccionado} 
                                        onChange={(e) => {
                                            setElementoSeleccionado(e.target.value);
                                            cargarEstadisticasElemento(e.target.value);
                                        }}
                                        className="select-elemento"
                                    >
                                        <option value="">-- Seleccionar elemento --</option>
                                        {datosElementos.map((elem, index) => (
                                            <option key={index} value={elem.elemento}>
                                                {elem.elemento}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {loadingElemento && (
                                    <div className="loading-mensaje">
                                        <p>Cargando estadísticas del elemento...</p>
                                    </div>
                                )}

                                {elementoSeleccionado && estadisticasElemento && (
                                    <div className="estadisticas-elemento-detalle">
                                        <div className="cards-estadisticas-elemento">
                                            <div className="card-stat">
                                                <h4>Hechos Registrados</h4>
                                                <p className="stat-valor">{estadisticasElemento.totalHechos || 0}</p>
                                            </div>
                                            <div className="card-stat">
                                                <h4>Comisarías Afectadas</h4>
                                                <p className="stat-valor">{estadisticasElemento.comisariasAfectadas || 0}</p>
                                            </div>
                                            <div className="card-stat">
                                                <h4>Total del Período</h4>
                                                <p className="stat-valor">{estadisticasElemento.totalPeriodo || 0}</p>
                                            </div>
                                        </div>

                                        <div style={{textAlign: 'center', margin: '1rem 0'}}>
                                            <button 
                                                className="btn-ver-hechos"
                                                onClick={() => cargarHechosPorElemento(elementoSeleccionado)}
                                                title="Ver hechos donde se sustrajo este elemento"
                                            >
                                                📋 Ver Hechos con "{elementoSeleccionado}"
                                            </button>
                                        </div>

                                        {estadisticasElemento.delitos && estadisticasElemento.delitos.length > 0 && (
                                            <div className="tabla-container" style={{marginTop: '2rem'}}>
                                                <h3>Delitos donde se sustrajo "{elementoSeleccionado}"</h3>
                                                <table className="tabla-elemento-delitos">
                                                    <thead>
                                                        <tr>
                                                            <th>Delito</th>
                                                            <th>Cantidad</th>
                                                            <th>Porcentaje</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {estadisticasElemento.delitos.map((delito, index) => (
                                                            <tr key={index}>
                                                                <td><strong>{delito.delito}</strong></td>
                                                                <td>{delito.cantidad}</td>
                                                                <td>{delito.porcentaje}%</td>
                                                            </tr>
                                                        ))}
                                                        <tr className="fila-total">
                                                            <td><strong>TOTAL</strong></td>
                                                            <td><strong>{estadisticasElemento.delitos.reduce((sum, d) => sum + d.cantidad, 0)}</strong></td>
                                                            <td><strong>100%</strong></td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        {estadisticasElemento.comisarias && estadisticasElemento.comisarias.length > 0 && (
                                            <div className="tabla-container" style={{marginTop: '2rem'}}>
                                                <h3>Comisarías afectadas</h3>
                                                <table className="tabla-elemento-comisarias">
                                                    <thead>
                                                        <tr>
                                                            <th>Comisaría</th>
                                                            <th>Hechos</th>
                                                            <th>Porcentaje</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {estadisticasElemento.comisarias.map((comisaria, index) => (
                                                            <tr key={index}>
                                                                <td><strong>{comisaria.comisaria}</strong></td>
                                                                <td>{comisaria.cantidad}</td>
                                                                <td>{comisaria.porcentaje}%</td>
                                                            </tr>
                                                        ))}
                                                        <tr className="fila-total">
                                                            <td><strong>TOTAL</strong></td>
                                                            <td><strong>{estadisticasElemento.comisarias.reduce((sum, c) => sum + c.cantidad, 0)}</strong></td>
                                                            <td><strong>100%</strong></td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        {estadisticasElemento.diasSemana && estadisticasElemento.diasSemana.length > 0 && (
                                            <div className="grafico-container-mejorado" style={{marginTop: '2rem'}}>
                                                <div className="grafico-header">
                                                    <h3>Distribución por Día de la Semana</h3>
                                                </div>
                                                <ResponsiveContainer width="100%" height={400}>
                                                    <BarChart data={estadisticasElemento.diasSemana}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                        <XAxis dataKey="dia" fontSize={10} />
                                                        <YAxis fontSize={10} domain={[0, 'dataMax + 10']} />
                                                        <Tooltip />
                                                        <Bar dataKey="cantidad" fill="#d4af37" radius={[8, 8, 0, 0]} label={{ position: 'top', fontSize: 10, fill: '#1a1a1a', fontWeight: 'bold' }} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {tabActiva === 'delitoModalidad' && (
                            <div className="seccion-delito-modalidad">
                                <h2>Análisis por Delito y Modalidad</h2>
                                
                                <div className="filtros-delito-modalidad">
                                    <div className="filtro-delitos">
                                        <h3>Seleccionar Delitos:</h3>
                                        <div className="checkboxes-container">
                                            {delitosDisponibles.map((delito, index) => (
                                                <label key={index} className="checkbox-label">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={delitosSeleccionados.includes(delito)} 
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setDelitosSeleccionados([...delitosSeleccionados, delito]);
                                                            } else {
                                                                setDelitosSeleccionados(delitosSeleccionados.filter(d => d !== delito));
                                                            }
                                                        }} 
                                                    />
                                                    <span>{delito}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    {delitosSeleccionados.length > 0 && (
                                        <div className="filtro-modalidades">
                                            <h3>Seleccionar Modalidades:</h3>
                                            <div className="checkboxes-container">
                                                {modalidadesDisponibles.map((modalidad, index) => (
                                                    <label key={index} className="checkbox-label">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={modalidadesSeleccionadas.includes(modalidad)} 
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setModalidadesSeleccionadas([...modalidadesSeleccionadas, modalidad]);
                                                                } else {
                                                                    setModalidadesSeleccionadas(modalidadesSeleccionadas.filter(m => m !== modalidad));
                                                                }
                                                            }} 
                                                        />
                                                        <span>{modalidad}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    
                                    <button 
                                        className="btn-generar-delito-modalidad" 
                                        onClick={generarEstadisticasDelitoModalidad} 
                                        disabled={loadingDelitoModalidad || delitosSeleccionados.length === 0}
                                    >
                                        {loadingDelitoModalidad ? 'Generando...' : '🔍 Generar Estadísticas'}
                                    </button>
                                </div>
                                
                                {datosDelitoModalidad && (
                                    <div className="resultados-delito-modalidad">
                                        <div className="tabla-container" style={{marginTop: '2rem'}}>
                                            <h3>Totales por Delito</h3>
                                            <table className="tabla-delitos-modalidad">
                                                <thead>
                                                    <tr>
                                                        <th>Delito</th>
                                                        <th>Cantidad</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {datosDelitoModalidad.totales.map((item, index) => (
                                                        <tr key={index}>
                                                            <td><strong>{item.delito}</strong></td>
                                                            <td>{item.cantidad}</td>
                                                        </tr>
                                                    ))}
                                                    <tr className="fila-total">
                                                        <td><strong>TOTAL</strong></td>
                                                        <td><strong>{datosDelitoModalidad.total}</strong></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                        
                                        {datosDelitoModalidad.modalidades.length > 0 && (
                                            <div className="tabla-container" style={{marginTop: '2rem'}}>
                                                <h3>Totales por Modalidad</h3>
                                                <table className="tabla-delitos-modalidad">
                                                    <thead>
                                                        <tr>
                                                            <th>Modalidad</th>
                                                            <th>Cantidad</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {datosDelitoModalidad.modalidades.map((item, index) => (
                                                            <tr key={index}>
                                                                <td><strong>{item.modalidad}</strong></td>
                                                                <td>{item.cantidad}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tab: Comparativo Anual */}
                        {tabActiva === 'comparativoAnual' && (
                            <div className="seccion-comparativo-anual">
                                <div className="seccion-header-con-boton">
                                    <h2>Comparativo Anual - ROBO Y HURTO</h2>
                                    <button 
                                        className="btn-exportar-mini"
                                        onClick={() => {
                                            if (!datosComparativoAnual?.comparativo_periodos?.comparativo) return;
                                            
                                            const filas = datosComparativoAnual.comparativo_periodos.comparativo.map(d => [
                                                `${d.delito} - ${d.modalidad}`,
                                                d.cantidad_periodo1,
                                                d.cantidad_periodo2,
                                                d.diferencia,
                                                `${d.variacion_porcentaje > 0 ? '+' : ''}${d.variacion_porcentaje}%`
                                            ]);
                                            
                                            const headers = [
                                                'Delito / Modalidad',
                                                `Período 1 (${mes1}/${anio1})`,
                                                `Período 2 (${mes2}/${anio2})`,
                                                'Diferencia',
                                                'Variación %'
                                            ];
                                            
                                            exportarTablaAInforme(
                                                'Comparativo ROBO Y HURTO',
                                                headers,
                                                filas,
                                                `Comparativo ${mes1}/${anio1} vs ${mes2}/${anio2}`
                                            );
                                        }}
                                    >
                                        <Plus size={16} /> Agregar Tabla
                                    </button>
                                </div>

                                {loadingComparativoAnual ? (
                                    <div className="loading-container">
                                        <div className="loading-spinner"></div>
                                        <p>Cargando datos comparativos...</p>
                                    </div>
                                ) : datosComparativoAnual ? (
                                    <div className="comparativo-anual-container">
                                        {/* SECCIÓN 1: TOTALES ANUALES */}
                                        <div className="seccion-totales-anuales">
                                            <h3>📊 TOTALES ANUALES - ROBO Y HURTO</h3>
                                            <div className="totales-grid">
                                                <div className="total-card robo-hurto">
                                                    <div className="card-header">
                                                        <span className="card-icon">🚔</span>
                                                        <span className="card-title">ROBO Y HURTO</span>
                                                    </div>
                                                    <div className="card-values">
                                                        <div className="value-item">
                                                            <span className="year-label">{datosComparativoAnual.anio_anterior}</span>
                                                            <span className="value">{datosComparativoAnual.totales_anuales.robo_hurto_2025}</span>
                                                        </div>
                                                        <div className="value-item">
                                                            <span className="year-label">{datosComparativoAnual.anio_actual}</span>
                                                            <span className="value">{datosComparativoAnual.totales_anuales.robo_hurto_2026}</span>
                                                        </div>
                                                        <div className="value-item diferencia">
                                                            <span className="diff-label">Diferencia</span>
                                                            <span className={`diff-value ${datosComparativoAnual.totales_anuales.robo_hurto_2026 - datosComparativoAnual.totales_anuales.robo_hurto_2025 > 0 ? 'positivo' : datosComparativoAnual.totales_anuales.robo_hurto_2026 - datosComparativoAnual.totales_anuales.robo_hurto_2025 < 0 ? 'negativo' : ''}`}>
                                                                {datosComparativoAnual.totales_anuales.robo_hurto_2026 - datosComparativoAnual.totales_anuales.robo_hurto_2025 > 0 ? '+' : ''}
                                                                {datosComparativoAnual.totales_anuales.robo_hurto_2026 - datosComparativoAnual.totales_anuales.robo_hurto_2025}
                                                            </span>
                                                            <span className="diff-percent">
                                                                ({datosComparativoAnual.totales_anuales.robo_hurto_2025 > 0 ? 
                                                                    ((datosComparativoAnual.totales_anuales.robo_hurto_2026 - datosComparativoAnual.totales_anuales.robo_hurto_2025) / datosComparativoAnual.totales_anuales.robo_hurto_2025 * 100).toFixed(1) : 0}%)
                                                            </span>
                                                        </div>
                                                        {/* Desglose ROBO vs HURTO */}
                                                        <div className="desglose-section">
                                                            <div className="desglose-item">
                                                                <span className="desglose-label">🚔 ROBO:</span>
                                                                <span className="desglose-value">{datosComparativoAnual.totales_anuales.robo_2025} / {datosComparativoAnual.totales_anuales.robo_2026}</span>
                                                            </div>
                                                            <div className="desglose-item">
                                                                <span className="desglose-label">💰 HURTO:</span>
                                                                <span className="desglose-value">{datosComparativoAnual.totales_anuales.hurto_2025} / {datosComparativoAnual.totales_anuales.hurto_2026}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="total-card tentativas">
                                                    <div className="card-header">
                                                        <span className="card-icon">⚠️</span>
                                                        <span className="card-title">TENTATIVAS DE ROBO Y HURTO</span>
                                                    </div>
                                                    <div className="card-values">
                                                        <div className="value-item">
                                                            <span className="year-label">{datosComparativoAnual.anio_anterior}</span>
                                                            <span className="value">{datosComparativoAnual.totales_anuales.tentativas_2025}</span>
                                                        </div>
                                                        <div className="value-item">
                                                            <span className="year-label">{datosComparativoAnual.anio_actual}</span>
                                                            <span className="value">{datosComparativoAnual.totales_anuales.tentativas_2026}</span>
                                                        </div>
                                                        <div className="value-item diferencia">
                                                            <span className="diff-label">Diferencia</span>
                                                            <span className={`diff-value ${datosComparativoAnual.totales_anuales.tentativas_2026 - datosComparativoAnual.totales_anuales.tentativas_2025 > 0 ? 'positivo' : datosComparativoAnual.totales_anuales.tentativas_2026 - datosComparativoAnual.totales_anuales.tentativas_2025 < 0 ? 'negativo' : ''}`}>
                                                                {datosComparativoAnual.totales_anuales.tentativas_2026 - datosComparativoAnual.totales_anuales.tentativas_2025 > 0 ? '+' : ''}
                                                                {datosComparativoAnual.totales_anuales.tentativas_2026 - datosComparativoAnual.totales_anuales.tentativas_2025}
                                                            </span>
                                                            <span className="diff-percent">
                                                                ({datosComparativoAnual.totales_anuales.tentativas_2025 > 0 ? 
                                                                    ((datosComparativoAnual.totales_anuales.tentativas_2026 - datosComparativoAnual.totales_anuales.tentativas_2025) / datosComparativoAnual.totales_anuales.tentativas_2025 * 100).toFixed(1) : 0}%)
                                                            </span>
                                                        </div>
                                                        {/* Desglose tentativas ROBO vs HURTO */}
                                                        <div className="desglose-section">
                                                            <div className="desglose-item">
                                                                <span className="desglose-label">🚔 ROBO:</span>
                                                                <span className="desglose-value">{datosComparativoAnual.totales_anuales.tentativas_robo_2025} / {datosComparativoAnual.totales_anuales.tentativas_robo_2026}</span>
                                                            </div>
                                                            <div className="desglose-item">
                                                                <span className="desglose-label">💰 HURTO:</span>
                                                                <span className="desglose-value">{datosComparativoAnual.totales_anuales.tentativas_hurto_2025} / {datosComparativoAnual.totales_anuales.tentativas_hurto_2026}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* SECCIÓN 2: SELECTORES Y TOTALES POR PERÍODO */}
                                        <div className="seccion-selectores-periodos">
                                            <h3>🔍 COMPARACIÓN POR PERÍODOS ESPECÍFICOS</h3>
                                            <div className="selectores-container">
                                                <div className="selector-group">
                                                    <h4>Primer Período</h4>
                                                    <div className="selectores">
                                                        <select value={mes1} onChange={(e) => setMes1(e.target.value)}>
                                                            {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map((mes, index) => (
                                                                <option key={index + 1} value={index + 1}>{mes}</option>
                                                            ))}
                                                        </select>
                                                        <select value={anio1} onChange={(e) => setAnio1(e.target.value)}>
                                                            <option value="2024">2024</option>
                                                            <option value="2025">2025</option>
                                                            <option value="2026">2026</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="selector-group">
                                                    <h4>Segundo Período</h4>
                                                    <div className="selectores">
                                                        <select value={mes2} onChange={(e) => setMes2(e.target.value)}>
                                                            {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map((mes, index) => (
                                                                <option key={index + 1} value={index + 1}>{mes}</option>
                                                            ))}
                                                        </select>
                                                        <select value={anio2} onChange={(e) => setAnio2(e.target.value)}>
                                                            <option value="2024">2024</option>
                                                            <option value="2025">2025</option>
                                                            <option value="2026">2026</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <button 
                                                    className="btn-comparar-periodos"
                                                    onClick={() => cargarComparativoAnual(true)}
                                                    disabled={loadingComparativoAnual}
                                                >
                                                    {loadingComparativoAnual ? 'Cargando...' : '🔍 Comparar Períodos'}
                                                </button>
                                            </div>

                                            {datosComparativoAnual.comparativo_periodos && (
                                                <div className="totales-periodos">
                                                    <div className="periodo-cards">
                                                        <div className="periodo-card">
                                                            <h4>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][datosComparativoAnual.comparativo_periodos.periodo1.mes - 1]} {datosComparativoAnual.comparativo_periodos.periodo1.anio}</h4>
                                                            <div className="periodo-values">
                                                                <div className="periodo-value">
                                                                    <span className="label">🚔 ROBO Y HURTO:</span>
                                                                    <span className="value">{datosComparativoAnual.comparativo_periodos.periodo1.totalRoboHurto}</span>
                                                                </div>
                                                                <div className="periodo-value">
                                                                    <span className="label">⚠️ TENTATIVAS:</span>
                                                                    <span className="value">{datosComparativoAnual.comparativo_periodos.periodo1.totalTentativas}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="periodo-card">
                                                            <h4>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][datosComparativoAnual.comparativo_periodos.periodo2.mes - 1]} {datosComparativoAnual.comparativo_periodos.periodo2.anio}</h4>
                                                            <div className="periodo-values">
                                                                <div className="periodo-value">
                                                                    <span className="label">🚔 ROBO Y HURTO:</span>
                                                                    <span className="value">{datosComparativoAnual.comparativo_periodos.periodo2.totalRoboHurto}</span>
                                                                </div>
                                                                <div className="periodo-value">
                                                                    <span className="label">⚠️ TENTATIVAS:</span>
                                                                    <span className="value">{datosComparativoAnual.comparativo_periodos.periodo2.totalTentativas}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* SECCIÓN 3: CUADRO COMPARATIVO */}
                                        {datosComparativoAnual.comparativo_periodos?.comparativo && datosComparativoAnual.comparativo_periodos.comparativo.length > 0 && (
                                            <div className="seccion-cuadro-comparativo">
                                                <h3>📋 DETALLE POR DELITO Y MODALIDAD</h3>
                                                <div className="tabla-comparativo-periodos">
                                                    <table className="tabla-detalle-comparativo">
                                                        <thead>
                                                            <tr>
                                                                <th>Delito / Modalidad</th>
                                                                <th>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][datosComparativoAnual.comparativo_periodos.periodo1.mes - 1]} {datosComparativoAnual.comparativo_periodos.periodo1.anio}</th>
                                                                <th>{['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][datosComparativoAnual.comparativo_periodos.periodo2.mes - 1]} {datosComparativoAnual.comparativo_periodos.periodo2.anio}</th>
                                                                <th>Diferencia</th>
                                                                <th>Variación %</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {datosComparativoAnual.comparativo_periodos.comparativo.map((delito, index) => (
                                                                <tr key={index} className={delito.esTotal ? 'fila-total' : ''}>
                                                                    <td className="delito-cell">
                                                                        {delito.esTotal ? (
                                                                            <strong className="total-label">TOTAL</strong>
                                                                        ) : (
                                                                            <>
                                                                                <strong>{delito.delito}</strong><br/>
                                                                                <small>{delito.modalidad}</small>
                                                                            </>
                                                                        )}
                                                                    </td>
                                                                    <td className={delito.esTotal ? 'total-cell' : ''}>{delito.cantidad_periodo1}</td>
                                                                    <td className={delito.esTotal ? 'total-cell' : ''}>{delito.cantidad_periodo2}</td>
                                                                    <td className={`diferencia-cell ${delito.diferencia > 0 ? 'positivo' : delito.diferencia < 0 ? 'negativo' : ''} ${delito.esTotal ? 'total-cell' : ''}`}>
                                                                        {delito.diferencia > 0 ? '+' : ''}{delito.diferencia}
                                                                    </td>
                                                                    <td className={`variacion-cell ${delito.variacion_porcentaje > 0 ? 'positivo' : delito.variacion_porcentaje < 0 ? 'negativo' : ''} ${delito.esTotal ? 'total-cell' : ''}`}>
                                                                        {delito.variacion_porcentaje > 0 ? '+' : ''}{delito.variacion_porcentaje}%
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="no-data-message">
                                        <p>No hay datos disponibles para el comparativo anual.</p>
                                        <p>Verifique que haya datos en la base de datos para los años {new Date().getFullYear() - 1} y {new Date().getFullYear()}.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </>
            )}

            {!resumen && !loading && (
                <div className="mensaje-inicial">
                    <FileText size={64} color="#cbd5e0" />
                    <p>Seleccione los filtros y haga clic en "Generar Estadísticas"</p>
                </div>
            )}

            {/* Panel lateral con listado de hechos */}
            {panelHechosAbierto && (
                <aside className="panel-hechos">
                    <div className="panel-hechos-header">
                        <h3>📋 Hechos Registrados ({hechosFiltrados.length})</h3>
                        <button 
                            className="btn-cerrar-panel"
                            onClick={() => setPanelHechosAbierto(false)}
                            title="Cerrar"
                        >
                            ✕
                        </button>
                    </div>
                    
                    <div className="panel-hechos-contenido">
                        {hechosFiltrados.length > 0 ? (
                            <table className="tabla-hechos">
                                <thead>
                                    <tr>
                                        <th>Nro Sumario</th>
                                        <th>Fecha</th>
                                        <th>Delito</th>
                                        <th>Modus Operandi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hechosFiltrados.map((hecho, idx) => (
                                        <tr key={idx}>
                                            <td>{hecho.nro_imagen_sumario || hecho.id_allanamiento || '-'}</td>
                                            <td>{hecho.fecha_delito || hecho.fecha || '-'}</td>
                                            <td>{hecho.delito || hecho.tipo_delito || '-'}</td>
                                            <td>{hecho.modus_operandi || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="panel-hechos-vacio">
                                <p>No hay hechos para mostrar</p>
                            </div>
                        )}
                    </div>
                </aside>
            )}

            {/* Panel lateral con listado de hechos por elemento */}
            {panelHechosElementoAbierto && (
                <aside className="panel-hechos">
                    <div className="panel-hechos-header">
                        <h3>📋 Hechos con "{elementoSeleccionado}" ({hechosElementoFiltrados.length})</h3>
                        <button 
                            className="btn-cerrar-panel"
                            onClick={() => setPanelHechosElementoAbierto(false)}
                            title="Cerrar"
                        >
                            ✕
                        </button>
                    </div>
                    
                    <div className="panel-hechos-contenido">
                        {hechosElementoFiltrados.length > 0 ? (
                            <table className="tabla-hechos">
                                <thead>
                                    <tr>
                                        <th>Nro Sumario</th>
                                        <th>Fecha</th>
                                        <th>Delito</th>
                                        <th>Modus Operandi</th>
                                        <th>Elemento</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hechosElementoFiltrados.map((hecho, idx) => (
                                        <tr key={idx}>
                                            <td>{hecho.nro_imagen_sumario || hecho.id_allanamiento || '-'}</td>
                                            <td>{hecho.fecha_delito || hecho.fecha || '-'}</td>
                                            <td>{hecho.delito_cometido || hecho.delito || '-'}</td>
                                            <td>{hecho.modus_operandi || '-'}</td>
                                            <td>{hecho.elemento_sustraido || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="panel-hechos-vacio">
                                <p>No hay hechos para mostrar con este elemento</p>
                            </div>
                        )}
                    </div>
                </aside>
            )}

            {/* Modal de Historial IA */}
            {mostrarHistorial && (
                <div className="modal-historial-ia">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>📚 Historial de Análisis IA</h2>
                            <button className="btn-cerrar" onClick={() => setMostrarHistorial(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {historialIA.length > 0 ? (
                                <div className="lista-historial">
                                    {historialIA.map(item => (
                                        <div key={item.id} className="item-historial">
                                            <div className="item-header">
                                                <span className="fecha">{new Date(item.fecha_analisis).toLocaleString()}</span>
                                                <span className="comisaria">{item.nombre_comisaria}</span>
                                                <button
                                                    className="btn-ver-analisis"
                                                    onClick={() => verAnalisis(item.id)}
                                                >
                                                    Ver Análisis
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p>No hay análisis previos para esta comisaría.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Análisis Específico */}
            {analisisSeleccionado && (
                <div className="modal-analisis-detalle">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>📊 Análisis Detallado</h2>
                            <button className="btn-cerrar" onClick={() => setAnalisisSeleccionado(null)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="analisis-info">
                                <p><strong>Fecha:</strong> {new Date(analisisSeleccionado.fecha_analisis).toLocaleString()}</p>
                                <p><strong>Comisaría:</strong> {analisisSeleccionado.nombre_comisaria}</p>
                            </div>
                            <div className="analisis-contenido" dangerouslySetInnerHTML={{ __html: analisisSeleccionado.analisis }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EstadisticasAvanzadas;
