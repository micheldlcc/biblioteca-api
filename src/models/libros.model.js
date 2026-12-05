const db = require('../config/db');

const porId = (id) => db.prepare('SELECT * FROM libros WHERE id = ?').get(id);

const todos = (autor) =>
  autor
    ? db.prepare('SELECT * FROM libros WHERE autor LIKE ?').all(`%${autor}%`)
    : db.prepare('SELECT * FROM libros').all();

const crear = ({ titulo, autor, anio, isbn }) => {
  const r = db
    .prepare('INSERT INTO libros (titulo, autor, anio, isbn) VALUES (?, ?, ?, ?)')
    .run(titulo, autor, anio ?? null, isbn ?? null);
  return porId(r.lastInsertRowid);
};

const actualizar = (id, { titulo, autor, anio, isbn }) => {
  db.prepare('UPDATE libros SET titulo = ?, autor = ?, anio = ?, isbn = ? WHERE id = ?')
    .run(titulo, autor, anio ?? null, isbn ?? null, id);
  return porId(id);
};

const eliminar = (id) => db.prepare('DELETE FROM libros WHERE id = ?').run(id).changes;

module.exports = { porId, todos, crear, actualizar, eliminar };
