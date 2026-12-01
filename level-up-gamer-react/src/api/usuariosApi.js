import api from "./api.js";
export const listarUsuarios = () => api.get("/usuarios").then((r) => r.data);          // solo ADMIN
export const crearUsuario = (datos) => api.post("/usuarios", datos).then((r) => r.data);
export const desactivarUsuario = (id) => api.delete(`/usuarios/${id}`);
export const actualizarMiPerfil = (datos) => api.put("/usuarios/me", datos).then((r) => r.data);