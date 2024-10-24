const express = require('express');
const bodyParser = require('body-parser');
const sql = require('mssql');

const app = express();
app.use(bodyParser.json());

// Configuración de la conexión a SQL Server
const dbConfig = {
  user: 'tu_usuario',       // Usuario de SQL Server
  password: 'tu_contraseña', // Contraseña de SQL Server
  server: 'localhost',       // Dirección del servidor
  database: 'tu_base_de_datos', // Nombre de la base de datos
  options: {
    encrypt: true,           // Habilitar si usas conexiones seguras
    trustServerCertificate: true // Si estás en desarrollo o no tienes un certificado SSL
  }
};

// Conectar a SQL Server
sql.connect(dbConfig).then(pool => {
  if (pool.connected) {
    console.log('Conectado a SQL Server');
  }

  // Ruta para obtener datos de dos tablas
  app.get('/api/datos', async (req, res) => {
    try {
      const result1 = await pool.request().query('SELECT magnitud, fecha, hora, epicentro, profundidad FROM historial_sismos');
      const result2 = await pool.request().query('SELECT nombre, tipo, fecha, hora FROM historial_activaciones');

      res.json({
        tabla1: result1.recordset,
        tabla2: result2.recordset
      });
    } catch (err) {
      console.error(err);
      res.status(500).send('Error al obtener datos');
    }
  });

  // Ruta para actualizar datos en una tabla
  app.put('/api/actualizar', async (req, res) => {
    const { id, nuevoValor } = req.body;

    try {
      const result = await pool.request()
        .input('id', sql.Int, id)
        .input('nuevoValor', sql.VarChar, nuevoValor)
        .query('UPDATE Parametros SET columna = @nuevoValor WHERE id = @id');

      res.json({ mensaje: 'Tabla actualizada correctamente' });
    } catch (err) {
      console.error(err);
      res.status(500).send('Error al actualizar la tabla');
    }
  });

  // Ruta para recibir datos de los 8 módulos ESP32
  app.post('/api/esp32', async (req, res) => {
    try {
      const { moduloId, estado } = req.body;
      console.log(`Recibido del módulo ${moduloId}: ${estado}`);

      // Realizar alguna lógica en la base de datos si es necesario

      res.json({ mensaje: 'Datos recibidos correctamente' });
    } catch (err) {
      console.error(err);
      res.status(500).send('Error al recibir datos del módulo');
    }
  });

  // Ruta para manejar el módulo especial que envía y recibe datos
  app.get('/api/moduloEspecial/:id', async (req, res) => {
    const moduloId = req.params.id;

    try {
      // Lógica para obtener datos del módulo
      const result = await pool.request()
        .input('moduloId', sql.Int, moduloId)
        .query('SELECT * FROM ModuloEspecial WHERE id = @moduloId');

      res.json(result.recordset);
    } catch (err) {
      console.error(err);
      res.status(500).send('Error al obtener datos del módulo especial');
    }
  });

  app.post('/api/moduloEspecial', async (req, res) => {
    const { moduloId, accion } = req.body;

    try {
      console.log(`Acción para el módulo ${moduloId}: ${accion}`);
      // Lógica para actualizar o enviar datos al módulo

      res.json({ mensaje: 'Acción enviada al módulo correctamente' });
    } catch (err) {
      console.error(err);
      res.status(500).send('Error al enviar datos al módulo especial');
    }
  });

}).catch(err => {
  console.error('Error al conectar a SQL Server', err);
});

// Iniciar el servidor
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
