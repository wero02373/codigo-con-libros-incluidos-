// database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Crea la base de datos en la raíz
const dbPath = path.resolve(__dirname, 'usuarios.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error al conectar con la BD:', err.message);
    } else {
        console.log('Base de datos SQLite conectada.');
        initDb();
    }
});

function initDb() {
    // Crea tabla de usuarios: Matricula única y contraseña
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        matricula TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )`);
}

module.exports = db;