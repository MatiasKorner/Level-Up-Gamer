import axios from "axios";
import { obtenerAccessToken, obtenerRefreshToken, guardarSesion, cerrarSesion } from "./sesion.js";

//Conexion entre Backend y Frontend. 
const URL_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/v1";
const api = axios.create({ baseURL: URL_BASE });

// ANTES de cada petición: adjunta el token en el header Authorization
api.interceptors.request.use((config) => {
  const token = obtenerAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si varias peticiones fallan a la vez, se renueva UNA sola vez
let renovando = null;
function renovarTokens() {
  if (!renovando) {
    // Se usa axios "pelado" (no "api") para no caer en un bucle de interceptores
    renovando = axios
      .post(`${URL_BASE}/auth/refresh`, { refreshToken: obtenerRefreshToken() })
      .then((res) => {
        guardarSesion(res.data);
        return res.data.accessToken;
      })
      .finally(() => { renovando = null; });
  }
  return renovando;
}

const RUTAS_SIN_RENOVACION = ["/auth/login", "/auth/registro", "/auth/refresh"];

// DESPUÉS de cada respuesta: si es 401 (token vencido), renueva y reintenta
api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config;
    const puedeRenovar =
      error.response?.status === 401 &&
      !original._reintento &&
      !RUTAS_SIN_RENOVACION.includes(original.url) &&
      obtenerRefreshToken();

    if (puedeRenovar) {
      original._reintento = true; // evita reintentar infinitamente
      try {
        const nuevoToken = await renovarTokens();
        original.headers.Authorization = `Bearer ${nuevoToken}`;
        return api(original); // repite la petición original
      } catch {
        // El refresh token también venció: hay que iniciar sesión de nuevo
        cerrarSesion();
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export default api;