// Claves donde se guarda la sesión en el navegador
const K_ACCESS = "lug_access_token";
const K_REFRESH = "lug_refresh_token";
const K_SESION = "lug_sesion"; // usuario tal como lo devuelve el backend

// MenuAdmin compara contra estos textos
const ROL_UI = { ADMINISTRADOR: "Administrador", VENDEDOR: "Vendedor" };

function leerJSON(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave));
  } catch {
    return null;
  }
}

// Se llama tras un login exitoso y también tras renovar tokens
export function guardarSesion(auth) {
  const { accessToken, refreshToken, usuario } = auth;
  localStorage.setItem(K_ACCESS, accessToken);
  localStorage.setItem(K_REFRESH, refreshToken);
  localStorage.setItem(K_SESION, JSON.stringify(usuario));
  sincronizarClavesAntiguas(usuario);
  window.dispatchEvent(new Event("lug-sesion-actualizada")); // avisa a useSesion
}

// Compatibilidad con el código existente
function sincronizarClavesAntiguas(usuario) {
  localStorage.setItem("lug_correo", usuario.correo);
  if (usuario.rol === "CLIENTE") {
    localStorage.removeItem("lug_rol");
    const previo = leerJSON("lug_user") ?? {};

    // Puntos y nivel
    localStorage.setItem(
      "lug_user",
      JSON.stringify({
        pedidosRealizados: 0,
        ...previo,
        nombre: usuario.nombre,
        correo: usuario.correo,
        telefono: usuario.telefono ?? "",

        // Estos 4 vienen del backend 
        puntos: usuario.puntos ?? 0,
        puntosAcumulados: usuario.puntosAcumulados ?? 0,
        nivel: usuario.nivel ?? 1,
        puntosSiguienteNivel: usuario.puntosSiguienteNivel ?? 1000,
      }),
    );
  } else {
    // Admin y vendedor no usan "lug_user" (así el Header no los trata como clientes)
    localStorage.removeItem("lug_user");
    localStorage.setItem("lug_rol", ROL_UI[usuario.rol]);
  }
}

export function cerrarSesion() {
  [K_ACCESS, K_REFRESH, K_SESION, "lug_user", "lug_correo", "lug_rol", "lug_cart", "lug_promo"].forEach(
    (k) => localStorage.removeItem(k),
  );
  sessionStorage.removeItem("lug_checkout");
  window.dispatchEvent(new Event("lug-sesion-actualizada"));
}

// refresca al usuario sin tocar los tokens
export function actualizarUsuarioSesion(usuario) {
  localStorage.setItem(K_SESION, JSON.stringify(usuario));
  sincronizarClavesAntiguas(usuario);
  window.dispatchEvent(new Event("lug-sesion-actualizada"));
}

export const obtenerAccessToken = () => localStorage.getItem(K_ACCESS);
export const obtenerRefreshToken = () => localStorage.getItem(K_REFRESH);
export const obtenerUsuario = () => leerJSON(K_SESION); // { nombre, correo, rol: "ADMINISTRADOR" ... }
export const obtenerRol = () => obtenerUsuario()?.rol ?? null;
