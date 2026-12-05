const Database = require('better-sqlite3');

const db = new Database(process.env.DB_FILE || 'biblioteca.db');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS libros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    anio INTEGER,
    isbn TEXT UNIQUE,
    disponible INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS prestamos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    libro_id INTEGER NOT NULL REFERENCES libros(id),
    nombre_usuario TEXT NOT NULL,
    fecha_prestamo TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion TEXT
  );
`);

module.exports = db;
