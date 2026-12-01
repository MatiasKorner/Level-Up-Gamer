import api from "./api.js";
import { guardarSesion, actualizarUsuarioSesion } from "./sesion.js";


export async function login(correo, contrasena) {
  const { data } = await api.post("/auth/login", { correo, contrasena });
  guardarSesion(data);
  return data.usuario; // incluye el rol
}

export async function registrar({ nombre, correo, contrasena }) {
  const { data } = await api.post("/auth/registro", { nombre, correo, contrasena });
  return data;
}

// Confirma contra el servidor que la sesión guardada sigue siendo válida
export async function verificarSesion() {
  const { data } = await api.get("/auth/me");
  actualizarUsuarioSesion(data);
  return data;
}