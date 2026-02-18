const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { exec } = require('child_process');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const regionalesRoutes = require('./routes/regionales');
const registrosRoutes = require('./routes/registros');
const operadoresRoutes = require('./routes/operadores');
const estadisticasRoutes = require('./routes/estadisticas');
const mapaRoutes = require('./routes/mapa');
const trailersRoutes = require('./routes/trailers');
const sidicRoutes = require('./routes/sidic');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log('🔥 PETICIÓN RECIBIDA:', req.method, req.url);
    next();
});

// Servir archivos estáticos (KML, imágenes)
app.use('/public', express.static('public'));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/regionales', regionalesRoutes);
app.use('/api/registros', registrosRoutes);
app.use('/api/operadores', operadoresRoutes);
app.use('/api/estadisticas', estadisticasRoutes);
app.use('/api/mapa', mapaRoutes);
app.use('/api/trailers', trailersRoutes);
app.use('/api/sidic', sidicRoutes);

// Ruta para ejecutar notificaciones.js
app.post('/api/notificaciones/ejecutar', (req, res) => {
    console.log('Ejecutando notificaciones.js...');
    exec('node notificaciones.js', { cwd: __dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error('Error ejecutando notificaciones.js:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
        if (stderr) {
            console.error('Stderr:', stderr);
        }
        console.log('Notificaciones ejecutadas exitosamente:', stdout);
        res.json({ success: true, output: stdout });
    });
});

// Socket.IO para actualizaciones en tiempo real
io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    socket.on('subscribe-comisaria', (id_comisaria) => {
        socket.join(`comisaria-${id_comisaria}`);
        console.log(`Cliente ${socket.id} suscrito a comisaria ${id_comisaria}`);
    });

    socket.on('unsubscribe-comisaria', (id_comisaria) => {
        socket.leave(`comisaria-${id_comisaria}`);
        console.log(`Cliente ${socket.id} desuscrito de comisaria ${id_comisaria}`);
    });

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

// Función global para emitir notificaciones de errores
global.emitirNuevosErrores = (errores) => {
    console.log('🔔 Emitiendo notificaciones de errores a todos los clientes conectados');
    io.emit('nuevos-errores', { errores, timestamp: new Date() });
};

// Exportar io para usarlo en otras partes
app.set('io', io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en puerto ${PORT}`);
    console.log(`📡 Socket.IO listo para conexiones en tiempo real`);
});
