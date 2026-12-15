// @vitest-environment jsdom
// Pruebas de "Mi perfil": se puede cambiar todo menos el RUN y el correo
import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";

import { escribir, iniciarSesion, prepararBackend, renderApp } from "./helpers";

afterEach(() => {
    cleanup();
});

// 24
test("en Mi perfil el RUN y el correo son solo lectura y no se envían al guardar", async () => {
    const backend = prepararBackend();
    renderApp();
    iniciarSesion("cliente@losmaestros.cl", "Cliente123");
    await screen.findByRole("heading", { name: "Hola, Cliente" });

    const run = screen.getByLabelText("RUN") as HTMLInputElement;
    const correo = screen.getByLabelText("Correo electrónico") as HTMLInputElement;
    expect(run.readOnly && correo.readOnly).toBe(true);
    expect([run.value, correo.value]).toEqual(["11111111-1", "cliente@losmaestros.cl"]);

    escribir(screen.getByLabelText("Teléfono"), "+56 9 5555 4444");
    escribir(await screen.findByLabelText("Región"), "Tarapacá");
    escribir(screen.getByLabelText("Comuna"), "Iquique");
    escribir(screen.getByLabelText("Dirección"), "Pasaje Los Robles 789");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Tus datos se actualizaron correctamente.")).toBeTruthy();
    const envio = backend.llamadas.find((l) => l.method === "PUT" && l.ruta === "/api/usuarios/me");
    expect(Object.keys(envio?.body ?? {}).sort()).toEqual(["apellidos", "comuna", "direccion", "nombre", "region", "telefono"]);
    expect(envio?.body).toMatchObject({ telefono: "+56 9 5555 4444", region: "Tarapacá", comuna: "Iquique", direccion: "Pasaje Los Robles 789" });
});
