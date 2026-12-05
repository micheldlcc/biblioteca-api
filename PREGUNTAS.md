# Preguntas de aprendizaje

Autor: Edgar Michel De La Cruz Castañeda

## 1. ¿Qué es una API REST y qué diferencia hay entre GET, POST, PUT y DELETE?

Una API REST permite que un cliente consulte o modifique recursos mediante peticiones HTTP. En esta práctica los recursos son libros y préstamos. GET consulta información; POST crea un registro; PUT actualiza un libro o registra una devolución; DELETE elimina un libro. Cada respuesta indica el resultado mediante un código HTTP.

## 2. ¿Qué es un middleware en Express? Da un ejemplo usado en la práctica.

Es una función que participa en el procesamiento de una petición. Puede revisar datos, responder o llamar a next() para continuar. El logger registra el método y la ruta; express.json() interpreta el cuerpo JSON. El middleware de errores centraliza las respuestas con el formato { "error": "mensaje" }.

## 3. ¿Por qué usamos .env y por qué no debe subirse a GitHub?

El archivo .env separa la configuración del código. Aquí contiene PORT y DB_FILE. En otros entornos puede incluir contraseñas o claves, por eso se excluye con .gitignore. El repositorio incluye .env.example para mostrar las variables necesarias sin publicar secretos.

## 4. ¿Qué diferencia hay entre 400, 404 y 409? ¿Dónde se usaron?

400 significa que los datos enviados no son válidos, por ejemplo un libro sin autor. 404 indica que el recurso no existe, como /api/libros/9999. 409 señala un conflicto con el estado actual: ISBN duplicado, libro ya prestado o préstamo ya devuelto.

## 5. ¿Qué es una llave foránea y qué problema resuelve entre libros y préstamos?

Una llave foránea relaciona un registro con otro que debe existir. prestamos.libro_id apunta a libros.id. Con foreign_keys activado, SQLite impide préstamos que apunten a libros inexistentes y evita borrar un libro con historial de préstamos, conservando la integridad de la información.

## 6. ¿Qué ventajas tiene separar rutas, controladores y modelos?

Las rutas relacionan cada dirección y método HTTP con una función. Los controladores validan y deciden qué respuesta devolver. Los modelos ejecutan las consultas a SQLite. Esta separación permite ubicar errores y cambiar una parte sin mezclar toda la aplicación en un solo archivo.

## 7. ¿Qué es una inyección SQL y cómo se evitó?

Es un ataque que intenta convertir datos enviados por el usuario en instrucciones SQL. Las consultas de esta práctica usan parámetros con signos de interrogación y pasan los valores mediante run(), get() o all(). Así los datos no se concatenan dentro de la instrucción SQL.

## 8. ¿Qué diferencia hay entre git commit, git push y un Pull Request?

Un commit guarda una versión local con un mensaje descriptivo. Un push envía los commits a GitHub. Un Pull Request propone integrar los cambios de una rama en otra, permite revisarlos y deja registro de su unión. La lógica de préstamos se desarrolló en feature/prestamos.

## 9. ¿Qué dificultad fue la más grande de la práctica y cómo se resolvió?

La dificultad técnica principal fue mantener sincronizados el préstamo y la disponibilidad del libro. Se resolvió usando una transacción para registrar el préstamo y marcar el libro como no disponible, y otra para registrar la devolución y liberarlo. Las pruebas verifican ambos cambios y rechazan préstamos duplicados o devoluciones repetidas.

## 10. Si esta API fuera a producción, ¿qué le faltaría?

Haría falta autenticar usuarios y definir permisos, usar HTTPS, limitar peticiones, respaldar la base de datos y agregar monitoreo y despliegue automatizado. Aunque ya hay pruebas automáticas del flujo principal, convendría ampliar la cobertura, probar concurrencia y definir reglas como fechas de vencimiento y límites de préstamos por usuario.
