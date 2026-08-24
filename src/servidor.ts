import { createServer, type Server } from "node:http";

interface Estudiante {
  id: number;
  nombre: string;
  activo: boolean;
}

const estudiantes: Estudiante[] = [
  { id: 1, nombre: "Ana Pérez", activo: true },
  { id: 2, nombre: "Luis Gómez", activo: true },
  { id: 3, nombre: "Carla Díaz", activo: false }
];

function enviarJson(
  respuesta: import("node:http").ServerResponse,
  codigo: number,
  cuerpo: unknown
): void {
  respuesta.writeHead(codigo);
  respuesta.end(JSON.stringify(cuerpo));
}

function leerCuerpo(solicitud: import("node:http").IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let datos = "";
    solicitud.on("data", (fragmento) => {
      datos += fragmento;
    });
    solicitud.on("end", () => resolve(datos));
    solicitud.on("error", reject);
  });
}

export function crearServidor(): Server {
  return createServer(async (solicitud, respuesta) => {
    respuesta.setHeader("Content-Type", "application/json; charset=utf-8");

    if (solicitud.method === "GET" && solicitud.url === "/salud") {
      enviarJson(respuesta, 200, {
        estado: "ok",
        fecha: new Date().toISOString()
      });
      return;
    }

    const coincidencia = solicitud.url?.match(/^\/estudiantes\/([^/]+)$/);
    if (solicitud.method === "GET" && coincidencia) {
      const idTexto = coincidencia[1];
      const id = Number(idTexto);

      if (!Number.isInteger(id)) {
        enviarJson(respuesta, 400, { error: "Id inválido" });
        return;
      }

      const estudiante = estudiantes.find((e) => e.id === id);
      if (!estudiante) {
        enviarJson(respuesta, 404, { error: "Estudiante no encontrado" });
        return;
      }

      enviarJson(respuesta, 200, estudiante);
      return;
    }

    if (solicitud.method === "POST" && solicitud.url === "/estudiantes") {
      let cuerpo: unknown;
      try {
        const texto = await leerCuerpo(solicitud);
        cuerpo = JSON.parse(texto || "{}");
      } catch {
        enviarJson(respuesta, 400, { error: "Cuerpo JSON inválido" });
        return;
      }

      const datos = cuerpo as { nombre?: unknown; activo?: unknown };
      if (typeof datos.nombre !== "string" || datos.nombre.trim() === "") {
        enviarJson(respuesta, 400, { error: "El campo nombre es requerido" });
        return;
      }

      const nuevoId = estudiantes.length > 0
        ? Math.max(...estudiantes.map((e) => e.id)) + 1
        : 1;
      const nuevoEstudiante: Estudiante = {
        id: nuevoId,
        nombre: datos.nombre,
        activo: typeof datos.activo === "boolean" ? datos.activo : true
      };
      estudiantes.push(nuevoEstudiante);

      enviarJson(respuesta, 201, nuevoEstudiante);
      return;
    }

    enviarJson(respuesta, 404, { error: "Recurso no encontrado" });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const puerto = Number(process.env.PORT ?? 3000);
  crearServidor().listen(puerto, () => {
    console.log(`Servidor disponible en http://localhost:${puerto}`);
  });
}
