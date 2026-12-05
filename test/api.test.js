const { test, after } = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_FILE = ':memory:';
const app = require('../src/app');
const db = require('../src/config/db');
let server;
let base;
const ready = new Promise(resolve => {
  server = app.listen(0, '127.0.0.1', () => {
    base = `http://127.0.0.1:${server.address().port}/api`;
    resolve();
  });
});
after(async () => { await new Promise(r => server.close(r)); db.close(); });
const results = [];
async function request(method, path, body, status, label) {
  await ready;
  const r = await fetch(base + path, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  const data = text ? JSON.parse(text) : null;
  assert.equal(r.status, status, `${method} ${path}: ${text}`);
  if (status >= 400) assert.equal(typeof data.error, 'string');
  results.push({ label, method, path, request: body, status: r.status, response: data });
  return data;
}
test('CRUD, prestamos, devoluciones y errores de la biblioteca', async () => {
  const libro = await request('POST','/libros',{titulo:'El Aleph',autor:'Jorge Luis Borges',anio:1949,isbn:'111'},201,'Crear libro');
  assert.equal(libro.disponible,1);
  assert.equal((await request('GET','/libros',undefined,200,'Listar libros')).length,1);
  assert.equal((await request('GET','/libros?autor=Borges',undefined,200,'Filtrar por autor')).length,1);
  assert.equal((await request('GET','/libros?autor=Cervantes',undefined,200,'Filtro sin coincidencias')).length,0);
  await request('GET',`/libros/${libro.id}`,undefined,200,'Consultar libro');
  await request('PUT',`/libros/${libro.id}`,{titulo:'El Aleph (edicion revisada)',autor:'Jorge Luis Borges',anio:1949,isbn:'111'},200,'Actualizar libro');
  await request('POST','/libros',{titulo:'Sin autor'},400,'Falta autor');
  await request('POST','/libros',{titulo:'   ',autor:'Borges'},400,'Titulo vacio');
  await request('POST','/libros',{titulo:'Otro',autor:'Alguien',isbn:'111'},409,'ISBN duplicado');
  await request('GET','/libros/9999',undefined,404,'Libro inexistente');
  await request('POST','/prestamos',{},400,'Prestamo sin datos');
  await request('POST','/prestamos',{libro_id:9999,nombre_usuario:'Ana'},404,'Prestar libro inexistente');
  const p = await request('POST','/prestamos',{libro_id:libro.id,nombre_usuario:'Ana'},201,'Registrar prestamo');
  assert.equal((await request('GET',`/libros/${libro.id}`,undefined,200,'Disponibilidad durante prestamo')).disponible,0);
  await request('POST','/prestamos',{libro_id:libro.id,nombre_usuario:'Luis'},409,'Libro no disponible');
  const lista = await request('GET','/prestamos',undefined,200,'Listar prestamos');
  assert.equal(lista.length,1); assert.ok(lista[0].titulo);
  await request('DELETE',`/libros/${libro.id}`,undefined,409,'No eliminar historial relacionado');
  const dev = await request('PUT',`/prestamos/${p.id}/devolver`,undefined,200,'Devolver libro');
  assert.ok(dev.fecha_devolucion);
  assert.equal((await request('GET',`/libros/${libro.id}`,undefined,200,'Disponibilidad despues de devolver')).disponible,1);
  await request('PUT',`/prestamos/${p.id}/devolver`,undefined,409,'Devolucion repetida');
  await request('PUT','/prestamos/9999/devolver',undefined,404,'Prestamo inexistente');
  const temp = await request('POST','/libros',{titulo:'Libro temporal',autor:'Autor temporal'},201,'Crear libro para eliminar');
  await request('DELETE',`/libros/${temp.id}`,undefined,204,'Eliminar libro');
  await request('GET',`/libros/${temp.id}`,undefined,404,'Verificar eliminacion');
  await request('GET','/ruta-inexistente',undefined,404,'Ruta inexistente');
  const bad = await fetch(base+'/libros',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(bad.status,400); assert.equal(typeof (await bad.json()).error,'string');
  if (process.env.EVIDENCE_FILE) require('node:fs').writeFileSync(process.env.EVIDENCE_FILE, JSON.stringify(results,null,2));
  console.log(`${results.length + 1} peticiones verificadas; cambios de disponibilidad e integridad comprobados.`);
});
