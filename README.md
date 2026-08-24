# backend-universidad


Ivo Giuliano Cappetto

Servidor HTTP con Node.js + TypeScript. Extiende el servidor del punto 7 (endpoint `/salud`)
agregando `GET /estudiantes/:id`, desarrollado con técnica XP (test primero, código después).

## Instalación

```
npm install
```

## Ejecutar el servidor

```
npm start
```

Queda disponible en `http://localhost:3000`.

## Correr los tests

```
npm test
```

## Endpoints

- `GET /salud` → 200, estado del servidor.
- `GET /estudiantes/:id` → 200 y el estudiante si existe; 404 si no existe; 400 si `:id` no es numérico.
- `POST /estudiantes` → 201 y el estudiante creado; 400 si falta `nombre` o el JSON es inválido.
- Cualquier otra ruta → 404.

## Pruebas manuales (curl)

```
curl -i http://localhost:3000/estudiantes/1
curl -i http://localhost:3000/estudiantes/999
curl -i http://localhost:3000/estudiantes/abc

curl -i -X POST http://localhost:3000/estudiantes \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Marcos Ruiz","activo":true}'

curl -i -X POST http://localhost:3000/estudiantes \
  -H "Content-Type: application/json" \
  -d '{"activo":true}'
```

## Pruebas manuales (Postman)

1. GET a `http://localhost:3000/estudiantes/1` → 200 y el JSON del estudiante.
2. GET con id `999` → 404 con `{"error":"Estudiante no encontrado"}`.
3. GET con id `abc` → 400 con `{"error":"Id inválido"}`.
4. POST a `http://localhost:3000/estudiantes`, body raw JSON `{"nombre":"Marcos Ruiz","activo":true}`,
   header `Content-Type: application/json` → 201 y el estudiante creado con su nuevo `id`.
5. Repetir el POST sin el campo `nombre` → 400 con `{"error":"El campo nombre es requerido"}`.

## Proceso XP seguido

**Endpoint GET /estudiantes/:id**
1. Rojo: se escribieron los tests antes de tocar `servidor.ts` (3 de 5 fallaban).
2. Verde: se implementó la validación de id y la búsqueda hasta que los 5 tests pasaron.
3. Refactor: se extrajo `enviarJson` para no repetir `writeHead` + `JSON.stringify`.

**Endpoint POST /estudiantes**
1. Rojo: se agregaron 3 tests nuevos (crear estudiante, nombre faltante, JSON inválido)
   antes de tocar el código; al correr `npm test` fallaban esos 3 (5 pass, 3 fail).
2. Verde: se agregó `leerCuerpo` para leer el body de la request, validación de `nombre`
   y generación de un `id` incremental, hasta que los 8 tests pasaron.
