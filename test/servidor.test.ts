import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { crearServidor } from "../src/servidor.ts";

let servidor: Server;
let baseUrl: string;

before(async () => {
  servidor = crearServidor();
  await new Promise<void>((resolve) => {
    servidor.listen(0, () => resolve());
  });
  const direccion = servidor.address();
  const puerto = typeof direccion === "object" && direccion ? direccion.port : 0;
  baseUrl = `http://localhost:${puerto}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET /salud responde 200 con estado ok", async () => {
  const respuesta = await fetch(`${baseUrl}/salud`);
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.equal(cuerpo.estado, "ok");
});

test("GET /estudiantes/:id responde 200 con el estudiante cuando existe", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes/1`);
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.equal(cuerpo.id, 1);
  assert.equal(cuerpo.nombre, "Ana Pérez");
});

test("GET /estudiantes/:id responde 404 cuando el id no existe", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes/999`);
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 404);
  assert.equal(cuerpo.error, "Estudiante no encontrado");
});

test("GET /estudiantes/:id responde 400 cuando el id no es numérico", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes/abc`);
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 400);
  assert.equal(cuerpo.error, "Id inválido");
});

test("POST /estudiantes responde 201 y crea el estudiante", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: "Marcos Ruiz", activo: true })
  });
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 201);
  assert.equal(cuerpo.nombre, "Marcos Ruiz");
  assert.equal(typeof cuerpo.id, "number");

  const consulta = await fetch(`${baseUrl}/estudiantes/${cuerpo.id}`);
  assert.equal(consulta.status, 200);
});

test("POST /estudiantes responde 400 si falta el nombre", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activo: true })
  });
  const cuerpo = await respuesta.json();

  assert.equal(respuesta.status, 400);
  assert.equal(cuerpo.error, "El campo nombre es requerido");
});

test("POST /estudiantes responde 400 si el cuerpo no es JSON válido", async () => {
  const respuesta = await fetch(`${baseUrl}/estudiantes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "esto no es json"
  });

  assert.equal(respuesta.status, 400);
});

test("ruta desconocida responde 404", async () => {
  const respuesta = await fetch(`${baseUrl}/ruta-inexistente`);
  assert.equal(respuesta.status, 404);
});
