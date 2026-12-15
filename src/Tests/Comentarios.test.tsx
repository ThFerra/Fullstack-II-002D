// @vitest-environment jsdom
// Pruebas de los comentarios de "Contáctanos": se guardan en contacto-service y el ADMIN los gestiona en su panel
import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";

import { escribir, iniciarSesion, irA, prepararBackend, renderApp } from "./helpers";

afterEach(() => {
    cleanup();
});

// Un visitante (sin sesión) deja un comentario desde el formulario de contacto
async function enviarComentario(nombre: string, correo: string, mensaje: string) {
    irA("Contacto");
    escribir(screen.getByLabelText("Nombre"), nombre);
    escribir(screen.getByLabelText("Correo"), correo);
    escribir(screen.getByLabelText("Mensaje"), mensaje);
    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));
    await screen.findByText("Consulta enviada correctamente.");
}

function bandeja() {
    const titulo = screen.getByRole("heading", { name: /Comentarios de clientes/ });
    return within(titulo.closest("section") as HTMLElement);
}

// 21
test("el comentario que deja un visitante queda guardado y el ADMIN lo ve en su panel", async () => {
    const backend = prepararBackend();
    renderApp();
    await enviarComentario("Pedro Soto", "pedro@correo.cl", "¿Tienen cemento en stock?");
    expect(backend.consultas).toHaveLength(1);

    iniciarSesion("admin@losmaestros.cl", "Admin123");

    expect(await screen.findByText("¿Tienen cemento en stock?")).toBeTruthy();
    expect(bandeja().getByText("Pedro Soto")).toBeTruthy();
    expect(bandeja().getByText("1 pendiente")).toBeTruthy();
    const lectura = backend.llamadas.find((l) => l.method === "GET" && l.ruta === "/api/contacto");
    expect(lectura?.token).toBe("token:admin@losmaestros.cl");
});

// 22
test("el ADMIN responde un comentario: valida que no esté vacía y luego queda como Respondida", async () => {
    const backend = prepararBackend();
    renderApp();
    await enviarComentario("Pedro Soto", "pedro@correo.cl", "¿Tienen cemento en stock?");
    iniciarSesion("admin@losmaestros.cl", "Admin123");
    await screen.findByText("¿Tienen cemento en stock?");

    fireEvent.click(bandeja().getByRole("button", { name: "Responder" }));
    fireEvent.click(bandeja().getByRole("button", { name: "Enviar respuesta" }));
    expect(bandeja().getByText("Escribe una respuesta antes de enviarla.")).toBeTruthy();
    expect(backend.llamadas.some((l) => l.ruta === "/api/contacto/1/respuesta")).toBe(false);

    escribir(bandeja().getByLabelText("Respuesta para Pedro Soto"), "Sí, quedan 150 sacos.");
    fireEvent.click(bandeja().getByRole("button", { name: "Enviar respuesta" }));

    expect(await screen.findByText("Respuesta enviada a pedro@correo.cl.")).toBeTruthy();
    expect(bandeja().getByText("Respondida")).toBeTruthy();
    expect(bandeja().getByText("Sí, quedan 150 sacos.")).toBeTruthy();
    expect(bandeja().queryByText("1 pendiente")).toBeNull();
});
