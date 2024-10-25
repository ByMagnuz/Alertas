const express = require('express');
const cors = require('cors');
const { connectDB, sql } = require('./db'); 

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Conectar a la base de datos
connectDB();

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

// Ruta para las activaciones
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

// Ruta para los parámetros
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

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
