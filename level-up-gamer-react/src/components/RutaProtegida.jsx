import { Navigate, useLocation } from "react-router-dom";
import { obtenerUsuario } from "../api/sesion.js";

// Uso: <RutaProtegida roles={["ADMINISTRADOR"]}> ...pantalla... </RutaProtegida>
export default function RutaProtegida({ roles, children }) {
  const usuario = obtenerUsuario();
  const ubicacion = useLocation();

  // Sin sesión -> al login
  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }
  // Con sesión pero sin el rol adecuado -> a la tienda
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }
  return children;
}