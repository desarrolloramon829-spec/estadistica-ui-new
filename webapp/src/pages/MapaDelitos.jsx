import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker, Polygon, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import GeocodingControl from 'leaflet-control-geocoder';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import html2canvas from 'html2canvas';
import { useInforme } from '../context/InformeContext';
import { useNavigate } from 'react-router-dom';
import './MapaDelitos.css';
import './MapaDelitos-geocoder.css';
import io from 'socket.io-client';
import TemporaryPointManager from '../services/TemporaryPointManager';

// ========== MODAL DE SELECCIÓN DE HECHOS ==========
function ModalSeleccionHechos({ hechos, onConfirmar, onCancelar }) {
    const [hechosSeleccionados, setHechosSeleccionados] = useState(() => 
        hechos.map((_, idx) => idx) // Todos seleccionados por defecto
    );

    const toggleHecho = (index) => {
        setHechosSeleccionados(prev => {
            if (prev.includes(index)) {
                return prev.filter(i => i !== index);
            } else {
                return [...prev, index].sort((a, b) => a - b);
            }
        });
    };

    const seleccionarTodos = () => {
        setHechosSeleccionados(hechos.map((_, idx) => idx));
    };

    const deseleccionarTodos = () => {
        setHechosSeleccionados([]);
    };

    const confirmar = () => {
        const hechosAExportar = hechosSeleccionados.map(idx => hechos[idx]);
        onConfirmar(hechosAExportar);
    };

    return (
        <div className="modal-overlay-hechos" onClick={onCancelar}>
            <div className="modal-contenido-hechos" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-hechos">
                    <h2>📋 Seleccionar Hechos para el Cuadro de Referencia</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✕</button>
                </div>
                
                <div className="modal-acciones">
                    <button className="btn-seleccionar-todos" onClick={seleccionarTodos}>
                        ✓ Seleccionar Todos
                    </button>
                    <button className="btn-deseleccionar-todos" onClick={deseleccionarTodos}>
                        ✗ Deseleccionar Todos
                    </button>
                    <span className="contador-seleccion">
                        {hechosSeleccionados.length} de {hechos.length} seleccionados
                    </span>
                </div>

                <div className="lista-hechos">
                    {hechos.map((hecho, index) => (
                        <div 
                            key={index} 
                            className={`hecho-item ${hechosSeleccionados.includes(index) ? 'seleccionado' : ''}`}
                        >
                            <div className="hecho-checkbox">
                                <input
                                    type="checkbox"
                                    checked={hechosSeleccionados.includes(index)}
                                    onChange={() => toggleHecho(index)}
                                />
                            </div>
                            
                            <div className="hecho-simbolo">
                                <svg width="24" height="24" viewBox="0 0 24 24">
                                    {hecho.colorCirculo && (
                                        <circle cx="12" cy="12" r="10" fill="none" stroke={hecho.colorCirculo} strokeWidth="2"/>
                                    )}
                                    {hecho.esTentativa && (
                                        <rect x="3" y="3" width="18" height="18" fill="none" stroke="#000" strokeWidth="2"/>
                                    )}
                                    {hecho.forma === 'circle' && (
                                        <circle cx="12" cy="12" r="7" fill={hecho.color} stroke="#fff" strokeWidth="1.5"/>
                                    )}
                                    {hecho.forma === 'triangle' && (
                                        <path d="M12 4 L20 20 L4 20 Z" fill={hecho.color} stroke="#fff" strokeWidth="1.5"/>
                                    )}
                                    {hecho.forma === 'square' && (
                                        <rect x="6" y="6" width="12" height="12" fill={hecho.color} stroke="#fff" strokeWidth="1.5"/>
                                    )}
                                </svg>
                            </div>
                            
                            <div className="hecho-info">
                                <div className="hecho-denuncia">
                                    <strong>Denuncia:</strong> {hecho.numeroDenuncia || 'S/N'}
                                </div>
                                <div className="hecho-delito">
                                    <strong>Delito:</strong> {hecho.delito}
                                </div>
                                <div className="hecho-modalidad">
                                    <strong>Modalidad:</strong> {hecho.modalidad}
                                </div>
                                <div className="hecho-fecha">
                                    <strong>Fecha:</strong> {hecho.fecha}
                                </div>
                            </div>
                            
                            <button 
                                className="btn-toggle-hecho"
                                onClick={() => toggleHecho(index)}
                                title={hechosSeleccionados.includes(index) ? "Quitar" : "Agregar"}
                            >
                                {hechosSeleccionados.includes(index) ? '✓' : '+'}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="modal-footer-hechos">
                    <button className="btn-cancelar-modal" onClick={onCancelar}>
                        Cancelar
                    </button>
                    <button 
                        className="btn-confirmar-modal" 
                        onClick={confirmar}
                        disabled={hechosSeleccionados.length === 0}
                    >
                        Exportar {hechosSeleccionados.length} Hechos
                    </button>
                </div>
            </div>
        </div>
    );
}

// ========== MODAL DE STREET VIEW ==========
function ModalStreetView({ mostrar, lat, lng, onCerrar }) {
    if (!mostrar) return null;

    // URL simplificada que abre directamente en Street View
    const urlStreetView = `https://www.google.com/maps/@${lat},${lng},3a,75y,90t/data=!3m7!1e1!3m5!1s!2e0!6s!7i13312!8i6656`;

    return (
        <div className="modal-overlay-street-view" onClick={onCerrar}>
            <div className="modal-contenido-street-view" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-street-view">
                    <h2>🌐 Street View 360°</h2>
                    <div className="coordenadas-street-view">
                        Lat: {lat.toFixed(6)} | Lng: {lng.toFixed(6)}
                    </div>
                    <button className="btn-cerrar-modal" onClick={onCerrar}>✕</button>
                </div>
                
                <div className="modal-body-street-view">
                    <div style={{ 
                        padding: '3rem 2rem', 
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        borderRadius: '8px',
                        color: 'white'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🗺️</div>
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Vista Street View</h3>
                        <p style={{ marginBottom: '2rem', opacity: 0.9 }}>
                            Haz clic en el botón de abajo para ver la ubicación en Street View 360°
                        </p>
                        <button 
                            className="btn-abrir-grande"
                            onClick={() => window.open(urlStreetView, '_blank')}
                            style={{ 
                                background: 'white', 
                                color: '#667eea',
                                fontSize: '1.1rem',
                                padding: '1rem 2rem'
                            }}
                        >
                            🔗 Abrir Street View 360°
                        </button>
                    </div>
                    <p style={{ 
                        marginTop: '1rem', 
                        padding: '1rem', 
                        backgroundColor: '#fff3cd', 
                        borderRadius: '6px', 
                        fontSize: '0.85rem', 
                        color: '#856404',
                        border: '1px solid #ffeaa7'
                    }}>
                        ⚠️ <strong>Nota:</strong> Si ves pantalla negra, puede que no haya cobertura de Street View en esa ubicación exacta. 
                        Intenta hacer zoom out o mover el mapa dentro de Google Maps para encontrar la calle más cercana con imágenes disponibles.
                    </p>
                </div>

                <div className="modal-footer-street-view">
                    <button className="btn-cerrar-modal-street-view" onClick={onCerrar}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}

// ========== CONFIGURACIÓN DE DELITOS Y MODALIDADES ==========
const DELITOS_CONFIG = {
    HURTO: {
        forma: 'circle',
        modalidades: {
            'PUNGA': '#4A90E2',
            'MECHERA': '#66BB6A',
            'OPORTUNISTA': '#FFD700',
            'HURTO_MOTOVEHICULO': '#D32F2F',
            'HURTO_AUTOMOTOR': '#9E9E9E',
            'ESCALAMIENTO': '#FF9800',
            'INHIBIDOR_ALARMAS': '#E8E8E8',
            'VIUDA_NEGRA': '#1A1A1A'
        }
    },
    ROBO: {
        forma: 'triangle',
        modalidades: {
            'ARREBATO': '#C62828',
            'ROBO_MOTOVEHICULO': '#1976D2',
            'ROBO_TRANSFORMADORES_(EDET)': '#F57C00',
            'ROBO_AUTOMOTOR': '#7B1FA2',
            'PIRANA (4 O MAS DELINCUENTES)': '#E64A19',
            'CLAVERO_AUTOS': '#00897B',
            'BOQUETERO': '#424242',
            'ROMPE_VIDRIO': '#00796B',
            'OPORTUNISTA': '#F9A825',
            'ESCRUCHE': '#6A1B9A',
            'SALIDERA': '#B71C1C'
        }
    },
    ROBO_AGRAVADO: {
        forma: 'square',
        modalidades: {
            'ASALTANTE': '#D50000',
            'ASALTANTES_EN_BANDA': '#FF0000',
            'ENTRADERA': '#C62828',
            'ARIETE': '#B71C1C'
        }
    }
};

// Fix para íconos de Leaflet en React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ========== FUNCIONES PARA GENERAR ICONOS SVG ==========
const crearIconoSVG = (delito, modalidad, esTentativa = false, tipoEsclarecido = null, resueltoPor = null) => {
    const config = DELITOS_CONFIG[delito];
    if (!config) return null;
    
    // Color de la forma base (siempre el color de la modalidad)
    const colorModalidad = config.modalidades[modalidad] || '#666';
    
    // Determinar color del círculo exterior
    // PRIORIDAD 1: resuelto_por (si contiene FALTAN_DATOS)
    // PRIORIDAD 2: hecho_resuelto (SI o PARCIALMENTE)
    let colorCirculo;
    
    if (resueltoPor && (resueltoPor.includes('FALTAN_DATOS') || resueltoPor.includes('09-FALTAN_DATOS'))) {
        colorCirculo = '#2196F3'; // Azul para FALTAN DATOS
    } else if (tipoEsclarecido === 'SI') {
        colorCirculo = '#4CAF50'; // Verde para esclarecidos SI
    } else if (tipoEsclarecido === 'PARCIALMENTE') {
        colorCirculo = '#FFA726'; // Naranja para esclarecidos PARCIALMENTE
    } else {
        colorCirculo = null;
    }
    
    const forma = config.forma;
    
    let formaPath = '';
    let viewBox = '0 0 24 24';
    
    // Generar forma según tipo de delito (más pequeñas)
    if (forma === 'circle') {
        formaPath = '<circle cx="12" cy="12" r="5" />';
    } else if (forma === 'triangle') {
        formaPath = '<path d="M12 6 L18 18 L6 18 Z" />';
    } else if (forma === 'square') {
        formaPath = '<rect x="8" y="8" width="8" height="8" />';
    }
    
    // SVG completo
    let svg = `
        <svg width="22" height="22" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">
            ${tipoEsclarecido ? `<circle cx="12" cy="12" r="11" fill="none" stroke="${colorCirculo}" stroke-width="2.5" /><circle cx="12" cy="12" r="11" fill="none" stroke="#000000" stroke-width="0.5" />` : ''}
            ${esTentativa ? `<rect x="5" y="5" width="14" height="14" fill="none" stroke="#000000" stroke-width="1.8" opacity="0.9" />` : ''}
            <g fill="${colorModalidad}" stroke="#000000" stroke-width="1">
                ${formaPath}
            </g>
        </svg>
    `;
    
    return `data:image/svg+xml;base64,${btoa(svg)}`;
};

// Ícono circular para puntos draggables en modo edición (por defecto azul)
const circuloIcon = L.divIcon({
    className: 'custom-circle-icon',
    html: '<div style="width: 12px; height: 12px; background-color: #667eea; border: 2px solid #ffffff; border-radius: 50%; box-shadow: 0 0 4px rgba(0,0,0,0.4);"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8]
});

// Función para crear icono con color personalizado (rojo para errores)
const crearCirculoIcon = (tieneErrores) => {
    const color = tieneErrores ? '#e53935' : '#667eea'; // Rojo si tiene errores, azul normal
    return L.divIcon({
        className: 'custom-circle-icon',
        html: `<div style="width: 12px; height: 12px; background-color: ${color}; border: 2px solid #000000ff; border-radius: 50%; box-shadow: 0 0 4px rgba(0,0,0,0.4);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -8]
    });
};

// ========== COMPONENTE PARA CAPTURAR REFERENCIA DEL MAPA ==========
function CapturadorMapaRef({ onMapReady }) {
    const map = useMap();
    
    useEffect(() => {
        onMapReady(map);
    }, [map, onMapReady]);
    
    return null;
}

// Componente para ajustar el mapa a los marcadores
function FitBounds({ bounds }) {
    const map = useMap();
    useEffect(() => {
        if (bounds && bounds.length > 0) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [bounds, map]);
    return null;
}

// Componente para cargar y mostrar Trailers y Garitas
function TrailersGaritasLayer({ mostrar, onCountsLoaded }) {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        if (!mostrar) {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
            return;
        }

        fetch('http://localhost:3001/api/trailers/trailers-garitas')
            .then(res => res.json())
            .then(geojson => {
                if (layerRef.current) {
                    map.removeLayer(layerRef.current);
                }

                // Validar que hay datos
                if (!geojson || !geojson.features || geojson.features.length === 0) {
                    console.log('No hay trailers/garitas con coordenadas para mostrar');
                    return;
                }

                // Contar trailers y garitas
                const numTrailers = geojson.features.filter(f => f.properties.tipo === 'TRAILER').length;
                const numGaritas = geojson.features.filter(f => f.properties.tipo === 'GARITA').length;
                if (onCountsLoaded) {
                    onCountsLoaded(numTrailers, numGaritas);
                }

                const createCustomIcon = (tipo) => {
                    if (tipo === 'TRAILER') {
                        return L.divIcon({
                            className: 'custom-trailer-icon',
                            html: '<div style="background-color: #FF6B35; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">🚚</div>',
                            iconSize: [30, 30],
                            iconAnchor: [15, 15],
                            popupAnchor: [0, -15]
                        });
                    } else {
                        return L.divIcon({
                            className: 'custom-garita-icon',
                            html: '<div style="background-color: #3a47bdff; width: 30px; height: 30px; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: bold; color: #000; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">P</div>',
                            iconSize: [25, 25],
                            iconAnchor: [10, 10],
                            popupAnchor: [0, -15]
                        });
                    }
                };

                layerRef.current = L.geoJSON(geojson, {
                    pointToLayer: (feature, latlng) => {
                        return L.marker(latlng, {
                            icon: createCustomIcon(feature.properties.tipo)
                        });
                    },
                    onEachFeature: (feature, layer) => {
                        const props = feature.properties;
                        let popupContent = '<div class="popup-trailer"><h3>' + (props.tipo || 'N/A') + '</h3>';
                        if (props.nombre) popupContent += '<p><strong>📍 Nombre:</strong> ' + props.nombre + '</p>';
                        if (props.direccion) popupContent += '<p><strong>🏠 Dirección:</strong> ' + props.direccion + '</p>';
                        if (props.jurisdiccion) popupContent += '<p><strong>⚖️ Jurisdicción:</strong> ' + props.jurisdiccion + '</p>';
                        if (props.distrito) popupContent += '<p><strong>🗺️ Distrito:</strong> ' + props.distrito + '</p>';
                        popupContent += '</div>';
                        layer.bindPopup(popupContent);
                    }
                }).addTo(map);
            })
            .catch(err => console.error('Error cargando trailers y garitas:', err));

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
        };
    }, [map, mostrar]);

    return null;
}

// Componente para cargar y mostrar KML de barrios vulnerables
function KMLBarriosLayer({ url, mostrar, barriosSeleccionados, onBarriosChange }) {
    const map = useMap();
    const layerRef = useRef(null);
    const [todosLosBarrios, setTodosLosBarrios] = useState([]);

    useEffect(() => {
        if (!mostrar) {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
            return;
        }

        fetch(url)
            .then(res => res.text())
            .then(kmlText => {
                if (!window.toGeoJSON) {
                    const script = document.createElement('script');
                    script.src = 'https://cdn.jsdelivr.net/npm/@mapbox/togeojson@0.16.0/togeojson.min.js';
                    script.onload = () => processKML(kmlText);
                    document.head.appendChild(script);
                } else {
                    processKML(kmlText);
                }
            })
            .catch(err => console.error('Error cargando KML de barrios:', err));

        function processKML(kmlText) {
            const parser = new DOMParser();
            const kml = parser.parseFromString(kmlText, 'text/xml');
            
            // Remover estilos del KML
            const styles = kml.querySelectorAll('Style, StyleMap, styleUrl');
            styles.forEach(style => style.remove());
            
            const geojson = toGeoJSON.kml(kml);
            
            // Extraer nombres únicos de barrios
            const nombresBarrios = [...new Set(
                geojson.features
                    .filter(f => f.properties && f.properties.name)
                    .map(f => f.properties.name)
            )].sort();
            
            setTodosLosBarrios(nombresBarrios);
            
            // Solo pasar los nombres disponibles al componente padre, NO seleccionarlos automáticamente
            if (onBarriosChange && todosLosBarrios.length === 0) {
                onBarriosChange(nombresBarrios);
            }
            
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }

            layerRef.current = L.geoJSON(geojson, {
                style: function(feature) {
                    return {
                        color: '#ff9800',
                        weight: 2,
                        fillColor: '#ffeb3b',
                        fillOpacity: 0.05
                    };
                },
                filter: function(feature) {
                    // Mostrar solo los barrios seleccionados
                    if (!feature.properties || !feature.properties.name) return false;
                    return barriosSeleccionados.includes(feature.properties.name);
                },
                onEachFeature: function(feature, layer) {
                    // Polígonos no interactivos
                    if (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon') {
                        layer.options.interactive = false;
                        layer.options.bubblingMouseEvents = false;
                    }
                    
                    // Mostrar nombre permanentemente en el centro del polígono
                    if (feature.properties && feature.properties.name) {
                        layer.bindTooltip(feature.properties.name, {
                            permanent: true,
                            direction: 'center',
                            className: 'barrio-label'
                        });
                    }
                }
            }).addTo(map);
        }

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
        };
    }, [url, mostrar, map, barriosSeleccionados]);

    return null;
}

// Componente para cargar y mostrar KML de jurisdicciones
function KMLLayer({ url, mostrar, mostrarIconosComisarias = true }) {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        if (!mostrar) {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
                layerRef.current = null;
            }
            return;
        }

        // Crear ícono personalizado para las comisarías
        const comisariaIcon = L.icon({
            iconUrl: 'http://localhost:3001/public/comisaria.png',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        // Cargar leaflet-omnivore si no está disponible
        if (!window.omnivore) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/leaflet-omnivore@0.3.4/leaflet-omnivore.min.js';
            script.onload = () => cargarKML();
            document.head.appendChild(script);
        } else {
            cargarKML();
        }

        function cargarKML() {
            const estiloGris = {
                color: '#bd0000ff',
                weight: 4,
                fill: false,
                opacity: 0.8
            };

            const kmlLayer = omnivore.kml(url)
                .on('ready', function() {
                    const layersToRemove = [];
                    
                    this.eachLayer(function(layer) {
                        const props = layer.feature?.properties || {};
                        
                        if (layer instanceof L.Marker) {
                            // Es un punto (comisaría)
                            // Si mostrarIconosComisarias es false, remover este marcador
                            if (!mostrarIconosComisarias) {
                                layersToRemove.push(layer);
                                return; // Saltar configuración
                            }
                            layer.setIcon(comisariaIcon);
                            
                            let popupContent = `<div class="popup-dependencia">`;
                            popupContent += `<h3>🏛️ ${props.name || 'Dependencia'}</h3>`;
                            
                            if (props.DOMICILO) {
                                popupContent += `<p><strong>📍 Dirección:</strong><br>${props.DOMICILO}</p>`;
                            }
                            
                            if (props.TELEFONO && props.TELEFONO.trim() && /\d/.test(props.TELEFONO)) {
                                popupContent += `<p><strong>📞 Teléfono:</strong> ${props.TELEFONO}</p>`;
                            }
                            
                            popupContent += `</div>`;
                            layer.bindPopup(popupContent);
                        } else if (layer.setStyle) {
                            // Es un polígono (jurisdicción)
                            layer.setStyle(estiloGris);
                            layer.options.interactive = false;
                            layer.options.bubblingMouseEvents = false;
                        }
                    });
                    
                    // Remover los marcadores de comisarías si no deben mostrarse
                    layersToRemove.forEach(layer => {
                        this.removeLayer(layer);
                    });
                })
                .on('error', function(err) {
                    console.error('Error cargando KML:', err);
                });
            
            layerRef.current = kmlLayer.addTo(map);
        }

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }
        };
    }, [map, url, mostrar, mostrarIconosComisarias]);

    return null;
}
function HeatmapLayer({ points }) {
    const map = useMap();
    const heatLayerRef = useRef(null);

    useEffect(() => {
        // Limpiar capa anterior SIEMPRE al inicio
        if (heatLayerRef.current) {
            map.removeLayer(heatLayerRef.current);
            heatLayerRef.current = null;
        }

        // Si no hay puntos, solo limpiamos y salimos
        if (!map || points.length === 0) return;

        // Crear nueva capa de calor
        // Importar L.heatLayer dinámicamente
        if (!L.heatLayer) {
            // Cargar el script de leaflet.heat
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/leaflet.heat@0.2.0/dist/leaflet-heat.js';
            script.async = true;
            script.onload = () => {
                createHeatLayer();
            };
            document.body.appendChild(script);
        } else {
            createHeatLayer();
        }

        function createHeatLayer() {
            // Verificar que no haya una capa previa antes de crear
            if (heatLayerRef.current) {
                map.removeLayer(heatLayerRef.current);
            }
            
            const heatData = points.map(p => [p[0], p[1], 0.6]); // [lat, lng, intensity]
            heatLayerRef.current = L.heatLayer(heatData, {
                radius: 20,        // Radio más grande para mejor visualización
                blur: 12,          // Menos blur para más nitidez
                minOpacity: 0.35,   // Opacidad mínima
                maxZoom: 19,       // Se adapta mejor a zooms altos
                max: 0.8,          // Máximo para buena saturación
                gradient: {
                    0.0: 'rgba(0, 0, 255, 0)',      // Transparente (azul)
                    0.2: 'rgba(0, 255, 255, 0.4)',  // Celeste
                    0.4: 'rgba(255, 255, 0, 0.6)',  // Amarillo
                    0.6: 'rgba(255, 140, 0, 0.75)', // Naranja
                    0.75: 'rgba(255, 69, 0, 0.85)', // Rojo-naranja
                    0.85: 'rgba(255, 0, 0, 0.9)',   // Rojo
                    1.0: 'rgba(200, 0, 0, 1)'       // Rojo oscuro
                }
            }).addTo(map);
        }

        // Limpieza cuando el componente se desmonta o cambian los puntos
        return () => {
            if (heatLayerRef.current) {
                try {
                    map.removeLayer(heatLayerRef.current);
                } catch (e) {
                    // Ignorar errores si la capa ya fue removida
                }
                heatLayerRef.current = null;
            }
        };
    }, [map, points]);

    return null;
}

// Componente para popup editable
function PopupEditable({ props, modoEdicion, onActualizar }) {
    const [editando, setEditando] = useState({});
    const [valores, setValores] = useState({});
    const [mostrarRelato, setMostrarRelato] = useState(false);

    const campos = [
        { key: 'delito_cometido', label: 'Delito', valor: props.delito },
        { key: 'modus_operandi', label: 'Modalidad', valor: props.modus_operandi },
        { key: 'nro_imagen_sumario', label: 'Sumario', valor: props.sumario },
        { key: 'id_allanamiento', label: 'Allanamiento', valor: props.allanamiento },
        { key: 'fecha_delito', label: 'Fecha', valor: props.fecha },
        { key: 'hora_delito', label: 'Hora', valor: props.hora },
        { key: 'direccion_hecho', label: 'Dirección', valor: props.direccion_hecho },
        { key: 'lugar_hecho', label: 'Lugar', valor: props.lugar },
        { key: 'detalle_lugar', label: 'Detalle Lugar', valor: props.detalle_lugar },
        { key: 'hecho_resuelto', label: 'Resuelto', valor: props.resuelto, tipo: 'select', opciones: ['NO', 'SI', 'PARCIALMENTE'] },
        { key: 'resuelto_por', label: 'Resuelto Por', valor: props.resuelto_por, tipo: 'select', opciones: [
            '01-PROCEDIMIENTO',
            '02-ALLANAMIENTO', 
            '03-HALLAZGO',
            '04-CONTROL_POLICIAL',
            '05-OPERATIVO',
            '06-DETENCION_CIVIL',
            '07-FLAGRANCIA',
            '08-SEGURIDAD_PRIVADA',
            '09-FALTAN_DATOS'
        ]},
        { key: 'elemento_sustraido', label: 'Elemento Sustraído', valor: props.elemento_sustraido },
    ];

    const handleGuardar = async (campo) => {
        const nuevoValor = valores[campo];
        const success = await onActualizar(campo, nuevoValor);
        if (success) {
            setEditando({ ...editando, [campo]: false });
        } else {
            alert('Error al guardar');
        }
    };

    return (
        <div className="popup-content-editable" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
            <div className="popup-header">
                <h3>{props.delito}</h3>
                {props.editado_manualmente === 1 && (
                    <span className="badge-editado" title="Este registro fue editado manualmente">✏️</span>
                )}
            </div>
            
            {campos.map(({ key, label, valor, tipo, opciones }) => (
                <div key={key} className="popup-field">
                    <strong>{label}:</strong>{' '}
                    {editando[key] ? (
                        <div className="popup-edit-group">
                            {tipo === 'select' ? (
                                <select
                                    value={valores[key] !== undefined ? valores[key] : (valor || '')}
                                    onChange={(e) => setValores({ ...valores, [key]: e.target.value })}
                                    className="popup-input"
                                >
                                    <option value="">-- Seleccionar --</option>
                                    {opciones.map(opcion => (
                                        <option key={opcion} value={opcion}>{opcion}</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={valores[key] !== undefined ? valores[key] : (valor || '')}
                                    onChange={(e) => setValores({ ...valores, [key]: e.target.value })}
                                    className="popup-input"
                                />
                            )}
                            <button onClick={() => handleGuardar(key)} className="btn-guardar-popup">✓</button>
                            <button onClick={() => setEditando({ ...editando, [key]: false })} className="btn-cancelar-popup">✗</button>
                        </div>
                    ) : (
                        <>
                            <span>{valor || 'N/A'}</span>
                            {modoEdicion && (
                                <button 
                                    onClick={() => setEditando({ ...editando, [key]: true })}
                                    className="btn-editar-popup"
                                    title="Editar campo"
                                >
                                    ✏️
                                </button>
                            )}
                        </>
                    )}
                </div>
            ))}

            <div className="popup-field">
                <strong>Comisaría:</strong> {props.comisaria}
            </div>

            {props.reseña_hecho && (
                <div className="popup-relato">
                    <button 
                        className="btn-toggle-relato"
                        onClick={() => setMostrarRelato(!mostrarRelato)}
                    >
                        {mostrarRelato ? '▼' : '▶'} Relato del Hecho
                    </button>
                    {mostrarRelato && (
                        <div className="popup-relato-content">
                            {editando['reseña_hecho'] ? (
                                <div className="popup-edit-group">
                                    <textarea
                                        value={valores['reseña_hecho'] !== undefined ? valores['reseña_hecho'] : props.reseña_hecho}
                                        onChange={(e) => setValores({ ...valores, 'reseña_hecho': e.target.value })}
                                        className="popup-textarea"
                                        rows={6}
                                    />
                                    <button onClick={() => handleGuardar('reseña_hecho')} className="btn-guardar-popup">✓ Guardar</button>
                                    <button onClick={() => setEditando({ ...editando, 'reseña_hecho': false })} className="btn-cancelar-popup">✗ Cancelar</button>
                                </div>
                            ) : (
                                <div>
                                    <p className="relato-texto">{props.reseña_hecho}</p>
                                    {modoEdicion && (
                                        <button 
                                            onClick={() => setEditando({ ...editando, 'reseña_hecho': true })}
                                            className="btn-editar-popup"
                                        >
                                            ✏️ Editar relato
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Componente para capturar clics en el mapa
function CapturadorClicsMapa({ onClicMapa }) {
    const map = useMap();

    useEffect(() => {
        const handleMapRightClick = (e) => {
            // Prevenir todo comportamiento por defecto
            L.DomEvent.preventDefault(e);
            L.DomEvent.stopPropagation(e);
            
            const { lat, lng } = e.latlng;
            
            // Abrir en ventana pequeña flotante
            const urlStreetView = `https://www.google.com/maps/@${lat},${lng},3a,75y,90t/data=!3m7!1e1!3m5!1s!2e0!6s!7i13312!8i6656`;
            
            // Dimensiones de la ventana (ancho x alto)
            const ancho = 800;
            const alto = 600;
            
            // Posición de la ventana (derecha de la pantalla)
            const left = window.screen.width - ancho - 20;
            const top = 50;
            
            window.open(
                urlStreetView, 
                'StreetView360', 
                `width=${ancho},height=${alto},left=${left},top=${top},resizable=yes,scrollbars=yes`
            );
            
            // Evitar que el mapa se mueva
            return false;
        };

        // Usar contextmenu para clic derecho
        map.on('contextmenu', handleMapRightClick);

        return () => {
            map.off('contextmenu', handleMapRightClick);
        };
    }, [map, onClicMapa]);

    return null;
}

// Componente para capturar clics en el mapa cuando está en modo agregar hecho
function CapturadorClicsAgregarHecho({ modoActivo, onClicMapa }) {
    const map = useMap();

    useEffect(() => {
        if (!modoActivo) return;

        const handleMapClick = (e) => {
            // Prevenir comportamiento por defecto
            L.DomEvent.preventDefault(e);
            L.DomEvent.stopPropagation(e);
            
            // Llamar al callback con las coordenadas
            onClicMapa(e.latlng);
        };

        // Agregar event listener
        map.on('click', handleMapClick);

        // Cambiar cursor del mapa
        map.getContainer().style.cursor = 'crosshair';

        return () => {
            map.off('click', handleMapClick);
            map.getContainer().style.cursor = '';
        };
    }, [map, modoActivo, onClicMapa]);

    return null;
}

// Componente para buscador de direcciones con Geocoding
function BuscadorDirecciones() {
    const map = useMap();

    useEffect(() => {
        if (!map) return;

        try {
            const geocoder = GeocodingControl.nominatim();
            const control = L.Control.geocoder({
                defaultMarkGeocode: true,
                geocoder: geocoder,
                position: 'topleft',
                collapsed: false,
                placeholder: '🔍 Buscar dirección...',
                errorMessage: 'No se encontraron resultados',
                showResultIcons: true,
                suggestMinLength: 3,
                queryMinLength: 3
            }).addTo(map);

            return () => {
                try {
                    map.removeControl(control);
                } catch (e) {
                    // Control ya fue removido
                }
            };
        } catch (error) {
            console.error('Error inicializando geocodificador:', error);
        }
    }, [map]);

    return null;
}

// Componente para manejar capas sin perder estado
function ManejadorCapas({ tipoMapa }) {
    const map = useMap();
    const tileLayerRef = useRef(null);

    useEffect(() => {
        if (!map) return;

        // Remover capa anterior si existe
        if (tileLayerRef.current) {
            map.removeLayer(tileLayerRef.current);
        }

        // Crear nueva capa según tipo de mapa
        let url, attribution, maxZoom;

        switch(tipoMapa) {
            case 'oscuro':
                url = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
                attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
                maxZoom = 19;
                break;
            case 'satelite':
                url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
                attribution = '&copy; Esri';
                maxZoom = 20;
                break;
            default: // 'claro'
                url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
                attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
                maxZoom = 19;
        }

        tileLayerRef.current = L.tileLayer(url, {
            attribution: attribution,
            maxZoom: maxZoom,
            minZoom: 0
        }).addTo(map);

        return () => {
            if (tileLayerRef.current && map.hasLayer(tileLayerRef.current)) {
                map.removeLayer(tileLayerRef.current);
            }
        };
    }, [map, tipoMapa]);

    return null;
}
function MapaEventos({ onZoomChange, onMoveEnd }) {
    const map = useMap();

    useEffect(() => {
        let timeoutId;
        
        const handleZoom = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                onZoomChange(map.getZoom());
            }, 1000); // Esperar 1 segundo después de que termine de hacer zoom
        };

        const handleMove = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const center = map.getCenter();
                onMoveEnd([center.lat, center.lng]);
            }, 1000); // Esperar 1 segundo después de que termine de moverse
        };

        map.on('zoomend', handleZoom);
        map.on('moveend', handleMove);

        return () => {
            clearTimeout(timeoutId);
            map.off('zoomend', handleZoom);
            map.off('moveend', handleMove);
        };
    }, [map, onZoomChange, onMoveEnd]);

    return null;
}

// Componente para el control de capas de mapa
function ControlCapasMapa({ tipoMapa, onCambiarMapa }) {
    const map = useMap();

    const opciones = [
        { id: 'claro', icono: '☀️', label: 'Claro' },
        { id: 'oscuro', icono: '🌙', label: 'Oscuro' },
        { id: 'satelite', icono: '🛰️', label: 'Satélite' }
    ];

    return (
        <div className="leaflet-top leaflet-right">
            <div className="leaflet-control" style={{
                backgroundColor: '#fff',
                borderRadius: '5px',
                boxShadow: '0 1px 5px rgba(0,0,0,0.2)',
                marginRight: '10px',
                marginTop: '10px',
                padding: '0',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {opciones.map(opcion => (
                    <button
                        key={opcion.id}
                        onClick={() => onCambiarMapa(opcion.id)}
                        style={{
                            backgroundColor: tipoMapa === opcion.id ? '#4CAF50' : '#fff',
                            color: tipoMapa === opcion.id ? '#fff' : '#000',
                            border: 'none',
                            padding: '8px 12px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            textAlign: 'center',
                            transition: 'all 0.3s ease',
                            borderBottom: opcion.id !== 'satelite' ? '1px solid #eee' : 'none'
                        }}
                        title={`Cambiar a ${opcion.label}`}
                    >
                        {opcion.icono} {opcion.label}
                    </button>
                ))}
            </div>

        </div>
    );
}

export default function MapaDelitos() {
    const { agregarElemento, cantidadElementos } = useInforme();
    const navigate = useNavigate();
    const mapaRef = useRef(null);
    const pointManagerRef = useRef(null); // Para manejar puntos temporales en notificaciones
    
    // Cargar estado inicial desde localStorage
    const cargarEstadoGuardado = () => {
        try {
            const estadoGuardado = localStorage.getItem('mapaDelitosEstado');
            if (estadoGuardado) {
                return JSON.parse(estadoGuardado);
            }
        } catch (error) {
            console.error('Error cargando estado guardado:', error);
        }
        return null;
    };
    
    const estadoInicial = cargarEstadoGuardado();
    
    const [registros, setRegistros] = useState({ type: 'FeatureCollection', features: [] });
    const [regionales, setRegionales] = useState([]);
    const [comisarias, setComisarias] = useState([]);
    const [todasLasComisarias, setTodasLasComisarias] = useState([]); // Para guardar todas las comisarías
    const [delitos, setDelitos] = useState([]);
    const [modusOperandi, setModusOperandi] = useState([]);
    const [elementosSustraidos, setElementosSustraidos] = useState([]);
    const [loading, setLoading] = useState(false); // Comienza en false, no carga nada
    const [vistaHeatmap, setVistaHeatmap] = useState(estadoInicial?.vistaHeatmap ?? false); // false = puntos por defecto
    const [usarClustering, setUsarClustering] = useState(estadoInicial?.usarClustering ?? false); // Activar/desactivar clustering
    const [modoEdicion, setModoEdicion] = useState(false); // Modo para editar posiciones de puntos
    const [cambiosPendientes, setCambiosPendientes] = useState([]); // Array de {id, lat, lng} sin confirmar
    const [mostrarJurisdicciones, setMostrarJurisdicciones] = useState(estadoInicial?.mostrarJurisdicciones ?? false);
    const [mostrarIconosComisarias, setMostrarIconosComisarias] = useState(estadoInicial?.mostrarIconosComisarias ?? true); // Controla si se muestran los iconos de comisarías en KML
    const [mostrarBarrios, setMostrarBarrios] = useState(estadoInicial?.mostrarBarrios ?? false);
    const [barriosDisponibles, setBarriosDisponibles] = useState([]);
    const [barriosSeleccionados, setBarriosSeleccionados] = useState(estadoInicial?.barriosSeleccionados ?? []);
    const [mostrarTrailersGaritas, setMostrarTrailersGaritas] = useState(estadoInicial?.mostrarTrailersGaritas ?? false);
    const [numTrailers, setNumTrailers] = useState(0);
    const [numGaritas, setNumGaritas] = useState(0);
    const [menuBarriosAbierto, setMenuBarriosAbierto] = useState(false);
    const [exportandoMapa, setExportandoMapa] = useState(false);
    
    // Estado para modal de selección de hechos
    const [mostrarModalHechos, setMostrarModalHechos] = useState(false);
    const [hechosParaModal, setHechosParaModal] = useState([]);
    const [datosExportacionPendiente, setDatosExportacionPendiente] = useState(null);
    
    // Estado para panel de Street View
    const [mostrarStreetView, setMostrarStreetView] = useState(false);
    const [coordenadasStreetView, setCoordenadsStreetView] = useState({ lat: 0, lng: 0 });
    
    // Estado para buscador de hechos
    const [busquedaHecho, setBusquedaHecho] = useState('');
    
    // ========== ESTADOS PARA PANEL DE CONTROL VISUAL ==========
    const [panelVisualAbierto, setPanelVisualAbierto] = useState(false);
    const [usarFiltrosVisuales, setUsarFiltrosVisuales] = useState(estadoInicial?.usarFiltrosVisuales ?? false); // NUEVO: controla si usar o no los filtros
    const [incluirEstafas, setIncluirEstafas] = useState(estadoInicial?.incluirEstafas ?? false); // Filtro para estafas (excluyendo cuentos del tío cuando false)
    const [seccionesExpandidas, setSeccionesExpandidas] = useState(estadoInicial?.seccionesExpandidas ?? {
        hurtos: false,
        robos: false,
        robosAgravados: false,
        tentativasHurto: false,
        tentativasRobo: false,
        tentativasRoboAgravado: false
    });
    const [filtrosVisuales, setFiltrosVisuales] = useState(estadoInicial?.filtrosVisuales ?? {
        // Checkboxes principales - TODOS DESMARCADOS por defecto
        hurtos: false,
        robos: false,
        robosAgravados: false,
        tentativasHurto: false,
        tentativasRobo: false,
        tentativasRoboAgravado: false,
        esclarecidosHurtos: false,
        esclarecidosRobos: false,
        esclarecidosRobosAgravados: false,
        esclarecidosTentativasHurto: false,
        esclarecidosTentativasRobo: false,
        esclarecidosTentativasRoboAgravado: false,
        // Modalidades específicas (todas desmarcadas por defecto)
        modalidadesHurto: Object.keys(DELITOS_CONFIG.HURTO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {}),
        modalidadesRobo: Object.keys(DELITOS_CONFIG.ROBO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {}),
        modalidadesRoboAgravado: Object.keys(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {}),
        modalidadesTentativasHurto: Object.keys(DELITOS_CONFIG.HURTO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {}),
        modalidadesTentativasRobo: Object.keys(DELITOS_CONFIG.ROBO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {}),
        modalidadesTentativasRoboAgravado: Object.keys(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades).reduce((acc, m) => ({...acc, [m]: false}), {})
    });
    
    // Filtros
    const [filtrosAbiertos, setFiltrosAbiertos] = useState(true); // Estado para controlar visibilidad del panel
    const [filtroRegional, setFiltroRegional] = useState(estadoInicial?.filtroRegional ?? '');
    const [filtroComisaria, setFiltroComisaria] = useState(estadoInicial?.filtroComisaria ?? []);
    const [comisariaDropdownOpen, setComisariaDropdownOpen] = useState(false);
    const buttonRef = useRef(null);
    const [dropdownStyle, setDropdownStyle] = useState({});
    const [filtroDelito, setFiltroDelito] = useState(estadoInicial?.filtroDelito ?? '');
    const [filtroModus, setFiltroModus] = useState(estadoInicial?.filtroModus ?? '');
    const [filtroElementoSustraido, setFiltroElementoSustraido] = useState(estadoInicial?.filtroElementoSustraido ?? '');
    const [fechaDesde, setFechaDesde] = useState(estadoInicial?.fechaDesde ?? '2025-01-01');
    const [fechaHasta, setFechaHasta] = useState(estadoInicial?.fechaHasta ?? '2025-12-31');
    
    // Estado del zoom y centro del mapa (refs para no causar re-render)
    const zoomRef = useRef(estadoInicial?.zoom ?? 13);
    const centroRef = useRef(estadoInicial?.centro ?? [-26.8083, -65.2176]);
    
    // Estado para tipo de mapa: 'claro' | 'oscuro' | 'satelite'
    const [tipoMapa, setTipoMapa] = useState(estadoInicial?.tipoMapa ?? 'claro');
    
    // Función para actualizar zoom sin causar re-render
    const actualizarZoom = (nuevoZoom) => {
        zoomRef.current = nuevoZoom;
    };
    
    // Función para actualizar centro sin causar re-render
    const actualizarCentro = (nuevoCentro) => {
        centroRef.current = nuevoCentro;
    };

    // Panel de registros filtrados
    const [panelRegistrosAbierto, setPanelRegistrosAbierto] = useState(false);
    const [busquedaRegistros, setBusquedaRegistros] = useState('');

    // Verificar si hay filtros aplicados (incluye filtros visuales)
    const hayFiltrosVisualesActivos = usarFiltrosVisuales && (
        filtrosVisuales.hurtos || filtrosVisuales.robos || filtrosVisuales.robosAgravados ||
        filtrosVisuales.tentativasHurto || filtrosVisuales.tentativasRobo || filtrosVisuales.tentativasRoboAgravado ||
        filtrosVisuales.esclarecidosHurtos || filtrosVisuales.esclarecidosRobos || filtrosVisuales.esclarecidosRobosAgravados ||
        filtrosVisuales.esclarecidosTentativasHurto || filtrosVisuales.esclarecidosTentativasRobo || filtrosVisuales.esclarecidosTentativasRoboAgravado
    );
    
    const hayFiltrosAplicados = filtroComisaria.length > 0 || filtroDelito || filtroModus || filtroElementoSustraido || 
        (fechaDesde !== '2025-01-01' || fechaHasta !== '2025-12-31') || hayFiltrosVisualesActivos;

    // ========== ESTADOS PARA NOTIFICACIONES EN TIEMPO REAL ==========
    const [notificaciones, setNotificaciones] = useState([]); // Empieza vacío
    const [socket, setSocket] = useState(null);
    const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
    const [hechosAnterior, setHechosAnterior] = useState(new Set()); // Para detectar hechos nuevos
    const [maRef, setMaRef] = useState(null); // Referencia del mapa para centrado

    // ========== ESTADOS PARA AGREGAR HECHO ==========
    const [modoAgregarHecho, setModoAgregarHecho] = useState(false);
    const [ventanaAgregarHecho, setVentanaAgregarHecho] = useState(null);

    // Cargar regionales al inicio
    useEffect(() => {
        fetch('http://localhost:3001/api/mapa/regionales')
            .then(res => res.json())
            .then(data => setRegionales(data))
            .catch(err => console.error('Error cargando regionales:', err));
    }, []);

    // Cargar todas las comisarías al inicio
    useEffect(() => {
        fetch('http://localhost:3001/api/mapa/comisarias')
            .then(res => res.json())
            .then(data => {
                setTodasLasComisarias(data);
                setComisarias(data);
            })
            .catch(err => console.error('Error cargando comisarías:', err));
    }, []);

    // Cerrar dropdown de comisarias al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.custom-select-container')) {
                setComisariaDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filtrar comisarías cuando cambia la regional
    useEffect(() => {
        if (filtroRegional === '') {
            setComisarias(todasLasComisarias);
        } else if (filtroRegional === 'todas') {
            setComisarias(todasLasComisarias);
        } else {
            const filtradas = todasLasComisarias.filter(c => c.id_regional === parseInt(filtroRegional));
            setComisarias(filtradas);
        }
    }, [filtroRegional, todasLasComisarias]);

    // Cargar lista de delitos
    useEffect(() => {
        fetch('http://localhost:3001/api/mapa/delitos')
            .then(res => res.json())
            .then(data => setDelitos(data))
            .catch(err => console.error('Error cargando delitos:', err));
    }, []);
    
    // Guardar estado en localStorage cuando cambian los filtros o configuraciones
    useEffect(() => {
        const guardarEstado = () => {
            const estadoAGuardar = {
                filtroRegional,
                filtroComisaria,
                filtroDelito,
                filtroModus,
                filtroElementoSustraido,
                fechaDesde,
                fechaHasta,
                vistaHeatmap,
                usarClustering,
                mostrarJurisdicciones,
                mostrarIconosComisarias,
                mostrarBarrios,
                barriosSeleccionados,
                mostrarTrailersGaritas,
                incluirEstafas,
                filtrosVisuales,
                seccionesExpandidas,
                tipoMapa,
                zoom: zoomRef.current,
                centro: centroRef.current
            };
            
            localStorage.setItem('mapaDelitosEstado', JSON.stringify(estadoAGuardar));
        };
        
        guardarEstado();
    }, [filtroRegional, filtroComisaria, filtroDelito, filtroModus, filtroElementoSustraido, 
        fechaDesde, fechaHasta, vistaHeatmap, usarClustering, mostrarJurisdicciones, 
        mostrarIconosComisarias, mostrarBarrios, barriosSeleccionados, mostrarTrailersGaritas,
        usarFiltrosVisuales, incluirEstafas, filtrosVisuales, seccionesExpandidas, tipoMapa]);

    // ========== CONEXIÓN SOCKET.IO PARA NOTIFICACIONES EN TIEMPO REAL ==========
    useEffect(() => {
        // Cargar notificaciones pendientes al inicializar
        const cargarNotificacionesPendientes = async () => {
            try {
                const response = await fetch('http://localhost:3001/api/registros/notificaciones-pendientes');
                const data = await response.json();
                
                if (data.hechos && data.hechos.length > 0) {
                    // Filtrar duplicados por nro_imagen_sumario e id_allanamiento
                    const seenSumarios = new Set();
                    const seenAllanamientos = new Set();
                    
                    const hechosUnicos = data.hechos.filter(hecho => {
                        const props = hecho.properties;
                        const sumario = props?.nro_imagen_sumario;
                        const allanamiento = props?.id_allanamiento;
                        
                        // Si tiene nro_imagen_sumario y ya lo vimos, filtrar
                        if (sumario && seenSumarios.has(sumario)) {
                            return false;
                        }
                        if (sumario) seenSumarios.add(sumario);
                        
                        // Si tiene id_allanamiento y ya lo vimos, filtrar
                        if (allanamiento && seenAllanamientos.has(allanamiento)) {
                            return false;
                        }
                        if (allanamiento) seenAllanamientos.add(allanamiento);
                        
                        return true;
                    });
                    
                    const notificacionesPendientes = hechosUnicos
                        .map((hecho, index) => ({
                            id: hecho.properties?.id || Date.now() + index,
                            hecho: hecho,
                            timestamp: new Date(),
                            leida: false
                        }));
                    
                    if (notificacionesPendientes.length > 0) {
                        console.log(`📥 Cargadas ${notificacionesPendientes.length} notificaciones pendientes (filtradas duplicados)`);
                        setNotificaciones(notificacionesPendientes);
                    }
                }
            } catch (error) {
                console.error('Error cargando notificaciones pendientes:', error);
            }
        };

        cargarNotificacionesPendientes();

        const socketConnection = io('http://localhost:3001');
        setSocket(socketConnection);

        socketConnection.on('connect', () => {
            console.log('✅ Conectado a notificaciones en tiempo real');
        });

        socketConnection.on('nuevos-hechos', (data) => {
            console.log('🔔 Nuevos hechos recibidos:', data);
            
            // Los hechos nuevos que llegan por socket siempre se muestran
            // (no se filtran por localStorage porque son nuevos)
            const nuevosHechos = data.hechos;
            console.log('📊 Cantidad de hechos nuevos:', nuevosHechos.length);
            
            if (nuevosHechos.length === 0) {
                console.log('ℹ️ No hay hechos nuevos');
                return;
            }
            
            // Filtrar hechos que no sean duplicados por nro_imagen_sumario o id_allanamiento
            setNotificaciones(currentNotifs => {
                // Obtener valores ya existentes en las notificaciones actuales
                const existingSumarios = new Set();
                const existingAllanamientos = new Set();
                
                currentNotifs.forEach(notif => {
                    const props = notif.hecho?.properties;
                    if (props?.nro_imagen_sumario) {
                        existingSumarios.add(props.nro_imagen_sumario);
                    }
                    if (props?.id_allanamiento) {
                        existingAllanamientos.add(props.id_allanamiento);
                    }
                });
                
                // Filtrar hechos nuevos que no sean duplicados
                const hechosFiltrados = nuevosHechos.filter(hecho => {
                    const props = hecho.properties;
                    const sumario = props?.nro_imagen_sumario;
                    const allanamiento = props?.id_allanamiento;
                    
                    // Si tiene nro_imagen_sumario y ya existe, filtrar
                    if (sumario && existingSumarios.has(sumario)) {
                        console.log(`🚫 Hecho filtrado por sumario duplicado: ${sumario}`);
                        return false;
                    }
                    
                    // Si tiene id_allanamiento y ya existe, filtrar
                    if (allanamiento && existingAllanamientos.has(allanamiento)) {
                        console.log(`🚫 Hecho filtrado por allanamiento duplicado: ${allanamiento}`);
                        return false;
                    }
                    
                    return true;
                });
                
                console.log('✅ Hechos después de filtrar duplicados:', hechosFiltrados.length);
                
                if (hechosFiltrados.length === 0) {
                    console.log('ℹ️ Todos los hechos nuevos eran duplicados');
                    return currentNotifs;
                }
                
                // Crear notificaciones para los hechos filtrados
                const nuevasNotificaciones = hechosFiltrados.map((hecho, index) => ({
                    id: hecho.properties?.id || Date.now() + index,
                    hecho: hecho,
                    timestamp: new Date(),
                    leida: false
                }));
                
                console.log('✅ Notificaciones creadas:', nuevasNotificaciones.length);
                console.log('📝 IDs de notificaciones:', nuevasNotificaciones.map(n => n.id));
                
                const combined = [...nuevasNotificaciones, ...currentNotifs].slice(0, 50);
                console.log('📦 Total notificaciones después de agregar:', combined.length);
                
                // Reproducir sonido si hay notificaciones nuevas
                if (nuevasNotificaciones.length > 0 && 'Notification' in window) {
                    try {
                        new Notification('🔔 Nuevos Hechos', {
                            body: `${nuevasNotificaciones.length} nuevo(s) hecho(s) registrado(s)`,
                            icon: '/notification-icon.png',
                            tag: 'nuevos-hechos'
                        });
                    } catch (e) {
                        console.log('Notificación no disponible');
                    }
                }
                
                return combined;
            });
        });

        socketConnection.on('disconnect', () => {
            console.log('❌ Desconectado de notificaciones');
        });

        return () => {
            socketConnection.disconnect();
        };
    }, []);

    // Limpiar puntos temporales al desmontar
    useEffect(() => {
        return () => {
            if (pointManagerRef.current) {
                pointManagerRef.current.limpiarTodos();
            }
        };
    }, []);

    // Solicitar permisos para notificaciones del navegador
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        fetch('http://localhost:3001/api/mapa/elementos-sustraidos')
            .then(res => res.json())
            .then(data => setElementosSustraidos(data))
            .catch(err => console.error('Error cargando elementos sustraídos:', err));
    }, []);

    // Cargar modus operandi cuando cambia el delito
    useEffect(() => {
        if (filtroDelito) {
            fetch(`http://localhost:3001/api/mapa/modus-operandi/${encodeURIComponent(filtroDelito)}`)
                .then(res => res.json())
                .then(data => {
                    // Filtrar #OTROS
                    const modalidadesFiltradas = data.filter(m => m !== '#OTROS');
                    setModusOperandi(modalidadesFiltradas);
                    // Resetear filtro de modus si el delito no tiene modus disponibles
                    if (modalidadesFiltradas.length === 0) {
                        setFiltroModus('');
                    }
                })
                .catch(err => console.error('Error cargando modus operandi:', err));
        } else {
            setModusOperandi([]);
            setFiltroModus('');
        }
    }, [filtroDelito]);

    // Escuchar mensajes de la ventana popup de agregar hecho
    useEffect(() => {
        const handleMessage = (event) => {
            // Verificar que el mensaje viene de la misma origen
            if (event.origin !== window.location.origin) return;

            if (event.data.type === 'HECHO_AGREGADO') {
                console.log('✅ Hecho agregado exitosamente:', event.data.data);

                // Recargar registros para mostrar el nuevo hecho
                if (filtroComisaria && filtroComisaria.length > 0) {
                    cargarRegistros();
                }

                // Cerrar la ventana popup si aún está abierta
                if (ventanaAgregarHecho && !ventanaAgregarHecho.closed) {
                    ventanaAgregarHecho.close();
                }
                setVentanaAgregarHecho(null);

                // Mostrar notificación de éxito
                alert('✅ Hecho registrado exitosamente en el mapa');
            }
        };

        window.addEventListener('message', handleMessage);

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, [filtroComisaria, ventanaAgregarHecho]);

    // Funciones para notificaciones
    const centrarEnHecho = (hecho, tipo = 'notificacion') => {
        if (!hecho || !hecho.geometry || !hecho.geometry.coordinates) {
            console.error('Hecho sin coordenadas válidas:', hecho);
            return;
        }

        const [lng, lat] = hecho.geometry.coordinates;
        
        console.log(`📍 Centrando en hecho ${hecho.properties?.id} - Lat: ${lat}, Lng: ${lng}`);
        
        // Obtener referencia del mapa
        const mapInstance = maRef; // maRef es la instancia real de Leaflet
        
        if (!mapInstance || !mapInstance.setView) {
            console.error('❌ Mapa no disponible:', { mapInstance });
            return;
        }

        const id_hecho = hecho.properties?.id || hecho.id;

        // SIEMPRE agregar punto temporal visible
        // (No depende de comisaría seleccionada)
        
        // Inicializar manager si no existe
        if (!pointManagerRef.current) {
            console.log('🔧 Inicializando TemporaryPointManager...');
            pointManagerRef.current = new TemporaryPointManager(mapInstance);
        }

        // Agregar punto temporal que desaparece en 1 minuto
        console.log(`✨ Agregando punto temporal para hecho ${id_hecho} con tipo '${tipo}'`);
        pointManagerRef.current.agregarPunto(
            id_hecho,
            lat,
            lng,
            hecho.properties,
            60000, // 1 minuto
            tipo // tipo de punto
        );
        
        // Centrar el mapa
        mapInstance.setView([lat, lng], 18);
        console.log('✅ Mapa centrado');
    };

    const buscarYCentrarHecho = () => {
        if (!busquedaHecho.trim()) {
            alert('Por favor ingresa un número de sumario o allanamiento');
            return;
        }

        // Limpiar puntos temporales anteriores antes de buscar
        if (pointManagerRef.current) {
            console.log('🧹 Limpiando puntos temporales anteriores');
            pointManagerRef.current.limpiarTodos();
        }

        const termino = busquedaHecho.trim();
        console.log('🔍 Buscando:', termino);
        console.log('📊 Registros disponibles:', registros.features.length);

        // Mostrar algunos ejemplos de valores
        if (registros.features.length > 0) {
            console.log('📋 Ejemplos de registros:');
            registros.features.slice(0, 3).forEach((f, i) => {
                console.log(`  ${i+1}. sumario: "${f.properties?.sumario}", allanamiento: "${f.properties?.allanamiento}"`);
            });
        }

        const hechoEncontrado = registros.features.find(feature => {
            const props = feature.properties;
            const sumario = props?.sumario?.toString();
            const allanamiento = props?.allanamiento?.toString();
            const encontrado = sumario === termino || allanamiento === termino;
            if (encontrado) {
                console.log('✅ Encontrado:', { sumario, allanamiento, termino });
            }
            return encontrado;
        });

        if (hechoEncontrado) {
            centrarEnHecho(hechoEncontrado, 'busqueda');
            setBusquedaHecho(''); // Limpiar el input después de buscar
        } else {
            console.log('❌ No encontrado. Valores buscados:', termino);
            alert(`No se encontró ningún hecho con sumario o allanamiento: ${busquedaHecho}`);
        }
    };

    const marcarNotificacionLeida = (id_hecho) => {
        // Buscar la notificación por id_hecho
        setNotificaciones(prev => 
            prev.map(notif => 
                (notif.hecho?.properties?.id === id_hecho || notif.id === id_hecho) 
                    ? { ...notif, leida: true } 
                    : notif
            )
        );

        // Guardar en BD
        if (id_hecho) {
            fetch('http://localhost:3001/api/registros/marcar-notificacion-leida', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    id_hecho: id_hecho,
                    usuario: 'usuario_actual'
                })
            }).catch(err => console.error('Error marcando como leído:', err));

            // Remover punto temporal si existe
            if (pointManagerRef.current) {
                pointManagerRef.current.removerPunto(id_hecho);
            }
        }
    };

    const marcarTodasNotificacionesLeidas = () => {
        setNotificaciones(prev => prev.map(notif => ({ ...notif, leida: true })));

        // Enviar petición al backend para marcar todas como leídas
        fetch('http://localhost:3001/api/registros/marcar-todas-notificaciones-leidas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario: 'usuario_actual' })
        }).catch(err => console.error('Error marcando todas como leídas:', err));
    };

    const limpiarNotificaciones = () => {
        setNotificaciones([]);
    };

    const notificacionesNoLeidas = notificaciones.filter(n => !n.leida).length;

    // Cargar registros con coordenadas solo si hay filtros activos
    useEffect(() => {
        // Solo cargar si hay una comisaría seleccionada (individual o "todas"), pero NO si es "todas las regionales" y "todas las comisarias"
        if (filtroComisaria && filtroComisaria.length > 0) {
            cargarRegistros();
        } else if (!filtroComisaria) {
            // Si no hay comisaría seleccionada, vaciar registros
            setRegistros({ type: 'FeatureCollection', features: [] });
        }
    }, [filtroComisaria, filtroDelito, filtroModus, fechaDesde, fechaHasta, incluirEstafas]);

    const cargarRegistros = async () => {
        // Validación: Solo exigir delito Y modalidad cuando se selecciona "Todas las regionales"
        const seleccionoTodasLasRegionales = filtroRegional === 'todas';
        const noSeleccionoComisaria = !filtroComisaria || filtroComisaria.length === 0;
        
        if (seleccionoTodasLasRegionales && noSeleccionoComisaria) {
            // Verificar que tenga delito Y modalidad seleccionados
            if (!filtroDelito || filtroDelito === '') {
                alert('⚠️ Debes seleccionar un DELITO específico al buscar por "Todas las regionales".');
                return;
            }
            if (!filtroModus || filtroModus === '') {
                alert('⚠️ Debes seleccionar una MODALIDAD específica al buscar por "Todas las regionales".');
                return;
            }
        }
        
        setLoading(true);
        try {
            const params = new URLSearchParams();
            
            // Si hay comisaría específica seleccionada
            if (filtroComisaria && filtroComisaria.length > 0) {
                filtroComisaria.forEach(id => params.append('id_comisaria', id));
            }
            // Si solo hay regional seleccionada (y comisaría es vacío)
            else if (filtroRegional && filtroRegional !== '' && filtroRegional !== 'todas') {
                params.append('id_regional', filtroRegional);
            }
            // Si es 'todas' las regionales, no enviamos filtro
            
            if (filtroDelito) params.append('delito', filtroDelito);
            if (filtroModus) params.append('modus_operandi', filtroModus);
            if (filtroElementoSustraido) params.append('elemento_sustraido', filtroElementoSustraido);
            if (fechaDesde) params.append('fecha_desde', fechaDesde);
            if (fechaHasta) params.append('fecha_hasta', fechaHasta);

            const response = await fetch(`http://localhost:3001/api/mapa/registros?${params}`);
            const data = await response.json();
            
            // Filtrar estafas si es necesario
            const featuresFiltradas = !incluirEstafas 
                ? data.features.filter(feature => {
                    const delito = (feature.properties.delito || '').toUpperCase();
                    return !delito.includes('ESTAFA') || (feature.properties.modus_operandi === 'CUENTO_DEL_TIO');
                })
                : data.features;
            
            // ========== DETECTAR HECHOS NUEVOS ==========
            const denuncia_ids = new Set(featuresFiltradas.map(f => f.properties.numero_denuncia));
            
            // Solo detectar nuevos si ya tenemos datos anteriores (no en la primer carga)
            if (hechosAnterior.size > 0) {
                const hechosNuevos = featuresFiltradas.filter(feature => 
                    !hechosAnterior.has(feature.properties.numero_denuncia)
                );

                // Si hay hechos nuevos, agregarlos a notificaciones
                if (hechosNuevos.length > 0) {
                    const nuevasNotificaciones = hechosNuevos.map((hecho, index) => ({
                        id: Date.now() + index,
                        hecho: hecho,
                        timestamp: new Date(),
                        leida: false
                    }));
                    
                    setNotificaciones(prev => [...nuevasNotificaciones, ...prev].slice(0, 50));
                }
            }

            // Actualizar lista de hechos anteriores
            setHechosAnterior(denuncia_ids);
            setRegistros({ ...data, features: featuresFiltradas });
        } catch (error) {
            console.error('Error cargando registros:', error);
            setRegistros({ type: 'FeatureCollection', features: [] });
        } finally {
            setLoading(false);
        }
    };

    // Exportar mapa al informe
    const exportarMapaAInforme = async () => {
        if (registros.features.length === 0) {
            alert('⚠️ No hay datos en el mapa. Realiza una búsqueda primero.');
            return;
        }

        // Obtener registros filtrados visualmente
        const registrosFiltrados = usarFiltrosVisuales && hayFiltrosVisualesActivos
            ? registros.features.filter(feature => {
                const props = feature.properties;
                const esclarecido = props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE';
                return debeMostrarMarcador(props.delito, props.modus_operandi, esclarecido);
            })
            : registros.features;

        // Preparar lista de hechos para el modal
        const getNombreDelito = (delito) => {
            if (!delito) return '';
            const match = delito.match(/^\d+-(.+)$/);
            return match ? match[1] : delito;
        };

        const hechosPreparados = registrosFiltrados.map(feature => {
            const props = feature.properties;
            const delitoNombre = getNombreDelito(props.delito);
            const modalidad = props.modus_operandi || 'SIN ESPECIFICAR';
            
            // Determinar forma y si es tentativa
            const esTentativa = delitoNombre.includes('TENTATIVA');
            const esRoboAgravado = delitoNombre.includes('ROBO_AGRAVADO');
            const esRobo = delitoNombre.includes('ROBO') && !esRoboAgravado;
            const esHurto = delitoNombre.includes('HURTO');
            
            let configKey = '';
            if (esHurto) configKey = 'HURTO';
            else if (esRobo) configKey = 'ROBO';
            else if (esRoboAgravado) configKey = 'ROBO_AGRAVADO';
            
            const config = DELITOS_CONFIG[configKey];
            const color = config?.modalidades[modalidad] || '#666';
            const forma = config?.forma || 'circle';
            
            // Determinar color del círculo exterior
            // PRIORIDAD 1: resuelto_por (si contiene FALTAN_DATOS)
            // PRIORIDAD 2: hecho_resuelto (SI o PARCIALMENTE)
            let colorCirculo = null;
            if (props.resuelto_por && (props.resuelto_por.includes('FALTAN_DATOS') || props.resuelto_por.includes('09-FALTAN_DATOS'))) {
                colorCirculo = '#2196F3'; // Azul
            } else if (props.resuelto === 'SI') {
                colorCirculo = '#4CAF50'; // Verde
            } else if (props.resuelto === 'PARCIALMENTE') {
                colorCirculo = '#FFA726'; // Naranja
            }
            
            return {
                id: props.id,
                numeroDenuncia: props.sumario || props.allanamiento || 'S/N',
                delito: delitoNombre.replace(/_/g, ' '),
                modalidad: modalidad.replace(/_/g, ' '),
                fecha: props.fecha ||  'Sin fecha',
                forma,
                color,
                colorCirculo,
                esTentativa,
                // Datos originales para reconstruir estadísticas
                _delitoOriginal: props.delito,
                _modalidadOriginal: props.modus_operandi,
                _resuelto: props.resuelto,
                _resuelto_por: props.resuelto_por
            };
        });

        // Guardar datos para cuando se confirme
        setHechosParaModal(hechosPreparados);
        setMostrarModalHechos(true);
    };

    // Función que se ejecuta al confirmar selección de hechos
    const confirmarExportacionHechos = (hechosSeleccionados) => {
        // Calcular estadísticas solo con los hechos seleccionados
        const estadisticasAgrupadas = [];
        let totalGeneral = 0;
        let totalEsclarecidos = 0;
        let esclarecidosSi = 0;
        let esclarecidosParcialmente = 0;
        let faltanDatos = 0;

        const getNombreDelito = (delito) => {
            if (!delito) return '';
            const match = delito.match(/^\d+-(.+)$/);
            return match ? match[1] : delito;
        };

        // Agrupar por categoría principal
        const categorias = {
            'HURTOS': { registros: [], modalidades: new Map(), esclarecidos: 0 },
            'ROBOS': { registros: [], modalidades: new Map(), esclarecidos: 0 },
            'ROBOS_AGRAVADOS': { registros: [], modalidades: new Map(), esclarecidos: 0 },
            'TENTATIVAS_HURTO': { registros: [], modalidades: new Map(), esclarecidos: 0 },
            'TENTATIVAS_ROBO': { registros: [], modalidades: new Map(), esclarecidos: 0 },
            'TENTATIVAS_ROBO_AGRAVADO': { registros: [], modalidades: new Map(), esclarecidos: 0 }
        };

        hechosSeleccionados.forEach(hecho => {
            const delito = getNombreDelito(hecho._delitoOriginal);
            const modus = hecho._modalidadOriginal;
            const esclarecido = hecho._resuelto === 'SI' || hecho._resuelto === 'PARCIALMENTE';

            // Determinar categoría
            let categoria = null;
            if (delito.includes('TENTATIVA') && delito.includes('ROBO_AGRAVADO')) {
                categoria = 'TENTATIVAS_ROBO_AGRAVADO';
            } else if (delito.includes('TENTATIVA') && delito.includes('ROBO')) {
                categoria = 'TENTATIVAS_ROBO';
            } else if (delito.includes('TENTATIVA') && delito.includes('HURTO')) {
                categoria = 'TENTATIVAS_HURTO';
            } else if (delito.includes('ROBO_AGRAVADO')) {
                categoria = 'ROBOS_AGRAVADOS';
            } else if (delito.includes('ROBO')) {
                categoria = 'ROBOS';
            } else if (delito.includes('HURTO')) {
                categoria = 'HURTOS';
            }

            if (categoria && categorias[categoria]) {
                categorias[categoria].registros.push(hecho);
                
                // Contar por modalidad
                if (modus) {
                    const count = categorias[categoria].modalidades.get(modus) || 0;
                    categorias[categoria].modalidades.set(modus, count + 1);
                }

                // Contar esclarecidos
                if (esclarecido) {
                    categorias[categoria].esclarecidos++;
                    if (hecho._resuelto === 'SI') esclarecidosSi++;
                    else if (hecho._resuelto === 'PARCIALMENTE') esclarecidosParcialmente++;
                    totalEsclarecidos++;
                }
                
                // Contar FALTAN_DATOS
                if (hecho._resuelto_por && (hecho._resuelto_por.includes('FALTAN_DATOS') || hecho._resuelto_por.includes('09-FALTAN_DATOS'))) {
                    faltanDatos++;
                }
            }
        });

        // Construir estadísticas agrupadas
        Object.entries(categorias).forEach(([catKey, catData]) => {
            if (catData.registros.length > 0) {
                let configKey = '';
                if (catKey === 'HURTOS' || catKey === 'TENTATIVAS_HURTO') configKey = 'HURTO';
                else if (catKey === 'ROBOS' || catKey === 'TENTATIVAS_ROBO') configKey = 'ROBO';
                else if (catKey === 'ROBOS_AGRAVADOS' || catKey === 'TENTATIVAS_ROBO_AGRAVADO') configKey = 'ROBO_AGRAVADO';
                
                const config = DELITOS_CONFIG[configKey];
                
                let nombreDelito = '';
                if (catKey === 'HURTOS') nombreDelito = 'HURTOS';
                else if (catKey === 'ROBOS') nombreDelito = 'ROBOS';
                else if (catKey === 'ROBOS_AGRAVADOS') nombreDelito = 'ROBOS AGRAVADOS';
                else if (catKey === 'TENTATIVAS_HURTO') nombreDelito = 'TENTATIVAS DE HURTO';
                else if (catKey === 'TENTATIVAS_ROBO') nombreDelito = 'TENTATIVAS DE ROBO';
                else if (catKey === 'TENTATIVAS_ROBO_AGRAVADO') nombreDelito = 'TENTATIVAS DE ROBO AGRAVADO';
                
                const grupoDelito = {
                    tipo: 'grupo',
                    nombre: nombreDelito,
                    modalidades: [],
                    subtotal: 0
                };
                
                if (catData.modalidades.size > 0) {
                    catData.modalidades.forEach((cantidad, modalidad) => {
                        const color = config?.modalidades[modalidad] || '#666';
                        const forma = config?.forma || 'circle';
                        const esTentativa = catKey.includes('TENTATIVAS');
                        
                        grupoDelito.modalidades.push({
                            label: modalidad.replace(/_/g, ' '),
                            cantidad,
                            color,
                            forma,
                            esTentativa
                        });
                        
                        grupoDelito.subtotal += cantidad;
                        totalGeneral += cantidad;
                    });
                }
                
                estadisticasAgrupadas.push(grupoDelito);
            }
        });
        
        // Agregar esclarecidos
        if (esclarecidosSi > 0) {
            estadisticasAgrupadas.push({
                tipo: 'esclarecido',
                tipoEsclarecido: 'SI',
                color: '#4CAF50',
                cantidad: esclarecidosSi
            });
        }
        
        if (esclarecidosParcialmente > 0) {
            estadisticasAgrupadas.push({
                tipo: 'esclarecido',
                tipoEsclarecido: 'PARCIALMENTE',
                color: '#FFA726',
                cantidad: esclarecidosParcialmente
            });
        }
        
        if (faltanDatos > 0) {
            estadisticasAgrupadas.push({
                tipo: 'esclarecido',
                tipoEsclarecido: 'FALTAN_DATOS',
                color: '#2196F3',
                cantidad: faltanDatos
            });
        }

        // Crear descripción
        let descripcion = `Mapa generado el ${new Date().toLocaleDateString('es-AR')}\n`;
        descripcion += `Período: ${fechaDesde} a ${fechaHasta}\n`;
        descripcion += `Total de hechos seleccionados: ${hechosSeleccionados.length}\n`;
        
        if (filtroRegional) descripcion += `Regional: ${regionales.find(r => r.id_regional == filtroRegional)?.nombre_regional || filtroRegional}\n`;
        if (filtroComisaria && filtroComisaria.length > 0) {
            const nombresComisarias = filtroComisaria.map(id => comisarias.find(c => c.id == id)?.nombre || id).join(', ');
            descripcion += `Comisarías: ${nombresComisarias}\n`;
        }

        agregarElemento({
            tipo: 'mapa',
            titulo: `Mapa Delictual`,
            imagenUrl: null,
            descripcion: descripcion.trim(),
            estadisticasAgrupadas,
            totalGeneral,
            totalEsclarecidos,
            esclarecidosSi,
            esclarecidosParcialmente
        });

        setMostrarModalHechos(false);
        alert('✅ Información del mapa agregada al informe.\n\n💡 Tip: Andá al informe y pegá tu captura (Ctrl+V) en el espacio del mapa.');
    };

    // Actualizar coordenadas de un punto
    const actualizarCoordenadas = async (id, nuevaLat, nuevaLng) => {
        try {
            const response = await fetch('http://localhost:3001/api/mapa/actualizar-coordenadas', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id,
                    coord_x: nuevaLng,
                    coord_y: nuevaLat
                })
            });

            const data = await response.json();
            if (data.success) {
                // Recargar puntos para reflejar el cambio
                await cargarRegistros();
                return true;
            } else {
                console.error('Error actualizando coordenadas:', data.error);
                return false;
            }
        } catch (error) {
            console.error('Error actualizando coordenadas:', error);
            return false;
        }
    };

    // Calcular bounds para centrar el mapa
    const bounds = registros.features.length > 0
        ? registros.features.map(f => [f.geometry.coordinates[1], f.geometry.coordinates[0]])
        : null;

    // Preparar puntos para heatmap
    const heatmapPoints = registros.features.map(f => [
        f.geometry.coordinates[1], // lat
        f.geometry.coordinates[0]  // lng
    ]);

    // ========== FUNCIÓN PARA DETERMINAR SI UN MARCADOR DEBE MOSTRARSE ==========
    const debeMostrarMarcador = (delito, modalidad, esclarecido) => {
        // Si NO se están usando filtros visuales, mostrar todos
        if (!usarFiltrosVisuales) return true;
        
        // Si no hay delito, no mostrar
        if (!delito) return false;
        
        // Normalizar
        const delitoUpper = delito.toUpperCase().trim().replace(/\s+/g, '_');
        const modalidadUpper = (modalidad || '').toUpperCase().trim();
        
        // Detectar tipo de delito
        const esTentativa = delitoUpper.includes('TENTATIVA');
        const esRoboAgravado = delitoUpper.includes('ROBO_AGRAVADO');
        const esRobo = delitoUpper.includes('ROBO') && !esRoboAgravado;
        const esHurto = delitoUpper.includes('HURTO');
        const esEstafa = delitoUpper.includes('ESTAFA');

        // Filtro especial para estafas
        if (esEstafa) {
            if (!incluirEstafas && modalidadUpper !== 'CUENTO_DEL_TIO') return false;
            return true;
        }

        // Si no es ninguna categoría reconocida, no mostrar
        if (!esHurto && !esRobo && !esRoboAgravado) return false;

        // PASO 1: Verificar categoría principal - debe estar ACTIVADA para mostrar
        // O si tiene un filtro de esclarecidos activo
        let cumpleCategoriaPrincipal = false;
        
        // Tentativas tienen filtros separados
        if (esTentativa) {
            if (esHurto && (filtrosVisuales.tentativasHurto || filtrosVisuales.esclarecidosTentativasHurto)) cumpleCategoriaPrincipal = true;
            if (esRobo && (filtrosVisuales.tentativasRobo || filtrosVisuales.esclarecidosTentativasRobo)) cumpleCategoriaPrincipal = true;
            if (esRoboAgravado && (filtrosVisuales.tentativasRoboAgravado || filtrosVisuales.esclarecidosTentativasRoboAgravado)) cumpleCategoriaPrincipal = true;
        } else {
            // No tentativas - filtros normales
            if (esHurto && (filtrosVisuales.hurtos || filtrosVisuales.esclarecidosHurtos)) cumpleCategoriaPrincipal = true;
            if (esRobo && (filtrosVisuales.robos || filtrosVisuales.esclarecidosRobos)) cumpleCategoriaPrincipal = true;
            if (esRoboAgravado && (filtrosVisuales.robosAgravados || filtrosVisuales.esclarecidosRobosAgravados)) cumpleCategoriaPrincipal = true;
        }
        
        // Si la categoría principal no está activada, no mostrar
        if (!cumpleCategoriaPrincipal) return false;

        // PASO 2: Verificar filtro de ESCLARECIDOS
        // Si el checkbox de esclarecidos ESTÁ tildado, solo mostrar los que SÍ están esclarecidos
        if (esTentativa && esHurto && filtrosVisuales.esclarecidosTentativasHurto) {
            if (!esclarecido) return false;
        }
        if (esTentativa && esRobo && filtrosVisuales.esclarecidosTentativasRobo) {
            if (!esclarecido) return false;
        }
        if (esTentativa && esRoboAgravado && filtrosVisuales.esclarecidosTentativasRoboAgravado) {
            if (!esclarecido) return false;
        }
        if (!esTentativa && esHurto && filtrosVisuales.esclarecidosHurtos) {
            if (!esclarecido) return false;
        }
        if (!esTentativa && esRobo && filtrosVisuales.esclarecidosRobos) {
            if (!esclarecido) return false;
        }
        if (!esTentativa && esRoboAgravado && filtrosVisuales.esclarecidosRobosAgravados) {
            if (!esclarecido) return false;
        }

        // PASO 3: Filtro por modalidad específica
        let modalidadesFiltro = null;
        if (esTentativa) {
            if (esRoboAgravado) modalidadesFiltro = filtrosVisuales.modalidadesTentativasRoboAgravado;
            else if (esRobo) modalidadesFiltro = filtrosVisuales.modalidadesTentativasRobo;
            else if (esHurto) modalidadesFiltro = filtrosVisuales.modalidadesTentativasHurto;
        } else {
            if (esRoboAgravado) modalidadesFiltro = filtrosVisuales.modalidadesRoboAgravado;
            else if (esRobo) modalidadesFiltro = filtrosVisuales.modalidadesRobo;
            else if (esHurto) modalidadesFiltro = filtrosVisuales.modalidadesHurto;
        }

        if (modalidadesFiltro && modalidadUpper) {
            // Verificar si HAY ALGUNA modalidad activa en este grupo
            const hayModalidadesActivas = Object.values(modalidadesFiltro).some(val => val === true);
            
            // Si NO hay ninguna modalidad activa, mostrar TODO el grupo
            if (!hayModalidadesActivas) {
                return true;
            }
            
            // Si HAY modalidades activas, solo mostrar las que están tildadas
            let modalidadEncontrada = null;
            for (const modalidadKey of Object.keys(modalidadesFiltro)) {
                const keyNorm = modalidadKey.toUpperCase().replace(/\s+/g, '_');
                const modNorm = modalidadUpper.replace(/\s+/g, '_');
                if (modNorm.includes(keyNorm) || keyNorm.includes(modNorm)) {
                    modalidadEncontrada = modalidadKey;
                    break;
                }
            }
            
            // Si encontramos la modalidad, solo mostrar si está activa
            if (modalidadEncontrada) {
                return modalidadesFiltro[modalidadEncontrada];
            }
        }

        return true;
    };

    // ========== FUNCIÓN PARA OBTENER ICONO PERSONALIZADO ==========
    const obtenerIconoMarcador = (delito, modalidad, esclarecido, resueltoPor) => {
        // Si NO se están usando filtros visuales, retornar null (usar íconos por defecto)
        if (!usarFiltrosVisuales) return null;
        
        if (!delito) return null;
        
        const delitoUpper = delito.toUpperCase().trim().replace(/\s+/g, '_');
        const modalidadUpper = (modalidad || '').toUpperCase().trim();
        const esTentativa = delitoUpper.includes('TENTATIVA');
        const esRoboAgravado = delitoUpper.includes('ROBO_AGRAVADO');
        const esRobo = delitoUpper.includes('ROBO') && !esRoboAgravado;
        const esHurto = delitoUpper.includes('HURTO');

        let categoria = null;
        let modalidadEncontrada = null;

        // Determinar categoría y buscar modalidad con mejor matching
        if (esRoboAgravado) {
            categoria = 'ROBO_AGRAVADO';
            for (const modalidadKey of Object.keys(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades)) {
                const keyNorm = modalidadKey.toUpperCase().replace(/\s+/g, '_');
                const modNorm = modalidadUpper.replace(/\s+/g, '_');
                if (modNorm.includes(keyNorm) || keyNorm.includes(modNorm)) {
                    modalidadEncontrada = modalidadKey;
                    break;
                }
            }
        } else if (esRobo) {
            categoria = 'ROBO';
            for (const modalidadKey of Object.keys(DELITOS_CONFIG.ROBO.modalidades)) {
                const keyNorm = modalidadKey.toUpperCase().replace(/\s+/g, '_');
                const modNorm = modalidadUpper.replace(/\s+/g, '_');
                if (modNorm.includes(keyNorm) || keyNorm.includes(modNorm)) {
                    modalidadEncontrada = modalidadKey;
                    break;
                }
            }
        } else if (esHurto) {
            categoria = 'HURTO';
            for (const modalidadKey of Object.keys(DELITOS_CONFIG.HURTO.modalidades)) {
                const keyNorm = modalidadKey.toUpperCase().replace(/\s+/g, '_');
                const modNorm = modalidadUpper.replace(/\s+/g, '_');
                if (modNorm.includes(keyNorm) || keyNorm.includes(modNorm)) {
                    modalidadEncontrada = modalidadKey;
                    break;
                }
            }
        }

        if (!categoria || !modalidadEncontrada) {
            // Icono por defecto si no encuentra
            return null;
        }

        const iconUrl = crearIconoSVG(categoria, modalidadEncontrada, esTentativa, esclarecido, resueltoPor);
        
        return L.icon({
            iconUrl,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -16]
        });
    };

    // Centro por defecto (Tucumán)
    const defaultCenter = [-26.8083, -65.2176];

    // Calcular registros visibles después de aplicar filtros visuales
    const registrosVisibles = registros.features.filter(feature => {
        const props = feature.properties;
        const esclarecido = props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE';
        return debeMostrarMarcador(props.delito, props.modus_operandi, esclarecido);
    });

    // ========== COMPONENTE DE NOTIFICACIONES ==========
    const ComponenteNotificaciones = () => {
        return (
        <div className="notificaciones-container">
            <button 
                className={`btn-notificaciones ${notificacionesNoLeidas > 0 ? 'tiene-notificaciones' : ''}`}
                onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
                title="Notificaciones de nuevos hechos"
            >
                🔔
                {notificacionesNoLeidas > 0 && (
                    <span className="contador-notificaciones">{notificacionesNoLeidas}</span>
                )}
            </button>
            
            <button 
                className="btn-reload-notificaciones"
                onClick={async () => {
                    try {
                        console.log('🔄 Ejecutando notificaciones.js...');
                        const response = await fetch('http://localhost:3001/api/registros/ejecutar-notificaciones', {
                            method: 'POST'
                        });
                        const result = await response.json();
                        console.log('✅ Resultado:', result);
                    } catch (error) {
                        console.error('❌ Error ejecutando notificaciones:', error);
                        alert('Error ejecutando notificaciones');
                    }
                }}
                title="Ejecutar búsqueda de nuevos hechos"
            >
                🔄
            </button>
            
            {mostrarNotificaciones && (
                <div className="panel-notificaciones">
                    <div className="panel-notificaciones-header">
                        <h3>Notificaciones</h3>
                        <button 
                            className="btn-marcar-todas-leidas"
                            onClick={marcarTodasNotificacionesLeidas}
                            title="Marcar todas como leídas"
                        >
                            ✓✓
                        </button>
                        <button 
                            className="btn-limpiar-notificaciones"
                            onClick={limpiarNotificaciones}
                            title="Limpiar todas las notificaciones"
                        >
                            🗑️
                        </button>
                    </div>
                    <div className="lista-notificaciones">
                        {notificaciones.length === 0 ? (
                            <div className="sin-notificaciones">
                                No hay notificaciones nuevas
                            </div>
                        ) : (
                            notificaciones.map(notif => (
                                <div 
                                    key={notif.id} 
                                    className={`item-notificacion ${notif.leida ? 'leida' : 'no-leida'}`}
                                >
                                    <div 
                                        className="notificacion-clickeable"
                                        onClick={() => centrarEnHecho(notif.hecho)}
                                        style={{ cursor: 'pointer', flex: 1 }}
                                    >
                              
                                        <div className="notificacion-contenido">
                                            <div className="notificacion-titulo">
                                                <strong>{notif.hecho.properties.delito_cometido || 'SIN ESPECIFICAR'}</strong>
                                            </div>
                                            <div className="notificacion-modalidad">
                                                {notif.hecho.properties.modus_operandi || 'SIN MODALIDAD'}
                                            </div>
                                            <div className="notificacion-detalles">
                                                <strong>Nº:</strong> {notif.hecho.properties.nro_imagen_sumario || 'S/N'} 
                                                <strong> | Fecha:</strong> {notif.hecho.properties.fecha_delito}
                                            </div>
                                            <div className="notificacion-tiempo">
                                                {notif.hecho.properties.fecha_registro ? new Date(notif.hecho.properties.fecha_registro).toLocaleString('es-AR') : 'Sin fecha'}
                                            </div>
                                        </div>
                                    </div>
                                    {!notif.leida && (
                                        <button 
                                            className="btn-marcar-leida"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                marcarNotificacionLeida(notif.hecho?.properties?.id || notif.id);
                                            }}
                                            title="Marcar como leída"
                                        >
                                            ✓
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
        );
    };

    return (
        <div className="mapa-delitos-container">
            <div className="mapa-header">
                <h1>Mapa Delictual</h1>
                <ComponenteNotificaciones />
                <div className="mapa-stats">
                    <div className="buscador-hecho">
                        <input
                            type="text"
                            placeholder="Buscar"
                            value={busquedaHecho}
                            onChange={(e) => setBusquedaHecho(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && buscarYCentrarHecho()}
                            className="input-busqueda-hecho"
                        />
                        <button 
                            className="btn-buscar-hecho"
                            onClick={buscarYCentrarHecho}
                            title="Buscar y centrar en el mapa"
                        >
                            🔍
                        </button>
                    </div>
                    <span className="stat-badge">
                        📍 {registrosVisibles.length} registros
                    </span>
                    <div className="vista-toggle">
                        <button 
                            className={vistaHeatmap ? 'active' : ''} 
                            onClick={() => setVistaHeatmap(true)}
                            title="Mapa de calor"
                        >
                            🔥 Heatmap
                        </button>
                        <button 
                            className={!vistaHeatmap ? 'active' : ''} 
                            onClick={() => setVistaHeatmap(false)}
                            title="Puntos individuales"
                        >
                            📍 Puntos
                        </button>
                        <button 
                            className={mostrarJurisdicciones ? 'active' : ''} 
                            onClick={() => setMostrarJurisdicciones(!mostrarJurisdicciones)}
                            title="Mostrar/Ocultar jurisdicciones"
                        >
                            🗺️ Jurisdicciones
                        </button>
                        {mostrarJurisdicciones && (
                            <label className="checkbox-jurisdicciones">
                                <input 
                                    type="checkbox" 
                                    checked={mostrarIconosComisarias} 
                                    onChange={(e) => setMostrarIconosComisarias(e.target.checked)} 
                                />
                                <span>Iconos</span>
                            </label>
                        )}
                        <button 
                            className={mostrarTrailersGaritas ? 'active' : ''} 
                            onClick={() => setMostrarTrailersGaritas(!mostrarTrailersGaritas)}
                            title="Mostrar/Ocultar trailers y garitas policiales"
                        >
                            🚚 Trailers/Garitas
                        </button>
                        <button 
                            className={panelVisualAbierto ? 'active' : ''} 
                            onClick={() => setPanelVisualAbierto(!panelVisualAbierto)}
                            title="Panel de control visual de delitos"
                        >
                            ✏️ Filtros
                        </button>
                        <button 
                            className={modoEdicion ? 'active' : ''} 
                            onClick={() => {
                                if (modoEdicion && cambiosPendientes.length > 0) {
                                    if (window.confirm(`Hay ${cambiosPendientes.length} cambios sin guardar. ¿Deseas salir sin guardar?`)) {
                                        setCambiosPendientes([]);
                                        setModoEdicion(false);
                                    }
                                } else {
                                    setModoEdicion(!modoEdicion);
                                }
                            }}
                            title="Modo edición: arrastra los puntos para cambiar su ubicación"
                        >
                            ✏️ {modoEdicion ? 'Editando' : 'Editar puntos'}
                        </button>
                        {modoEdicion && (
                            <button 
                                className="btn-guardar-cambios"
                                onClick={async () => {
                                    if (cambiosPendientes.length === 0) {
                                        alert('No hay cambios para guardar');
                                        return;
                                    }
                                    
                                    const confirmacion = window.confirm(`¿Guardar ${cambiosPendientes.length} cambios de coordenadas?`);
                                    if (!confirmacion) return;

                                let exitosos = 0;
                                let fallidos = 0;

                                for (const cambio of cambiosPendientes) {
                                    const success = await actualizarCoordenadas(cambio.id, cambio.lat, cambio.lng);
                                    if (success) exitosos++;
                                    else fallidos++;
                                }

                                    if (fallidos === 0) {
                                        alert(`✓ ${exitosos} cambios guardados correctamente`);
                                        setCambiosPendientes([]);
                                    } else {
                                        alert(`Guardados: ${exitosos}, Fallidos: ${fallidos}`);
                                    }
                                }}
                                title={`Guardar ${cambiosPendientes.length} cambios pendientes`}
                                style={{
                                    background: cambiosPendientes.length > 0 ? '#4caf50' : '#666',
                                    animation: cambiosPendientes.length > 0 ? 'pulse 2s infinite' : 'none'
                                }}
                            >
                                💾 Guardar ({cambiosPendientes.length})
                            </button>
                        )}
                        <div style={{ position: 'relative' }}>
                            <button 
                                className={mostrarBarrios ? 'active' : ''} 
                                onClick={() => {
                                    const nuevoEstado = !mostrarBarrios;
                                    setMostrarBarrios(nuevoEstado);
                                    setMenuBarriosAbierto(nuevoEstado);
                                }}
                                title="Mostrar/Ocultar barrios"
                            >
                                🏘️ Barrios {mostrarBarrios && `(${barriosSeleccionados.length})`}
                            </button>
                            {mostrarBarrios && menuBarriosAbierto && (
                                <div className="barrios-menu">
                                    <div className="barrios-menu-header">
                                        <input 
                                            type="text"
                                            placeholder="🔍 Buscar barrio..."
                                            className="barrios-search"
                                            onChange={(e) => {
                                                const filtro = e.target.value.toLowerCase();
                                                const lista = document.querySelectorAll('.barrio-checkbox');
                                                lista.forEach(label => {
                                                    const texto = label.textContent.toLowerCase();
                                                    label.style.display = texto.includes(filtro) ? 'flex' : 'none';
                                                });
                                            }}
                                        />
                                        <button 
                                            onClick={() => setMenuBarriosAbierto(false)}
                                            className="btn-cerrar-menu"
                                            title="Cerrar menú"
                                        >
                                            ×
                                        </button>
                                    </div>
                                    <div className="barrios-menu-body">
                                        <button 
                                            className="btn-toggle-barrios"
                                            onClick={() => {
                                                if (barriosSeleccionados.length === barriosDisponibles.length) {
                                                    setBarriosSeleccionados([]);
                                                } else {
                                                    setBarriosSeleccionados(barriosDisponibles);
                                                }
                                            }}
                                        >
                                            {barriosSeleccionados.length === barriosDisponibles.length && barriosDisponibles.length > 0 
                                                ? '✓ TODOS' 
                                                : barriosSeleccionados.length === 0 
                                                    ? '○ NINGUNO' 
                                                    : `◑ ${barriosSeleccionados.length} SELECCIONADOS`}
                                        </button>
                                        <div className="barrios-lista">
                                            {barriosDisponibles.map(barrio => (
                                                <label key={barrio} className="barrio-checkbox">
                                                    <input 
                                                        type="checkbox"
                                                        checked={barriosSeleccionados.includes(barrio)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setBarriosSeleccionados([...barriosSeleccionados, barrio]);
                                                            } else {
                                                                setBarriosSeleccionados(barriosSeleccionados.filter(b => b !== barrio));
                                                            }
                                                        }}
                                                    />
                                                    <span>{barrio}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mapa-filtros-wrapper">
                <button 
                    className="btn-toggle-filtros"
                    onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
                    title={filtrosAbiertos ? 'Ocultar filtros' : 'Mostrar filtros'}
                >
                    {filtrosAbiertos ? '▲ Ocultar Filtros' : '▼ Mostrar Filtros'}
                </button>
                
                <div className={`mapa-filtros ${filtrosAbiertos ? 'abierto' : 'cerrado'}`}>
                    <div className="filtro-group">
                        <label>Regional</label>
                        <select 
                        value={filtroRegional} 
                        onChange={(e) => {
                            const nuevaRegional = e.target.value;
                            setFiltroRegional(nuevaRegional);
                            if (nuevaRegional === 'todas') {
                                setFiltroComisaria([]);
                                setFiltroDelito('');
                                setFiltroModus('');
                            } else {
                                setFiltroComisaria([]); // Reset comisaría al cambiar regional
                            }
                        }}
                    >
                        <option value="">Seleccione regional...</option>
                        <option value="todas">Todas las regionales</option>
                        {regionales.map(r => (
                            <option key={r.id_regional} value={r.id_regional}>{r.nombre_regional}</option>
                        ))}
                    </select>
                </div>

                <div className="filtro-group">
                    <label>Comisaría</label>
                    <div className="multiselect-wrapper">
                        <div 
                            className="multiselect-trigger"
                            ref={buttonRef}
                            onClick={() => {
                                if (!comisariaDropdownOpen) {
                                    const rect = buttonRef.current.getBoundingClientRect();
                                    setDropdownStyle({
                                        position: 'fixed',
                                        top: `${rect.bottom + 2}px`,
                                        left: `${rect.left}px`,
                                        width: `${rect.width}px`,
                                        zIndex: 999999
                                    });
                                }
                                setComisariaDropdownOpen(!comisariaDropdownOpen);
                            }}
                        >
                            <span className="multiselect-text">
                                {filtroComisaria.length === 0 
                                    ? 'Todas' 
                                    : `${filtroComisaria.length} seleccionada${filtroComisaria.length !== 1 ? 's' : ''}`}
                            </span>
                            <span className="multiselect-icon">{comisariaDropdownOpen ? '▲' : '▼'}</span>
                        </div>
                        {comisariaDropdownOpen && ReactDOM.createPortal(
                            <div 
                                className="multiselect-dropdown" 
                                style={dropdownStyle}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                            >
                                <div className="multiselect-items">
                                    {comisarias.map(c => (
                                        <label 
                                            key={c.id} 
                                            className="multiselect-option"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <input 
                                                type="checkbox" 
                                                checked={filtroComisaria.includes(c.id)}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    if (e.target.checked) {
                                                        setFiltroComisaria([...filtroComisaria, c.id]);
                                                    } else {
                                                        setFiltroComisaria(filtroComisaria.filter(id => id !== c.id));
                                                    }
                                                }}
                                            />
                                            <span className="multiselect-label">{c.nombre}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>,
                            document.body
                        )}
                    </div>
                </div>

                <div className="filtro-group">
                    <label>Delito</label>
                    <select 
                        value={filtroDelito} 
                        onChange={(e) => setFiltroDelito(e.target.value)}
                    >
                        <option value="">Todos</option>
                        {delitos.map((d, idx) => (
                            <option key={idx} value={d}>{d}</option>
                        ))}
                    </select>
                </div>

                {modusOperandi.length > 0 && (
                    <div className="filtro-group">
                        <label>Modalidad</label>
                        <select 
                            value={filtroModus} 
                            onChange={(e) => setFiltroModus(e.target.value)}
                        >
                            <option value="">Todas</option>
                            {modusOperandi.map((m, idx) => (
                                <option key={idx} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="filtro-group">
                    <label>Elemento Sustraído</label>
                    <select 
                        value={filtroElementoSustraido} 
                        onChange={(e) => setFiltroElementoSustraido(e.target.value)}
                    >
                        <option value="">Todos</option>
                        {elementosSustraidos.map((elem, idx) => (
                            <option key={idx} value={elem}>{elem}</option>
                        ))}
                    </select>
                </div>

                <div className="filtro-group">
                    <label>Desde</label>
                    <input 
                        type="date" 
                        value={fechaDesde} 
                        onChange={(e) => setFechaDesde(e.target.value)}
                    />
                </div>

                <div className="filtro-group">
                    <label>Hasta</label>
                    <input 
                        type="date" 
                        value={fechaHasta} 
                        onChange={(e) => setFechaHasta(e.target.value)}
                    />
                </div>

                <div className="filtro-group">
                    <label>&nbsp;</label>
                    <button 
                        onClick={cargarRegistros}
                        className="btn-buscar-mapa"
                        disabled={loading}
                    >
                        🔍 Buscar
                    </button>
                </div>



                {hayFiltrosAplicados && registros.features.length > 0 && (
                    <div className="filtro-group">
                        <label>&nbsp;</label>
                        <button 
                            onClick={() => setPanelRegistrosAbierto(!panelRegistrosAbierto)}
                            className={`btn-ver-registros ${panelRegistrosAbierto ? 'active' : ''}`}
                            title="Ver listado de registros"
                        >
                            📋 Ver Registros ({registros.features.length})
                        </button>
                    </div>
                )}

                <div className="filtro-group">
                    <label>&nbsp;</label>
                    <button 
                        onClick={exportarMapaAInforme}
                        className="btn-exportar-mapa"
                        disabled={registros.features.length === 0 || exportandoMapa}
                        title="Agregar mapa actual al informe"
                    >
                        {exportandoMapa ? '⏳' : '📄'} {exportandoMapa ? 'Capturando...' : 'Exportar'}
                    </button>
                </div>

                {cantidadElementos > 0 && (
                    <div className="filtro-group">
                        <label>&nbsp;</label>
                        <button 
                            onClick={() => navigate('/informe')}
                            className="btn-ver-informe"
                            title="Ver informe con elementos agregados"
                        >
                            📋 Informe ({cantidadElementos})
                        </button>
                    </div>
                )}
                {/* Filtro de Estafas */}
                <div className="filtro-group">
                    <label>&nbsp;</label>
                    <label className="checkbox-estafas">
                        <input 
                            type="checkbox" 
                            checked={incluirEstafas} 
                            onChange={(e) => setIncluirEstafas(e.target.checked)} 
                        />
                        <span>ESTAFAS</span>
                    </label>
                </div>
                {/* Checkbox para Clustering */}
                <div className="filtro-group">
                    <label>&nbsp;</label>
                    <label className="checkbox-estafas">
                        <input 
                            type="checkbox" 
                            checked={usarClustering} 
                            onChange={(e) => setUsarClustering(e.target.checked)} 
                        />
                        <span>CLUSTERING</span>
                    </label>
                </div>
                </div>
            </div>

            {loading && <div className="loading-overlay">Cargando mapa...</div>}

            <div className="mapa-wrapper">
                <MapContainer
                    center={centroRef.current}
                    zoom={zoomRef.current}
                    maxZoom={19}
                    zoomSnap={0.2}
                    zoomDelta={0.2}
                    wheelPxPerZoomLevel={120}
                    preferCanvas={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    {/* Capturar referencia del mapa para notificaciones */}
                    <CapturadorMapaRef onMapReady={setMaRef} />
                    
                    {/* Componente para capturar clics en modo agregar hecho */}
                    <CapturadorClicsAgregarHecho 
                        modoActivo={modoAgregarHecho}
                        onClicMapa={(latlng) => {
                            // Abrir ventana popup con el formulario
                            const popup = window.open(
                                `/agregar-hecho.html?lat=${latlng.lat}&lng=${latlng.lng}`,
                                'agregar-hecho',
                                'width=1200,height=1000,scrollbars=no,resizable=yes'
                            );
                            
                            if (popup) {
                                setVentanaAgregarHecho(popup);
                                setModoAgregarHecho(false); // Salir del modo después de abrir popup
                            } else {
                                alert('❌ No se pudo abrir la ventana. Verifica que no tengas bloqueador de popups.');
                            }
                        }}
                    />
                    
                    {/* Manejador de capas sin perder estado */}
                    <ManejadorCapas tipoMapa={tipoMapa} />
                    
                    {/* Buscador de direcciones - OCULTO TEMPORALMENTE */}
                    {/* <BuscadorDirecciones /> */}
                    
                    {/* Control para cambiar entre capas */}
                    <ControlCapasMapa 
                        tipoMapa={tipoMapa} 
                        onCambiarMapa={(nuevoTipo) => setTipoMapa(nuevoTipo)}
                    />
                    
                    {/* Componente para capturar clics en el mapa */}
                    <CapturadorClicsMapa 
                        onClicMapa={(lat, lng) => {
                            setCoordenadsStreetView({ lat, lng });
                            setMostrarStreetView(true);
                        }}
                    />
                    
                    {/* Componente para capturar cambios de zoom y centro */}
                    <MapaEventos 
                        onZoomChange={actualizarZoom}
                        onMoveEnd={actualizarCentro}
                    />
                    
                    {bounds && <FitBounds bounds={bounds} />}

                    {/* Capa de jurisdicciones KML */}
                    <KMLLayer 
                        url="http://localhost:3001/public/jurisdicciones.kml" 
                        mostrar={mostrarJurisdicciones}
                        mostrarIconosComisarias={mostrarIconosComisarias}
                    />

                    {/* Capa de barrios vulnerables KML */}
                    <KMLBarriosLayer 
                        url="http://localhost:3001/public/BARRIOS VULNERABLES.kml" 
                        mostrar={mostrarBarrios}
                        barriosSeleccionados={barriosSeleccionados}
                        onBarriosChange={(barrios) => {
                            setBarriosDisponibles(barrios);
                            // NO auto-seleccionar, dejar vacío por defecto
                        }}
                    />

                    {/* Capa de Trailers y Garitas */}
                    <TrailersGaritasLayer mostrar={mostrarTrailersGaritas} onCountsLoaded={(t, g) => { setNumTrailers(t); setNumGaritas(g); }} />

                    {/* Renderizar SOLO la vista activa - nunca ambas al mismo tiempo */}
                    {vistaHeatmap ? (
                        heatmapPoints.length > 0 && <HeatmapLayer points={heatmapPoints} />
                    ) : usarClustering ? (
                        <MarkerClusterGroup
                            chunkedLoading
                            maxClusterRadius={50}
                            iconCreateFunction={(cluster) => {
                                const count = cluster.getChildCount();
                                let size = 'small';
                                let sizeNum = 40;
                                
                                if (count >= 100) {
                                    size = 'large';
                                    sizeNum = 60;
                                } else if (count >= 50) {
                                    size = 'medium';
                                    sizeNum = 50;
                                }
                                
                                // Analizar delitos dentro del cluster y contar por tipo
                                const markers = cluster.getAllChildMarkers();
                                let countRoboAgravado = 0;
                                let countRobo = 0;
                                let countHurto = 0;
                                let countOtros = 0;
                                
                                markers.forEach(marker => {
                                    const delito = marker.options.delito_tipo || '';
                                    const delitoUpper = delito.toUpperCase();
                                    if (delitoUpper.includes('ROBO_AGRAVADO')) {
                                        countRoboAgravado++;
                                    } else if (delitoUpper.includes('ROBO')) {
                                        countRobo++;
                                    } else if (delitoUpper.includes('HURTO')) {
                                        countHurto++;
                                    } else {
                                        countOtros++;
                                    }
                                });
                                
                                // Determinar tipo predominante
                                const tieneRoboAgravado = countRoboAgravado > 0;
                                const tieneRobo = countRobo > 0;
                                const tieneHurto = countHurto > 0;
                                
                                // Definir colores según prioridad (ROBO_AGRAVADO > ROBO > HURTO)
                                let bgGradient, borderColor, textColor, shadowColor;
                                
                                if (tieneRoboAgravado) {
                                    // Rojo muy intenso para robos agravados
                                    bgGradient = 'linear-gradient(135deg, #ff1744 0%, #c62828 100%)';
                                    borderColor = '#8b0000';
                                    textColor = '#ffffff';
                                    shadowColor = 'rgba(198, 40, 40, 0.7)';
                                } else if (tieneRobo) {
                                    // Rojo medio brillante para robos
                                    bgGradient = 'linear-gradient(135deg, #ff8a80 0%, #e53935 100%)';
                                    borderColor = '#c62828';
                                    textColor = '#ffffff';
                                    shadowColor = 'rgba(229, 57, 53, 0.5)';
                                } else if (tieneHurto) {
                                    // Rojo rosado suave para hurtos
                                    bgGradient = 'linear-gradient(135deg, #ffffff 0%, #ffcdd2 100%)';
                                    borderColor = '#ef9a9a';
                                    textColor = '#c62828';
                                    shadowColor = 'rgba(239, 154, 154, 0.3)';
                                } else {
                                    // Default (rojo blanquecino)
                                    bgGradient = 'linear-gradient(135deg, #ffebee 0%, #ef9a9a 100%)';
                                    borderColor = '#c62828';
                                    textColor = '#b71c1c';
                                    shadowColor = 'rgba(198, 40, 40, 0.4)';
                                }
                                
                                // Construir título descriptivo para el hover
                                const partes = [];
                                if (countRoboAgravado > 0) partes.push(`${countRoboAgravado} Robo${countRoboAgravado > 1 ? 's' : ''} Agravado${countRoboAgravado > 1 ? 's' : ''}`);
                                if (countRobo > 0) partes.push(`${countRobo} Robo${countRobo > 1 ? 's' : ''}`);
                                if (countHurto > 0) partes.push(`${countHurto} Hurto${countHurto > 1 ? 's' : ''}`);
                                if (countOtros > 0) partes.push(`${countOtros} Otro${countOtros > 1 ? 's' : ''}`);
                                const titulo = partes.join(' + ');
                                
                                return L.divIcon({
                                    html: `<div style="
                                        background: ${bgGradient};
                                        border: 3px solid ${borderColor};
                                        border-radius: 50%;
                                        width: ${sizeNum}px;
                                        height: ${sizeNum}px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-weight: bold;
                                        color: ${textColor};
                                        font-size: ${sizeNum * 0.35}px;
                                        box-shadow: 0 3px 8px ${shadowColor};
                                        cursor: pointer;
                                    " title="${titulo}">${count}</div>`,
                                    className: 'marker-cluster-custom',
                                    iconSize: L.point(sizeNum, sizeNum)
                                });
                            }}
                        >
                            {registros.features
                                .filter(feature => {
                                    const props = feature.properties;
                                    const esclarecido = props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE';
                                    return debeMostrarMarcador(props.delito, props.modus_operandi, esclarecido);
                                })
                                .map((feature, idx) => {
                                    const [lng, lat] = feature.geometry.coordinates;
                                    const props = feature.properties;
                                    const tipoEsclarecido = (props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE') ? props.resuelto : null;
                                    const iconoPersonalizado = obtenerIconoMarcador(props.delito, props.modus_operandi, tipoEsclarecido, props.resuelto_por);
                                    const iconoFinal = iconoPersonalizado || crearCirculoIcon(props.tiene_errores);
                                    
                                    return (
                                        <Marker
                                            key={idx}
                                            position={[lat, lng]}
                                            icon={iconoFinal}
                                            delito_tipo={props.delito}
                                        >
                                            <Popup 
                                                maxWidth={500} 
                                                minWidth={400}
                                                closeOnClick={false}
                                                autoClose={false}
                                            >
                                                <PopupEditable 
                                                    props={props} 
                                                    modoEdicion={modoEdicion}
                                                    onActualizar={async (campo, valor) => {
                                                        const response = await fetch('http://localhost:3001/api/mapa/actualizar-registro', {
                                                            method: 'PUT',
                                                            headers: { 'Content-Type': 'application/json' },
                                                            body: JSON.stringify({ id: props.id, campo, valor })
                                                        });
                                                        const data = await response.json();
                                                        if (data.success) {
                                                            await cargarRegistros();
                                                            return true;
                                                        }
                                                        return false;
                                                    }}
                                                />
                                            </Popup>
                                        </Marker>
                                    );
                                })
                            }
                        </MarkerClusterGroup>
                    ) : (
                        registros.features
                            .filter(feature => {
                                // Aplicar filtros visuales
                                const props = feature.properties;
                                const esclarecido = props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE';
                                return debeMostrarMarcador(props.delito, props.modus_operandi, esclarecido);
                            })
                            .map((feature, idx) => {
                            const [lng, lat] = feature.geometry.coordinates;
                            const props = feature.properties;
                            const tipoEsclarecido = (props.resuelto === 'SI' || props.resuelto === 'PARCIALMENTE') ? props.resuelto : null;
                            const iconoPersonalizado = obtenerIconoMarcador(props.delito, props.modus_operandi, tipoEsclarecido, props.resuelto_por);

                            // Usar Marker con ícono circular en modo edición (soporta drag)
                            // Usar CircleMarker en modo normal (mejor rendimiento)
                            const iconoEdicion = crearCirculoIcon(props.tiene_errores);
                            
                            if (modoEdicion) {
                                return (
                                    <Marker
                                        key={idx}
                                        position={[lat, lng]}
                                        icon={iconoEdicion}
                                        draggable={true}
                                        eventHandlers={{
                                            dragend: (e) => {
                                                const newLatLng = e.target.getLatLng();
                                                
                                                // Guardar en cambios pendientes (sin confirmar aún)
                                                setCambiosPendientes(prev => {
                                                    // Eliminar cambio anterior del mismo ID si existe
                                                    const sinDuplicados = prev.filter(c => c.id !== props.id);
                                                    // Agregar nuevo cambio
                                                    return [...sinDuplicados, {
                                                        id: props.id,
                                                        lat: newLatLng.lat,
                                                        lng: newLatLng.lng,
                                                        originalLat: lat,
                                                        originalLng: lng
                                                    }];
                                                });

                                                // Actualizar visualmente el marcador en el estado local
                                                setRegistros(prev => ({
                                                    ...prev,
                                                    features: prev.features.map(f => 
                                                        f.properties.id === props.id
                                                            ? {
                                                                ...f,
                                                                geometry: {
                                                                    ...f.geometry,
                                                                    coordinates: [newLatLng.lng, newLatLng.lat]
                                                                }
                                                            }
                                                            : f
                                                    )
                                                }));
                                            }
                                        }}
                                    >
                                        <Popup 
                                            maxWidth={500} 
                                            minWidth={400}
                                            closeOnClick={false}
                                            autoClose={false}
                                        >
                                            <PopupEditable 
                                                props={props} 
                                                modoEdicion={modoEdicion}
                                                onActualizar={async (campo, valor) => {
                                                    const response = await fetch('http://localhost:3001/api/mapa/actualizar-registro', {
                                                        method: 'PUT',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ id: props.id, campo, valor })
                                                    });
                                                    const data = await response.json();
                                                    if (data.success) {
                                                        await cargarRegistros();
                                                        return true;
                                                    }
                                                    return false;
                                                }}
                                            />
                                        </Popup>
                                    </Marker>
                                );
                            }

                            // Usar Marker con icono personalizado (en vez de CircleMarker)
                            // Si no tiene icono personalizado, usar icono de círculo (rojo si tiene errores)
                            const iconoFinal = iconoPersonalizado || crearCirculoIcon(props.tiene_errores);
                            
                            return (
                                <Marker
                                    key={idx}
                                    position={[lat, lng]}
                                    icon={iconoFinal}
                                >
                                    <Popup 
                                        maxWidth={500} 
                                        minWidth={400}
                                        closeOnClick={false}
                                        autoClose={false}
                                    >
                                        <PopupEditable 
                                            props={props} 
                                            modoEdicion={modoEdicion}
                                            onActualizar={async (campo, valor) => {
                                                const response = await fetch('http://localhost:3001/api/mapa/actualizar-registro', {
                                                    method: 'PUT',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ id: props.id, campo, valor })
                                                });
                                                const data = await response.json();
                                                if (data.success) {
                                                    await cargarRegistros();
                                                    return true;
                                                }
                                                return false;
                                            }}
                                        />
                                    </Popup>
                                </Marker>
                            );
                        })
                    )}
                </MapContainer>
            </div>

            {/* ========== PANEL DE CONTROL VISUAL ========== */}
            <div className={`panel-visual-lateral ${panelVisualAbierto ? 'abierto' : ''}`}>
                <div className="panel-visual-header">
                    <h3>Control Visual</h3>
                    <button 
                        className="btn-cerrar-panel"
                        onClick={() => setPanelVisualAbierto(false)}
                    >
                        ×
                    </button>
                </div>

                <div className="panel-visual-body">
                    {/* Botón para habilitar/deshabilitar el sistema visual */}
                    <div className="panel-visual-activacion" style={{
                        marginBottom: '20px',
                        padding: '15px',
                        backgroundColor: usarFiltrosVisuales ? '#e8f5e9' : '#fff3e0',
                        borderRadius: '8px',
                        border: usarFiltrosVisuales ? '2px solid #4caf50' : '2px solid #ff9800'
                    }}>
                        <button 
                            onClick={() => setUsarFiltrosVisuales(!usarFiltrosVisuales)}
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                color: 'white',
                                backgroundColor: usarFiltrosVisuales ? '#4caf50' : '#666',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        >
                            {usarFiltrosVisuales ? '✅ Sistema Visual ACTIVO' : '⚪ Activar Sistema Visual'}
                        </button>
                        <p style={{
                            margin: '10px 0 0 0',
                            fontSize: '12px',
                            color: '#666',
                            textAlign: 'center'
                        }}>
                            {usarFiltrosVisuales 
                                ? 'Los marcadores usan iconos personalizados según los filtros activos' 
                                : 'Activá para usar iconos con forma y color según tipo de delito'}
                        </p>
                    </div>
                    {/* HURTOS */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.hurtos}
                                    onChange={(e) => {
                                        const isChecked = e.target.checked;
                                        setFiltrosVisuales({
                                            ...filtrosVisuales, 
                                            hurtos: isChecked,
                                            modalidadesHurto: Object.keys(DELITOS_CONFIG.HURTO.modalidades).reduce((acc, m) => ({...acc, [m]: isChecked}), {})
                                        });
                                    }}
                                />
                                <span>⚫ HURTOS</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, hurtos: !seccionesExpandidas.hurtos})}
                            >
                                {seccionesExpandidas.hurtos ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.hurtos && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.HURTO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesHurto[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesHurto: {
                                                    ...filtrosVisuales.modalidadesHurto,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda" style={{backgroundColor: color}}></span>
                                        <span className="texto-modalidad">{modalidad.replace(/_/g, ' ')}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ROBOS */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.robos}
                                    onChange={(e) => setFiltrosVisuales({...filtrosVisuales, robos: e.target.checked})}
                                />
                                <span>▲ ROBOS</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, robos: !seccionesExpandidas.robos})}
                            >
                                {seccionesExpandidas.robos ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.robos && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.ROBO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesRobo[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesRobo: {
                                                    ...filtrosVisuales.modalidadesRobo,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda triangulo" style={{borderBottomColor: color}}></span>
                                        <span className="texto-modalidad">{modalidad.replace(/_/g, ' ')}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ROBOS AGRAVADOS */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.robosAgravados}
                                    onChange={(e) => setFiltrosVisuales({...filtrosVisuales, robosAgravados: e.target.checked})}
                                />
                                <span>■ ROBOS AGRAVADOS</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, robosAgravados: !seccionesExpandidas.robosAgravados})}
                            >
                                {seccionesExpandidas.robosAgravados ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.robosAgravados && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesRoboAgravado[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesRoboAgravado: {
                                                    ...filtrosVisuales.modalidadesRoboAgravado,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda cuadrado" style={{backgroundColor: color}}></span>
                                        <span className="texto-modalidad">{modalidad.replace(/_/g, ' ')}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* TENTATIVAS DE HURTO */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.tentativasHurto}
                                    onChange={(e) => {
                                        const isChecked = e.target.checked;
                                        setFiltrosVisuales({
                                            ...filtrosVisuales, 
                                            tentativasHurto: isChecked,
                                            modalidadesTentativasHurto: Object.keys(DELITOS_CONFIG.HURTO.modalidades).reduce((acc, m) => ({...acc, [m]: isChecked}), {})
                                        });
                                    }}
                                />
                                <span>◻ TENTATIVAS DE HURTO</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, tentativasHurto: !seccionesExpandidas.tentativasHurto})}
                            >
                                {seccionesExpandidas.tentativasHurto ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.tentativasHurto && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.HURTO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesTentativasHurto[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesTentativasHurto: {
                                                    ...filtrosVisuales.modalidadesTentativasHurto,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda" style={{backgroundColor: color}}></span>
                                        <span>{modalidad}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* TENTATIVAS DE ROBO */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.tentativasRobo}
                                    onChange={(e) => {
                                        const isChecked = e.target.checked;
                                        setFiltrosVisuales({
                                            ...filtrosVisuales, 
                                            tentativasRobo: isChecked,
                                            modalidadesTentativasRobo: Object.keys(DELITOS_CONFIG.ROBO.modalidades).reduce((acc, m) => ({...acc, [m]: isChecked}), {})
                                        });
                                    }}
                                />
                                <span>◻ TENTATIVAS DE ROBO</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, tentativasRobo: !seccionesExpandidas.tentativasRobo})}
                            >
                                {seccionesExpandidas.tentativasRobo ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.tentativasRobo && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.ROBO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesTentativasRobo[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesTentativasRobo: {
                                                    ...filtrosVisuales.modalidadesTentativasRobo,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda triangulo" style={{backgroundColor: color}}></span>
                                        <span>{modalidad}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* TENTATIVAS DE ROBO AGRAVADO */}
                    <div className="seccion-delito">
                        <div className="seccion-header">
                            <label className="checkbox-principal">
                                <input 
                                    type="checkbox" 
                                    checked={filtrosVisuales.tentativasRoboAgravado}
                                    onChange={(e) => {
                                        const isChecked = e.target.checked;
                                        setFiltrosVisuales({
                                            ...filtrosVisuales, 
                                            tentativasRoboAgravado: isChecked,
                                            modalidadesTentativasRoboAgravado: Object.keys(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades).reduce((acc, m) => ({...acc, [m]: isChecked}), {})
                                        });
                                    }}
                                />
                                <span>◻ TENTATIVAS DE ROBO AGRAVADO</span>
                            </label>
                            <button 
                                className="btn-expandir"
                                onClick={() => setSeccionesExpandidas({...seccionesExpandidas, tentativasRoboAgravado: !seccionesExpandidas.tentativasRoboAgravado})}
                            >
                                {seccionesExpandidas.tentativasRoboAgravado ? '▼' : '▶'}
                            </button>
                        </div>
                        {seccionesExpandidas.tentativasRoboAgravado && (
                            <div className="modalidades-lista">
                                {Object.entries(DELITOS_CONFIG.ROBO_AGRAVADO.modalidades).map(([modalidad, color]) => (
                                    <label key={modalidad} className="checkbox-modalidad">
                                        <input 
                                            type="checkbox"
                                            checked={filtrosVisuales.modalidadesTentativasRoboAgravado[modalidad]}
                                            onChange={(e) => setFiltrosVisuales({
                                                ...filtrosVisuales,
                                                modalidadesTentativasRoboAgravado: {
                                                    ...filtrosVisuales.modalidadesTentativasRoboAgravado,
                                                    [modalidad]: e.target.checked
                                                }
                                            })}
                                        />
                                        <span className="icono-leyenda cuadrado" style={{backgroundColor: color}}></span>
                                        <span>{modalidad}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="divider"></div>

                    {/* ESCLARECIDOS */}
                    <div className="seccion-esclarecidos">
                        <h4>⭕ Esclarecidos</h4>
                        <p style={{fontSize: '11px', padding: '0 0 10px 0', color: '#666', fontStyle: 'italic'}}>
                            (Mostrar solo casos resueltos)
                        </p>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosHurtos}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosHurtos: e.target.checked})}
                            />
                            <span>Hurtos esclarecidos</span>
                        </label>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosRobos}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosRobos: e.target.checked})}
                            />
                            <span>Robos esclarecidos</span>
                        </label>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosRobosAgravados}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosRobosAgravados: e.target.checked})}
                            />
                            <span>Robos agravados esclarecidos</span>
                        </label>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosTentativasHurto}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosTentativasHurto: e.target.checked})}
                            />
                            <span>Tentativas de hurto esclarecidas</span>
                        </label>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosTentativasRobo}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosTentativasRobo: e.target.checked})}
                            />
                            <span>Tentativas de robo esclarecidas</span>
                        </label>
                        <label className="checkbox-esclarecido">
                            <input 
                                type="checkbox"
                                checked={filtrosVisuales.esclarecidosTentativasRoboAgravado}
                                onChange={(e) => setFiltrosVisuales({...filtrosVisuales, esclarecidosTentativasRoboAgravado: e.target.checked})}
                            />
                            <span>Tentativas de robo agravado esclarecidas</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* PANEL DE REGISTROS FILTRADOS */}
            <div className={`panel-registros-lateral ${panelRegistrosAbierto ? 'abierto' : ''}`}>
                <div className="panel-registros-header">
                    <h3>📋 Registros Filtrados</h3>
                    <button 
                        className="btn-cerrar-panel"
                        onClick={() => setPanelRegistrosAbierto(false)}
                    >
                        ×
                    </button>
                </div>
                
                <div className="panel-registros-search">
                    <input 
                        type="text"
                        placeholder="🔍 Buscar por sumario o allanamiento..."
                        value={busquedaRegistros}
                        onChange={(e) => setBusquedaRegistros(e.target.value)}
                        className="input-busqueda-registros"
                    />
                </div>

                <div className="panel-registros-body">
                    {registros.features
                        .filter(feature => {
                            const props = feature.properties;
                            
                            // Aplicar búsqueda por texto
                            if (busquedaRegistros.trim()) {
                                const busqueda = busquedaRegistros.toLowerCase();
                                const textoRegistro = JSON.stringify(props).toLowerCase();
                                return textoRegistro.includes(busqueda);
                            }
                            
                            return true;
                        })
                        .map((feature, idx) => {
                            const props = feature.properties;
                            
                            // Verificar si debe mostrar descripción del elemento
                            const mostrarDescripcionElemento = ['ROBO_MOTOVEHICULO', 'HURTO_MOTOVEHICULO', 'ROBO_AUTOMOTOR', 'HURTO_AUTOMOTOR']
                                .includes(props.modus_operandi);
                            
                            // Verificar si el elemento sustraído es MOTOVEHICULO o AUTOMOTOR
                            const esVehiculo = props.elemento_sustraido && 
                                (props.elemento_sustraido.toUpperCase().includes('MOTOVEHICULO') || 
                                 props.elemento_sustraido.toUpperCase().includes('AUTOMOTOR'));
                            
                            // Recopilar detalles de elementos secuestrados
                            const detallesSecuestrados = [
                                props.descripcion_elemento,
                                props.detalle_elemento_secuestrado_1,
                                props.detalle_elemento_secuestrado_2,
                                props.detalle_elemento_secuestrado_3
                            ].filter(detalle => detalle && detalle.trim() !== '');
                            
                            return (
                                <div key={idx} className="registro-card">
                                    <div className="registro-card-header">
                                        <span className="registro-delito">{props.delito || 'Sin delito'}</span>
                                        {props.modus_operandi && (
                                            <span className="registro-modalidad"> - {props.modus_operandi}</span>
                                        )}
                                    </div>
                                    <div className="registro-card-body">
                                        {props.fecha_registro && (
                                            <div className="registro-field">
                                                <strong>Fecha registro:</strong> {new Date(props.fecha_registro).toLocaleDateString('es-ES')}
                                            </div>
                                        )}
                                        {props.hecho_resuelto && (
                                            <div className="registro-field">
                                                <strong>Resuelto:</strong> 
                                                <span style={{color: props.hecho_resuelto.toUpperCase() === 'SI' ? '#4caf50' : 
                                                             props.hecho_resuelto.toUpperCase() === 'PARCIALMENTE' ? '#ff9800' : '#666'}}>
                                                    {props.hecho_resuelto}
                                                </span>
                                            </div>
                                        )}
                                        {props.resuelto_por && (
                                            <div className="registro-field">
                                                <strong>Resuelto por:</strong> {props.resuelto_por}
                                            </div>
                                        )}
                                        {props.sumario && (
                                            <div className="registro-field">
                                                <strong>Sumario:</strong> {props.sumario}
                                            </div>
                                        )}
                                        {props.allanamiento && (
                                            <div className="registro-field">
                                                <strong>Allanamiento:</strong> {props.allanamiento}
                                            </div>
                                        )}
                                        {!props.sumario && !props.allanamiento && (
                                            <div className="registro-field">
                                                <em style={{color: '#999'}}>Sin sumario ni allanamiento</em>
                                            </div>
                                        )}
                                        {props.direccion_hecho && (
                                            <div className="registro-field">
                                                <strong>Dirección:</strong> {props.direccion_hecho}
                                            </div>
                                        )}
                                        {props.elemento_sustraido && (
                                            <div className="registro-field">
                                                <strong>Elemento Sustraído:</strong> {props.elemento_sustraido.replace(/[{}]/g, '')}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>

            {/* Modal de selección de hechos */}
            {mostrarModalHechos && (
                <ModalSeleccionHechos
                    hechos={hechosParaModal}
                    onConfirmar={confirmarExportacionHechos}
                    onCancelar={() => setMostrarModalHechos(false)}
                />
            )}

            {/* Modal de Street View */}
            <ModalStreetView 
                mostrar={mostrarStreetView}
                lat={coordenadasStreetView.lat}
                lng={coordenadasStreetView.lng}
                onCerrar={() => setMostrarStreetView(false)}
            />

        </div>
    );
}



