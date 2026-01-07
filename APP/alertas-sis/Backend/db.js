const sql = require('mssql');

const dbConfig = {
    user: "",
    password: '',
    server: "",
    database: '',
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
