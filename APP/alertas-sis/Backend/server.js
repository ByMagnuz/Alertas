// server.js
const express = require('express');
const cors = require('cors');
const { connectDB, sql } = require('./db');
const WebSocket = require('ws');
const axios = require('axios'); 
const bcrypt = require('bcrypt');

const app = express();
const PORT = 5000;
const WS_PORT = 8080; 

// Tempo de señal de check-in
let lastCheckInTimes = {}; 
const CHECK_IN_INTERVAL = 30 * 1000; 

const clients = {};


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
            SELECT ID, Nombre, Password, RolID FROM Usuarios WHERE Nombre = ${username}
        `;
        if (result.recordset.length === 0) {
            return res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
        const user = result.recordset[0];
        const isMatch = await bcrypt.compare(password, user.Password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
        res.status(200).json({ 
            success: true, 
            message: 'Inicio de sesión exitoso', 
            user: { id: user.ID, nombre: user.Nombre, rol: user.RolID } 
        });
    } catch (err) {
        console.error('Error al verificar el inicio de sesión:', err);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
}); 
// app.post('/api/login', async (req, res) => {
//     const { username, password } = req.body;
//     try {
//         const result = await sql.query`
//             SELECT * FROM Usuarios WHERE Nombre = ${username}
//         `;
//         if (result.recordset.length === 0) {
//             return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
//         }
//         const user = result.recordset[0];
//         if (user.Password !== password) {
//             return res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
//         }
//         res.status(200).json({ success: true, message: 'Inicio de sesión exitoso', user: { nombre: user.Nombre } });
//     } catch (err) {
//         console.error('Error al verificar el inicio de sesión:', err);
//         res.status(500).json({ success: false, message: 'Error del servidor' });
//     }
// });
//registro de Usuarios nuevos 
app.post('/api/register', async (req, res) => {
    const { username, password, rol } = req.body;

    try {
        const existingUser = await sql.query`
            SELECT ID FROM Usuarios WHERE Nombre = ${username}
        `;
        if (existingUser.recordset.length > 0) {
            return res.status(400).json({ success: false, message: 'El usuario ya existe' });
        }
        const roleResult = await sql.query`
            SELECT ID FROM Roles WHERE Nombre = ${rol}
        `;
        if (roleResult.recordset.length === 0) {
            return res.status(400).json({ success: false, message: 'Rol inválido' });
        }
        const rolID = roleResult.recordset[0].ID;
        const hashedPassword = await bcrypt.hash(password, 10);
        await sql.query`
            INSERT INTO Usuarios (Nombre, Password, RolID)
            VALUES (${username}, ${hashedPassword}, ${rolID})
        `;
        res.status(201).json({ success: true, message: 'Usuario registrado correctamente' });
    } catch (err) {
        // console.error('Error al registrar usuario:', err);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

// Ruta para los sismos
app.get('/api/sismos', async (req, res) => {
    const { rango } = req.query;
    let fechaFiltro;

    if (rango === '1') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 1);
    } else if (rango === '3') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 3);
    } else if (rango === '6') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 6);
    } else if (rango === '12') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 12);
    }

    try {
        let query = 'SELECT Magnitud, FechaHora, Epicentro, Profundidad FROM Sismos';
        const request = new sql.Request();

        if (fechaFiltro) {
            query += ' WHERE FechaHora >= @fechaFiltro';
            request.input('fechaFiltro', sql.DateTime, fechaFiltro);
        }

        query += ' ORDER BY FechaHora DESC';

        const result = await request.query(query);
        const sismos = result.recordset.map((sismo) => {
            const fechaHora = new Date(sismo.FechaHora);
            return {
                magnitud: sismo.Magnitud,
                fecha: fechaHora.toISOString().split('T')[0], 
                hora: fechaHora.toISOString().split('T')[1].slice(0, 8), 
                epicentro: sismo.Epicentro,
                profundidad: sismo.Profundidad ? `${sismo.Profundidad} km` : 'N/A',
            };
        });
        res.json(sismos);
    } catch (err) {
        console.error('Error al obtener los sismos:', err);
        res.status(500).send('Error al obtener los datos de sismos');
    }
});
// Ruta para los sismos con latitud y longitud
app.get('/api/sismos/latlong', async (req, res) => {
    try {
        const query = `
            SELECT TOP 10 Magnitud, FechaHora, Epicentro, Profundidad, Latitud, Longitud
            FROM Sismos
            ORDER BY FechaHora DESC
        `;

        const request = new sql.Request();
        const result = await request.query(query);

        const sismos = result.recordset.map((sismo) => {
            const fechaHora = new Date(sismo.FechaHora);
            return {
                magnitud: sismo.Magnitud,
                fecha: fechaHora.toISOString().split('T')[0], 
                hora: fechaHora.toISOString().split('T')[1].slice(0, 8), 
                epicentro: sismo.Epicentro,
                profundidad: sismo.Profundidad ? `${sismo.Profundidad} km` : 'N/A',
                latitud: sismo.Latitud, 
                longitud: sismo.Longitud
            };
        });
        res.json(sismos);
    } catch (err) {
        console.error('Error al obtener los sismos:', err);
        res.status(500).send('Error al obtener los datos de sismos');
    }
});
// Ruta para activaciones
app.get('/api/activaciones', async (req, res) => {
    const { rango, nombre, tipo } = req.query;
    let fechaFiltro;
    if (rango === '1') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 1);
    } else if (rango === '3') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 3);
    } else if (rango === '6') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 6);
    } else if (rango === '12') {
        fechaFiltro = new Date();
        fechaFiltro.setMonth(fechaFiltro.getMonth() - 12);
    }

    try {
        let query = 'SELECT Nombre, Tipo, FechaHora FROM Activaciones';
        let conditions = [];
        const request = new sql.Request();

        if (fechaFiltro) {
            conditions.push('FechaHora >= @fechaFiltro');
            request.input('fechaFiltro', sql.DateTime, fechaFiltro);
        }

        if (nombre) {
            conditions.push('Nombre = @nombre');
            request.input('nombre', sql.VarChar, nombre);
        }

        if (tipo) {
            conditions.push('Tipo = @tipo');
            request.input('tipo', sql.VarChar, tipo);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY FechaHora DESC';

        const result = await request.query(query);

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
//Borrar Parametros por ID
app.delete('/api/parametros/d/:id', async (req, res) => {
    const { id } = req.params;
    try {
      await sql.query`DELETE FROM Parametros WHERE ID = ${id}`;
      res.status(200).send('Parámetro eliminado correctamente');
    } catch (err) {
      console.error('Error al eliminar el parámetro:', err);
      res.status(500).send('Error al eliminar el parámetro');
    }
  });
//Antualizar Parametros
app.put('/api/parametros/:id', async (req, res) => {
    const { id } = req.params;
    const { Intensidad1, Intensidad2, Intensidad3, radio } = req.body;
  
    try {
      await sql.query`
        UPDATE Parametros
        SET Radio = ${radio}, 
            Intensidad1 = ${Intensidad1},
            Intensidad2 = ${Intensidad2},
            Intensidad3 = ${Intensidad3}
        WHERE ID = ${id}
      `;
      res.status(200).send('Parámetro actualizado correctamente');
    } catch (err) {
      console.error('Error al actualizar el parámetro:', err);
      res.status(500).send('Error al actualizar el parámetro');
    }
  });
// Rura para Paraemtros
app.get('/api/parametros', async (req, res) => {
    try {
      const result = await sql.query('SELECT * FROM Parametros');
      const parametros = result.recordset.map((parametro) => ({
        id: parametro.ID,
        Intensidad1: parametro.Intensidad1,
        Intensidad2: parametro.Intensidad2,
        Intensidad3: parametro.Intensidad3,
        radio: parametro.Radio,
        fuerte: parametro.Intensidad1 === 'Rojo',
        moderado: parametro.Intensidad2 === 'Amarillo',
        ligero: parametro.Intensidad3 === 'Azul',
      }));
      res.json(parametros);
    } catch (err) {
      console.error('Error al obtener los parámetros:', err);
      res.status(500).send('Error al obtener los parámetros');
    }
  });
  //Insert de parametros
  app.post('/api/parametros/insert', async (req, res) => {
    const { Intensidad1, Intensidad2, Intensidad3, radio } = req.body;
  
    try {
      await sql.query`
        INSERT INTO Parametros (Radio, Intensidad1, Intensidad2, Intensidad3)
        VALUES (${radio}, ${Intensidad1}, ${Intensidad2}, ${Intensidad3})
      `;
      res.status(200).send('Nuevo parámetro agregado correctamente');
    } catch (err) {
      console.error('Error al agregar el nuevo parámetro:', err);
      res.status(500).send('Error al agregar el nuevo parámetro');
    }
  });

// Ruta para señales de "Control Conectado", "Encendido Torreta" y "Sirena"
app.post('/api/esp32/senal', async (req, res) => {
    const { alertType, nombre, tipo } = req.body;
    // console.log(req.body);
    try {
        const tiposValidos = ['ControlConectado', 'EncendidoTorreta', 'Sirena', 'check-in'];
        if (!tiposValidos.includes(alertType)) {
            return res.status(400).send('Tipo de señal no válida');
        }

        if (alertType === 'check-in') {
            lastCheckInTimes[nombre] = Date.now();
            console.log(`Check-in recibido de ${nombre}`);
            broadcast({ nombre, alertType: 'check-in' });
            res.status(200).send('Check-in recibido');
        } else {
            broadcast({ nombre, alertType });
            console.log(`Señal ${tipo} recibida y enviada al cliente WebSocket`);
            res.status(200).send(`Señal ${tipo} recibida y enviada correctamente`);
        }
    } catch (err) {
        console.error('Error al procesar la señal del ESP32:', err);
        res.status(500).send('Error al procesar la señal del ESP32');
    }
});

// Ruta para manejar alertas y señales de "check-in"
app.post('/api/esp32/alert', async (req, res) => {
    const { alertType, nombre, tipo } = req.body;
    const fechaHora = new Date();
    // console.log(req.body);

    try {
        if (alertType === 'Alertamiento' || alertType === 'Evacuacion') {
            await sql.query`
                INSERT INTO Activaciones (Nombre, Tipo, FechaHora)
                VALUES (${nombre}, ${tipo}, ${fechaHora})
            `;
            console.log(`Activación guardada: Nombre=${nombre}, Tipo=${tipo}, FechaHora=${fechaHora}`);

            axios.post('http://192.168.71.146/activate-sir', { alertType })
                .then(() => {
                    console.log(`Señal enviada al ESP32 inicial: ${alertType}`);
                    res.status(200).send(`Señal ${alertType} redirigida correctamente`);
                })
                .catch(error => {
                    console.error('Error al enviar la señal al ESP32 inicial:', error);
                    res.status(500).send('Error al redirigir la señal');
                });
              
            broadcast({ nombre, tipo });
        } else if (alertType === 'check-in') {
            lastCheckInTimes[nombre] = Date.now();

            broadcast({ nombre, alertType: 'check-in' });
            res.status(200).send('Check-in recibido');
        } else {
            res.status(400).send('Señal no válida');
        }
    } catch (err) {
        console.error('Error al procesar la señal del ESP32:', err);
        res.status(500).send('Error al procesar la señal del ESP32');
    }
});

const checkInMonitor = () => {
    const now = Date.now();
    Object.keys(lastCheckInTimes).forEach((nombre) => {
        if (now - lastCheckInTimes[nombre] > CHECK_IN_INTERVAL) {
            console.warn(`No se ha recibido señal de check-in de ${nombre}`);
            broadcast({ nombre, alertType: 'no-check-in' }); 
        }
    });
};

setInterval(checkInMonitor, 30 * 1000);
// Señal de API-Telegram
app.post('/api/sismo-alert', async (req, res) => {
    const { mensaje } = req.body;
    if (mensaje) {
        console.log("Alerta recibida:", mensaje);

        const [epicentro, estado, intensidad] = mensaje.split(',').map(part => part.trim());
        //console.log("Datos extraidos:", { epicentro, estado, intensidad });

        if (epicentro && estado && intensidad) {
            const nombre = 'Sismo';
            const tipo = 'Evacuación';
            const fechaHora = new Date();

            const epicentroValue = epicentro && epicentro.trim() !== '' ? epicentro : null;
            const estadoValue = estado && estado.trim() !== '' ? estado : null;
            const intensidadValue = intensidad && intensidad.trim() !== '' ? intensidad : null;

            try {
                const activacionResult = await sql.query`
                    INSERT INTO Activaciones (Nombre, Tipo, FechaHora)
                    OUTPUT INSERTED.FechaHora
                    VALUES (${nombre}, ${tipo}, ${fechaHora})
                `;
                const activacionFechaHora = activacionResult.recordset[0].FechaHora;
                if (epicentroValue || estadoValue || intensidadValue) {
                    await sql.query`
                        INSERT INTO DataSasla (Epicentro, Estado, Intensidad, ActFechaHora)
                        VALUES (${epicentroValue}, ${estadoValue}, ${intensidadValue}, ${activacionFechaHora})
                    `;
                }

                // console.log(`Activación guardada: Nombre=${nombre}, Tipo=${tipo}, FechaHora=${fechaHora}`);
                // console.log(`Datos de Sismo guardados: Epicentro=${epicentroValue}, Estado=${estadoValue}, Intensidad=${intensidadValue}, ActFechaHora=${activacionFechaHora}`);

                try {
                    // Enviar señal al ESP32
                    await axios.post('http://192.168.71.146/activate-sir', { alertType: nombre });
                    console.log(`Señal enviada al ESP32 inicial: ${nombre}`);
                    res.status(200).send(`Señal ${nombre} redirigida correctamente`);
                    broadcast({alertType: nombre})
                } catch (error) {
                    console.error('Error al enviar la señal al ESP32 inicial:', error);
                    res.status(500).send('Error al redirigir la señal');
                }
            } catch (error) {
                console.error('Error en la base de datos:', error);
                res.status(500).send('Error en la base de datos');
            }
        } else {
            console.error('No se pudieron extraer todos los datos necesarios del mensaje');
            res.status(400).send('Faltan datos en el mensaje recibido');
        }
    } else {
        console.error('No se recibió mensaje de alerta');
        res.status(400).send('No se recibió un mensaje de alerta');
    }
});

// Ruta para simso de SSN
app.post('/api/ssnsismos', async (req, res) => {
    const { magnitud, epicentro, fecha_hora, latitud, longitud, profundidad} = req.body;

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




app.listen(PORT, () => {
    console.log(`Servidor HTTP corriendo en http://localhost:${PORT}`);
});

console.log(`Servidor WebSocket corriendo en ws://localhost:${WS_PORT}`);