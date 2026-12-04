
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "../pages/Login.jsx";
import { login } from "../api/authApi.js";

// Simula el login del backend sin realizar peticiones reales
vi.mock("../api/authApi.js", () => ({
  login: vi.fn(),
}));

function renderizarLogin() {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<p>Página de inicio</p>} />
      </Routes>
    </MemoryRouter>
  );

  return document.getElementById("form-login");
}

describe("Login", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("muestra un error cuando la contraseña es incorrecta", async () => {
    // Simulamos que el backend responde 401
    vi.mocked(login).mockRejectedValueOnce({
      response: { status: 401 },
    });

    const formulario = renderizarLogin();
    const campos = within(formulario);

    const contrasena = campos.getByPlaceholderText("Contraseña");

    fireEvent.change(campos.getByPlaceholderText("Correo electrónico"), {
      target: { value: "jugador@gmail.com" },
    });

    fireEvent.change(contrasena, {
      target: { value: "otra123" },
    });

    fireEvent.click(
      campos.getByRole("button", { name: /iniciar sesión/i })
    );

    // Esperamos que React muestre el error
    expect(
      await campos.findByText("Correo o contraseña incorrectos")
    ).toBeTruthy();

    expect(login).toHaveBeenCalledWith(
      "jugador@gmail.com",
      "otra123"
    );

    expect(contrasena.classList.contains("is-invalid")).toBe(true);
    expect(screen.queryByText("Página de inicio")).toBeNull();
    expect(document.getElementById("form-login")).toBe(formulario);
  });

  it("bloquea el envío cuando los campos están vacíos", () => {
    const formulario = renderizarLogin();
    const campos = within(formulario);
    const alEnviar = vi.fn();

    formulario.addEventListener("submit", alEnviar);

    fireEvent.click(
      campos.getByRole("button", { name: /iniciar sesión/i })
    );

    expect(
      campos.getByPlaceholderText("Correo electrónico").validity.valueMissing
    ).toBe(true);

    expect(
      campos.getByPlaceholderText("Contraseña").validity.valueMissing
    ).toBe(true);

    expect(formulario.checkValidity()).toBe(false);
    expect(alEnviar).not.toHaveBeenCalled();
    expect(login).not.toHaveBeenCalled();
    expect(screen.queryByText("Página de inicio")).toBeNull();
  });
});
