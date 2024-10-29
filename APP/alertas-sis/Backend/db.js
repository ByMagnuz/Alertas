const sql = require('mssql');

const dbConfig = {
    user: "usr_alarm_testings",
    password: 'MaximaSensacion@',
    server: "192.168.10.58",
    database: 'Sistema_Alarma',
    options: {
        encrypt: false, // para SSL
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
