
import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import ErrorBoundary from "./components/ErrorBoundary.jsx";
import Layout from "./components/layout/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";

import { obtenerAccessToken } from "./api/sesion.js";
import { verificarSesion } from "./api/authApi.js";

import Inicio from "./pages/Inicio.jsx";
import Catalogo from "./pages/Catalogo.jsx";
import DetallesProducto from "./pages/DetalleProducto.jsx";
import Carrito from "./pages/Carrito.jsx";
import Pago from "./pages/ProcesoPago.jsx";
import ConfirmacionPedido from "./pages/ConfirmacionPedido.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/RegistroUsuario.jsx";
import Perfil from "./pages/Perfil.jsx";
import ListaPedidos from "./pages/ListaPedidos.jsx";
import Puntos from "./pages/SistemaPuntos.jsx";
import Blog from "./pages/Blog.jsx";
import ArticuloN1 from "./pages/ArticuloN1.jsx";
import Soporte from "./pages/Soporte.jsx";
import MenuAdmin from "./pages/MenuAdmin.jsx";
import PaginaError from "./pages/PaginaError.jsx";

export default function App() {
  const { key } = useLocation();

  // Al cargar o recargar la página, confirma con el servidor que la sesión sigue vigente.
  // Si el token venció, el interceptor lo renueva solo; si no se puede, cierra sesión.
  useEffect(() => {
    if (obtenerAccessToken()) {
      verificarSesion().catch(() => {});
    }
  }, []);

  return (
    <ErrorBoundary resetKey={key}>
      <ScrollToTop />

      <Routes>
        <Route element={<Layout />}>
          {/* Rutas públicas */}
          <Route path="/" element={<Inicio />} />
          <Route path="/catalogo" element={<Catalogo />} />
          <Route path="/detalle" element={<DetallesProducto />} />
          <Route path="/carrito" element={<Carrito />} />
          {/* Ruta protegida: solamente clientes */}
          <Route
            path="/perfil"
            element={
              <RutaProtegida roles={["CLIENTE"]}>
                <Perfil />
              </RutaProtegida>
            }
          />
          <Route path="/blog" element={<Blog />} />
          <Route path="/articuloN1" element={<ArticuloN1 />} />
          <Route path="/soporte" element={<Soporte />} />
        </Route>
        {/* Fuera del Layout no mostrará la navbar */}
        {/* Rutas protegidas */}
        <Route
          path="/pago"
          element={
            <RutaProtegida roles={["CLIENTE"]}>
              <Pago />
            </RutaProtegida>
          }
        />
        <Route
          path="/pedidos"
          element={
            <RutaProtegida roles={["CLIENTE"]}>
              <ListaPedidos />
            </RutaProtegida>
          }
        />
        <Route
          path="/admin"
          element={
            <RutaProtegida roles={["ADMINISTRADOR", "VENDEDOR"]}>
              <MenuAdmin />
            </RutaProtegida>
          }
        />
        {/* Rutas públicas de autenticación */}
        <Route path="/confirmacion" element={<ConfirmacionPedido />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        {/* Otras rutas */}
        <Route path="/404" element={<PaginaError />} />
        <Route path="*" element={<PaginaError />} />
        <Route path="/puntos" element={<Puntos />} />
      </Routes>
    </ErrorBoundary>
  );
}
