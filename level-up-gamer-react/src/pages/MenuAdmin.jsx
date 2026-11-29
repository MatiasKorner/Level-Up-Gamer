
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
  obtenerRol,
  cerrarSesion as cerrarSesionAPI,
} from "../api/sesion.js";

import {
  listarProductos,
  listarCategorias,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from "../api/productosApi.js";

import { listarBoletas } from "../api/boletasApi.js";
import { listarUsuarios } from "../api/usuariosApi.js";

import "../css/base.css";
import "../css/admin.css";

const ROL_TEXTO = {
  ADMINISTRADOR: "Administrador",
  VENDEDOR: "Vendedor",
};

const SECCIONES = [
  { id: "inicio", etiqueta: "🏠 Inicio", soloAdmin: false },
  { id: "productos", etiqueta: "🎮 Productos", soloAdmin: false },
  { id: "pedidos", etiqueta: "📦 Pedidos", soloAdmin: false },
  { id: "usuarios", etiqueta: "👥 Usuarios", soloAdmin: true },
];

export default function MenuAdmin() {
  const navigate = useNavigate();

  // Obtener el rol desde la sesión del backend
  const rol = ROL_TEXTO[obtenerRol()];
  const esAdmin = rol === "Administrador";
  const esVendedor = rol === "Vendedor";

  const [seccionActiva, setSeccionActiva] = useState("inicio");

  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [error, setError] = useState("");

  // Título de la página
  useEffect(() => {
    const tituloAnterior = document.title;

    document.title = "Administración | Level-Up Gamer";

    return () => {
      document.title = tituloAnterior;
    };
  }, []);

  // Cargar información desde el backend
  useEffect(() => {
    if (!rol) return;

    listarProductos()
      .then(setProductos)
      .catch(() => setError("No se pudieron cargar los productos"));

    listarBoletas()
      .then(setPedidos)
      .catch(() => setError("No se pudieron cargar los pedidos"));

    // El vendedor no necesita consultar usuarios ni categorías
    if (esAdmin) {
      listarUsuarios()
        .then(setUsuarios)
        .catch(() => setError("No se pudieron cargar los usuarios"));

      listarCategorias()
        .then(setCategorias)
        .catch(() => {});
    }
  }, [rol, esAdmin]);

  // Sin rol válido: volver al login
  if (!rol) return <Navigate to="/login" replace />;

  const msg = (e, porDefecto) =>
    e.response?.data?.mensaje ?? porDefecto;

  function estiloSeccion(id) {
    return {
      display: seccionActiva === id ? "block" : "none",
    };
  }

  // Eliminar producto
  async function eliminar(id) {
    if (!confirm("¿Eliminar este producto?")) return;

    try {
      await eliminarProducto(id);

      setProductos((prev) =>
        prev.filter((p) => p.id !== id)
      );
    } catch (e) {
      alert(msg(e, "No se pudo eliminar"));
    }
  }

  // Editar producto
  async function editar(id) {
    const p = productos.find((x) => x.id === id);

    if (!p) return;

    const nombre = prompt("Nombre:", p.nombre);

    if (nombre === null) return;

    const precio = Number(prompt("Precio:", p.precio));
    const stock = Number(prompt("Stock:", p.stock));

    if (
      !Number.isInteger(precio) ||
      precio <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      alert("Precio o stock inválido");
      return;
    }

    try {
      const act = await actualizarProducto(id, {
        nombre: nombre.trim(),
        descripcion: p.descripcion,
        precio,
        stock,
        imagen: p.imagen,
        categoriaId: p.categoriaId,
      });

      setProductos((prev) =>
        prev.map((x) => (x.id === id ? act : x))
      );
    } catch (e) {
      alert(msg(e, "No se pudo actualizar"));
    }
  }

  // Agregar producto
  async function agregar() {
    const nombre = prompt("Nombre del producto:");

    if (!nombre) return;

    const lista = categorias
      .map((c) => `${c.id}=${c.nombre}`)
      .join(", ");

    const categoriaId = Number(
      prompt(`ID de categoría (${lista}):`)
    );

    const precio = Number(prompt("Precio:"));
    const stock = Number(prompt("Stock:"));

    const imagen =
      prompt("Archivo de imagen (ej: mouse.webp):") ?? "";

    try {
      const nuevo = await crearProducto({
        nombre: nombre.trim(),
        descripcion: nombre.trim(),
        precio,
        stock,
        imagen,
        categoriaId,
      });

      setProductos((prev) => [...prev, nuevo]);
    } catch (e) {
      alert(msg(e, "No se pudo crear"));
    }
  }

  // Cerrar sesión
  function cerrarSesion() {
    cerrarSesionAPI();
    navigate("/login");
  }

  return (
    // Contenedor en columna: .admin-layout usa flex: 1 para ocupar el alto restante
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      <header className="admin-header">
        <Link to="/" className="admin-logo">
          LEVEL-<span>UP</span>
        </Link>

        <div className="admin-usuario">
          <span id="admin-rol">{rol}</span>

          <button
            id="btn-cerrar-sesion"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="admin-layout">
        {/* Menú lateral */}
        <aside className="admin-sidebar">
          <h2>Administración</h2>

          <nav className="admin-menu">
            {SECCIONES.filter(
              (s) => !(s.soloAdmin && esVendedor)
            ).map((s) => (
              <button
                key={s.id}
                className={`admin-menu-btn ${
                  seccionActiva === s.id ? "activo" : ""
                }`}
                onClick={() => setSeccionActiva(s.id)}
              >
                {s.etiqueta}
              </button>
            ))}
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="admin-contenido">
          {error && (
            <p className="mensaje-error">
              {error}
            </p>
          )}

          {/* Inicio */}
          <section
            id="seccion-inicio"
            className="admin-seccion"
            style={estiloSeccion("inicio")}
          >
            <h1>Panel de administración</h1>
            <p>
              Bienvenido al sistema administrativo de Level-Up Gamer.
            </p>
          </section>

          {/* Productos */}
          <section
            id="seccion-productos"
            className="admin-seccion"
            style={estiloSeccion("productos")}
          >
            <h1>Productos</h1>

            {esAdmin && (
              <button
                id="btn-agregar-producto"
                className="btn-editar solo-admin"
                onClick={agregar}
              >
                Agregar producto
              </button>
            )}

            <div className="tabla-contenedor">
              <table className="tabla-admin">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    {esAdmin && (
                      <th id="columna-acciones">
                        Acciones
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody id="tabla-productos">
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>{producto.id}</td>
                      <td>{producto.nombre}</td>
                      <td>
                        {producto.categoria?.nombre ??
                          producto.categoria ??
                          producto.categoriaNombre ??
                          "Sin categoría"}
                      </td>
                      <td>
                        ${Number(producto.precio).toLocaleString("es-CL")}
                      </td>

                      {esAdmin && (
                        <td>
                          <button
                            className="btn-editar"
                            onClick={() => editar(producto.id)}
                          >
                            Editar
                          </button>

                          <button
                            className="btn-eliminar"
                            onClick={() => eliminar(producto.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Pedidos */}
          <section
            id="seccion-pedidos"
            className="admin-seccion"
            style={estiloSeccion("pedidos")}
          >
            <h1>Pedidos</h1>

            <div className="tabla-contenedor">
              <table className="tabla-admin">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Productos</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>

                <tbody id="tabla-pedidos">
                  {pedidos.map((pedido) => (
                    <tr key={pedido.id}>
                      <td>{pedido.codigo ?? pedido.id}</td>
                      <td>{pedido.fecha}</td>
                      <td>{pedido.items}</td>
                      <td>
                        ${Number(pedido.total).toLocaleString("es-CL")}
                      </td>
                      <td>{pedido.estado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Usuarios */}
          {!esVendedor && (
            <section
              id="seccion-usuarios"
              className="admin-seccion"
              style={estiloSeccion("usuarios")}
            >
              <h1>Usuarios</h1>

              <div className="tabla-contenedor">
                <table className="tabla-admin">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                    </tr>
                  </thead>

                  <tbody id="tabla-usuarios">
                    {usuarios.length > 0 ? (
                      usuarios.map((usuario) => (
                        <tr key={usuario.id}>
                          <td>{usuario.nombre}</td>
                          <td>{usuario.correo}</td>
                          <td>{usuario.rol}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3}>
                          No hay usuarios registrados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
