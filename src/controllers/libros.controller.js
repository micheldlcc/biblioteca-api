const Libro = require('../models/libros.model');
const HttpError = require('../utils/httpError');

const validar = ({ titulo, autor } = {}) => {
  if (!titulo || !autor) throw new HttpError(400, 'titulo y autor son obligatorios');
};

const traducirErrorDb = (err) => {
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new HttpError(409, 'El ISBN ya existe');
  if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    throw new HttpError(409, 'El libro tiene prestamos registrados');
  }
  throw err;
};

exports.listar = (req, res) => res.json(Libro.todos(req.query.autor));

exports.obtener = (req, res) => {
  const libro = Libro.porId(req.params.id);
  if (!libro) throw new HttpError(404, 'Libro no encontrado');
  res.json(libro);
};

exports.crear = (req, res) => {
  validar(req.body);
  try {
    res.status(201).json(Libro.crear(req.body));
  } catch (err) {
    traducirErrorDb(err);
  }
};

exports.actualizar = (req, res) => {
  if (!Libro.porId(req.params.id)) throw new HttpError(404, 'Libro no encontrado');
  validar(req.body);
  try {
    res.json(Libro.actualizar(req.params.id, req.body));
  } catch (err) {
    traducirErrorDb(err);
  }
};

exports.eliminar = (req, res) => {
  try {
    if (Libro.eliminar(req.params.id) === 0) throw new HttpError(404, 'Libro no encontrado');
  } catch (err) {
    traducirErrorDb(err);
  }
  res.status(204).send();
};
