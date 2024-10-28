const sql = require('mssql');

const dbConfig = {
    user: "Administrador",
    password: 'Magnus1',
    server: "192.168.1.69",
    database: 'Alarmas',
    options: {
        encrypt: true, // para SSL
        trustServerCertificate: true, // por si no tiene SSL
    },
};

// Conectar a la base de datos
const connectDB = async () => {
    try {
        await sql.connect(dbConfig);
        console.log('Conectado a la base de datos');
    } catch (err) {
        console.error('Error al conectar a la base de datos:', err);
    }
};

module.exports = {
    connectDB, 
    sql,
};
