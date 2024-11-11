// server.js
const express = require('express');
const cors = require('cors');
const { connectDB, sql } = require('./db');
const WebSocket = require('ws');
const axios = require('axios'); 

const app = express();
const PORT = 5000;
const WS_PORT = 8080; 

// Tempo de señal de check-in
let lastCheckInTimes = {}; 
const CHECK_IN_INTERVAL = 5 * 60 * 1000; 

// Middleware
app.use(cors());
app.use(express.json());

// Conectar a la base de datos
connectDB();

const wss = new WebSocket.Server({ port: WS_PORT });

wss.on('connection', (ws) => {
    console.log('Cliente WebSocket conectado');
});

const broadcast = (message) => {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
};
// Para validad usuario existente 
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const result = await sql.query`
            SELECT * FROM Usuarios WHERE Nombre = ${username}
        `;
        if (result.recordset.length === 0) {
            return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
        }
        const user = result.recordset[0];
        if (user.Password !== password) {
            return res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
        }
        res.status(200).json({ success: true, message: 'Inicio de sesión exitoso', user: { nombre: user.Nombre } });
    } catch (err) {
        console.error('Error al verificar el inicio de sesión:', err);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
});
// Ruta para los sismos
app.get('/api/sismos', async (req, res) => {
    try {
        const result = await sql.query`SELECT Magnitud, FechaHora, Epicentro, Profundidad FROM Sismos ORDER BY FechaHora DESC`;

        const sismos = result.recordset.map(sismo => ({
            magnitud: sismo.Magnitud,
            fecha: new Date(sismo.FechaHora).toLocaleDateString(),
            hora: new Date(sismo.FechaHora).toLocaleTimeString(),
            epicentro: sismo.Epicentro,
            profundidad: sismo.Profundidad ? `${sismo.Profundidad} km` : 'N/A',
        }));

        res.json(sismos);
    } catch (err) {
        console.error('Error al obtener los sismos:', err);
        res.status(500).send('Error al obtener los datos de sismos');
    }
});
// Ruta para  activaciones
app.get('/api/activaciones', async (req, res) => {
    try {
        const result = await sql.query`SELECT Nombre, Tipo, FechaHora FROM Activaciones ORDER BY FechaHora DESC`;

        const activaciones = result.recordset.map(activacion => ({
            nombre: activacion.Nombre,
            tipo: activacion.Tipo,
            fecha: new Date(activacion.FechaHora).toLocaleDateString(),
            hora: new Date(activacion.FechaHora).toLocaleTimeString(),
        }));

        res.json(activaciones);
    } catch (err) {
        console.error('Error al obtener las activaciones:', err);
        res.status(500).send('Error al obtener los datos de activaciones');
    }
});
// Ruta para actualizar los parámetros
app.post('/api/actualizar-parametros', async (req, res) => {
    const { magnitudes, radios } = req.body;

    try {
        await sql.query`
            UPDATE Parametros
            SET MagnitudMax = ${magnitudes.max}, 
                MagnitudMed = ${magnitudes.med}, 
                MagnitudMin = ${magnitudes.min},
                RadioMax = ${radios.max}, 
                RadioMed = ${radios.med}, 
                RadioMin = ${radios.min}
            WHERE ID = 1
        `;

        res.status(200).send('Parámetros actualizados correctamente');
    } catch (err) {
        console.error('Error al actualizar los parámetros:', err);
        res.status(500).send('Error al actualizar los parámetros');
    }
});

// Ruta para señales de "Control Conectado", "Encendido Torreta" y "Sirena"
app.post('/api/esp32/senal', async (req, res) => {
    const { nombre, tipo, fecha, hora } = req.body;

    try {
        // Verificar que el tipo de señal sea válido
        const tiposValidos = ['ControlConectado', 'EncendidoTorreta', 'Sirena'];
        if (!tiposValidos.includes(tipo)) {
            return res.status(400).send('Tipo de señal no válida');
        }

        // Guardar la activación en la base de datos
        try {
            await sql.query`
                INSERT INTO Activaciones (Nombre, Tipo, FechaHora)
                VALUES (${nombre}, ${tipo}, ${fecha + ' ' + hora})
            `;
            console.log(`Activación guardada: Nombre=${nombre}, Tipo=${tipo}, FechaHora=${fecha} ${hora}`);
        } catch (dbError) {
            console.error('Error al guardar la activación en la base de datos:', dbError);
            return res.status(500).send('Error al guardar la activación en la base de datos');
        }

        // Enviar la señal al cliente WebSocket
        broadcast({ alertType: tipo });
        res.status(200).send(`Señal ${tipo} registrada y enviada al cliente correctamente`);
    } catch (err) {
        console.error('Error al procesar la señal del ESP32:', err);
        res.status(500).send('Error al procesar la señal del ESP32');
    }
});

// Ruta para señales de "Alertamiento" o "Evacuación"
app.post('/api/esp32/alert', async (req, res) => {
    const { alertType, nombre, tipo } = req.body;
    const fechaHora = new Date();

    try {
        if (alertType === 'Alertamiento' || alertType === 'Evacuación') {
            await sql.query`
                INSERT INTO Activaciones (Nombre, Tipo, FechaHora)
                VALUES (${nombre}, ${tipo}, ${fechaHora})
            `;
            console.log(`Activación guardada: Nombre=${nombre}, Tipo=${tipo}, FechaHora=${fechaHora}`);
            
            axios.post('http://esp32-inicial.local/activate-sir', { alertType })
                .then(() => {
                    console.log(`Señal enviada al ESP32 inicial: ${alertType}`);
                    res.status(200).send(`Señal ${alertType} redirigida correctamente`);
                })
                .catch(error => {
                    console.error('Error al enviar la señal al ESP32 inicial:', error);
                    res.status(500).send('Error al redirigir la señal');
                });
            
            broadcast({ nombre, alertType });
        } else if (alertType === 'check-in') {
            lastCheckInTimes[nombre] = Date.now(); 
            broadcast({ nombre, alertType });
            res.status(200).send('Check-in recibido');
        } else {
            res.status(400).send('Señal no válida');
        }
    } catch (err) {
        console.error('Error al procesar la señal del ESP32:', err);
        res.status(500).send('Error al procesar la señal del ESP32');
    }
});



// señal de check-in
const checkInMonitor = () => {
    const now = Date.now();
    Object.keys(lastCheckInTimes).forEach((nombre) => {
        if (now - lastCheckInTimes[nombre] > CHECK_IN_INTERVAL) {
            console.warn(`No se ha recibido señal de check-in de ${nombre} en 5 minutos`);
            broadcast({ nombre, alertType: 'no-check-in' });
        }
    });
};

app.post('/api/sismo-alert', async (req, res) => {
    const { mensaje } = req.body;
       //mandamos el mensaje al portal para visualizar los eventos
       // broadcast({alertType: 'Alerta de Sismo', mensaje});

    if (mensaje) {
        console.log("Alerta recibida:", mensaje);

        // Datos a insertar
        const nombre = 'Sismo';
        const tipo = 'Evacuación';
        const fechaHora = new Date();

        const query = `
            INSERT INTO Activaciones (Nombre, Tipo, FechaHora)
            VALUES (?, ?, ?)
        `;

        try {
            // Usamos Promesas para manejar la inserción de la base de datos
            await new Promise((resolve, reject) => {
                db.query(query, [nombre, tipo, fechaHora], (error, results) => {
                    if (error) {
                        reject('Error al insertar en la base de datos: ' + error);
                    } else {
                        console.log(`Activación guardada: Nombre=${nombre}, Tipo=${tipo}, FechaHora=${fechaHora}`);
                        resolve(results);
                    }
                });
            });

            // Enviar señal al ESP32
            try {
                await axios.post('http://esp32-inicial.local/activate-sir', { alertType: tipo });
                console.log(`Señal enviada al ESP32 inicial: ${tipo}`);
                res.status(200).send(`Señal ${tipo} redirigida correctamente`);
            } catch (error) {
                console.error('Error al enviar la señal al ESP32 inicial:', error);
                res.status(500).send('Error al redirigir la señal');
            }

        } catch (error) {
            console.error(error);
            res.status(500).send('Error al guardar la activación en la base de datos');
        }
      //res.status(200).send('Alerta recibida');
    } else {
        console.error('No se recibió mensaje de alerta');
        res.status(400).send('No se recibió un mensaje de alerta');
    }
});

app.post('/api/ssnsismos', async (req, res) => {
    const { magnitud, fecha_hora, epicentro, profundidad, latitud, longitud } = req.body;

    try {
        await sql.query`
            INSERT INTO Sismos (Magnitud, FechaHora, Epicentro, Profundidad, Latitud, Longitud)
            VALUES (${magnitud}, ${fecha_hora}, ${epicentro}, ${profundidad}, ${latitud}, ${longitud})
        `;
        console.log(`Sismo insertado: Magnitud=${magnitud}, FechaHora=${fecha_hora}, Epicentro=${epicentro}`);
        res.status(200).send('Sismo insertado correctamente');
    } catch (err) {
        console.error('Error al insertar el sismo en la base de datos:', err);
        res.status(500).send('Error al insertar el sismo en la base de datos');
    }
});


//check-in cada minuto
setInterval(checkInMonitor, 60 * 1000);

app.listen(PORT, () => {
    console.log(`Servidor HTTP corriendo en http://localhost:${PORT}`);
});

console.log(`Servidor WebSocket corriendo en ws://localhost:${WS_PORT}`);