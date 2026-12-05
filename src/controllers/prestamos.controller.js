const Prestamo = require('../models/prestamos.model');
const Libro = require('../models/libros.model');
const HttpError = require('../utils/httpError');

exports.listar = (req, res) => res.json(Prestamo.todos());
exports.crear = (req, res) => {
  const { libro_id, nombre_usuario } = req.body || {};
  if (!Number.isInteger(libro_id) || libro_id <= 0 ||
      typeof nombre_usuario !== 'string' || !nombre_usuario.trim()) {
    throw new HttpError(400, 'libro_id y nombre_usuario son obligatorios y deben ser validos');
  }
  const libro = Libro.porId(libro_id);
  if (!libro) throw new HttpError(404, 'Libro no encontrado');
  if (!libro.disponible) throw new HttpError(409, 'El libro no esta disponible');
  res.status(201).json(Prestamo.prestar(libro_id, nombre_usuario.trim()));
};
exports.devolver = (req, res) => {
  const prestamo = Prestamo.porId(req.params.id);
  if (!prestamo) throw new HttpError(404, 'Prestamo no encontrado');
  if (prestamo.fecha_devolucion) throw new HttpError(409, 'El prestamo ya fue devuelto');
  res.json(Prestamo.devolver(prestamo.id, prestamo.libro_id));
};
