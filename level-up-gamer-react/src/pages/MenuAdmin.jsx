import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import ModalAdmin from "../components/ModalAdmin.jsx";

import { listarBoletas, cambiarEstadoBoleta } from "../api/boletasApi.js";

import {
  listarUsuarios,
  crearUsuario,
  desactivarUsuario,
} from "../api/usuariosApi.js";

import { obtenerRol, cerrarSesion as cerrarSesionAPI } from "../api/sesion.js";

import {
  listarProductos,
  listarCategorias,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from "../api/productosApi.js";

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
  { id: "categorias", etiqueta: "🗂️ Categorías", soloAdmin: true },
];

const FORM_VACIO = {
  id: null,
  nombre: "",
  descripcion: "",
  categoriaId: "",
  precio: "",
  stock: "",
  imagen: "",
};

// Mismas reglas que ProductoRequest: el backend también las valida.
function validarProducto(f) {
  const e = {};

  if (!f.nombre.trim()) {
    e.nombre = "El nombre es obligatorio";
  } else if (f.nombre.trim().length > 120) {
    e.nombre = "Máximo 120 caracteres";
  }

  if (f.descripcion.length > 500) {
    e.descripcion = "Máximo 500 caracteres";
  }

  if (!f.categoriaId) {
    e.categoriaId = "Selecciona una categoría";
  }

  const precio = Number(f.precio);

  if (f.precio === "" || !Number.isInteger(precio) || precio <= 0) {
    e.precio = "Ingresa un precio entero mayor a 0";
  }

  const stock = Number(f.stock);

  if (f.stock === "" || !Number.isInteger(stock) || stock < 0) {
    e.stock = "Ingresa un stock entero (0 o más)";
  }

  return e;
}

export default function MenuAdmin() {
  const navigate = useNavigate();

  // Obtener el rol desde la sesión del backend.
  const rol = ROL_TEXTO[obtenerRol()];
  const esAdmin = rol === "Administrador";
  const esVendedor = rol === "Vendedor";

  const [seccionActiva, setSeccionActiva] = useState("inicio");

  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [error, setError] = useState("");

  // Estados de los modales.
  const [productoVer, setProductoVer] = useState(null);
  const [pedidoVer, setPedidoVer] = useState(null);
  const [formProducto, setFormProducto] = useState(null);

  const [erroresForm, setErroresForm] = useState({});
  const [errorServidor, setErrorServidor] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Título de la página.
  useEffect(() => {
    const tituloAnterior = document.title;

    document.title = "Administración | Level-Up Gamer";

    return () => {
      document.title = tituloAnterior;
    };
  }, []);

  // Cargar información desde el backend.
  useEffect(() => {
    if (!rol) return;

    listarProductos()
      .then(setProductos)
      .catch(() => setError("No se pudieron cargar los productos"));

    listarBoletas()
      .then(setPedidos)
      .catch(() => setError("No se pudieron cargar los pedidos"));

    // El vendedor no necesita consultar usuarios ni categorías.
    if (esAdmin) {
      listarUsuarios()
        .then(setUsuarios)
        .catch(() => setError("No se pudieron cargar los usuarios"));

      listarCategorias()
        .then(setCategorias)
        .catch(() => {});
    }
  }, [rol, esAdmin]);

  // Mensajes de error del backend.
  const msg = (e, porDefecto) => e.response?.data?.mensaje ?? porDefecto;

  function estiloSeccion(id) {
    return {
      display: seccionActiva === id ? "block" : "none",
    };
  }

  // Eliminar producto.
  async function eliminar(id) {
    if (!confirm("¿Eliminar este producto?")) return;

    try {
      await eliminarProducto(id);

      setProductos((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert(msg(e, "No se pudo eliminar"));
    }
  }

  // Abrir formulario para crear producto.
  function abrirCrear() {
    setErroresForm({});
    setErrorServidor("");
    setFormProducto({ ...FORM_VACIO });
  }

  // Abrir formulario para editar producto.
  function abrirEditar(p) {
    setErroresForm({});
    setErrorServidor("");

    setFormProducto({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion ?? "",
      categoriaId: String(p.categoriaId),
      precio: String(p.precio),
      stock: String(p.stock),
      imagen: p.imagen ?? "",
    });
  }

  // Cerrar formulario.
  function cerrarForm() {
    setFormProducto(null);
  }

  // Actualizar campos del formulario.
  function cambiarCampo(evento) {
    const { name, value } = evento.target;

    setFormProducto((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  // Guardar producto nuevo o actualizado.
  async function guardarProducto(evento) {
    evento.preventDefault();

    const errores = validarProducto(formProducto);

    setErroresForm(errores);
    setErrorServidor("");

    if (Object.keys(errores).length > 0) return;

    const datos = {
      nombre: formProducto.nombre.trim(),
      descripcion: formProducto.descripcion.trim(),
      precio: Number(formProducto.precio),
      stock: Number(formProducto.stock),
      imagen: formProducto.imagen.trim(),
      categoriaId: Number(formProducto.categoriaId),
    };

    setGuardando(true);

    try {
      if (formProducto.id) {
        const act = await actualizarProducto(formProducto.id, datos);

        setProductos((prev) => prev.map((x) => (x.id === act.id ? act : x)));
      } else {
        const nuevo = await crearProducto(datos);

        setProductos((prev) => [...prev, nuevo]);
      }

      setFormProducto(null);
    } catch (e) {
      setErrorServidor(msg(e, "No se pudo guardar el producto"));
    } finally {
      setGuardando(false);
    }
  }

  // Campo de texto del formulario de producto.
  function campoProducto(name, label, props = {}) {
    return (
      <div className="campo-admin">
        <label htmlFor={`prod-${name}`}>{label}</label>

        <input
          id={`prod-${name}`}
          name={name}
          value={formProducto[name]}
          onChange={cambiarCampo}
          className={erroresForm[name] ? "invalido" : ""}
          {...props}
        />

        {erroresForm[name] && (
          <small className="error-campo">{erroresForm[name]}</small>
        )}
      </div>
    );
  }

  const ESTADOS = ["pendiente", "en_camino", "entregado", "cancelado"];

  // Cambiar estado de una boleta (solo ADMIN).
  async function cambiarEstado(id, estado) {
    if (
      estado === "cancelado" &&
      !confirm("Cancelar devuelve el stock y descuenta los puntos. ¿Continuar?")
    ) {
      return;
    }

    try {
      const act = await cambiarEstadoBoleta(id, estado);

      setPedidos((prev) => prev.map((p) => (p.id === id ? act : p)));
    } catch (e) {
      alert(msg(e, "No se pudo cambiar el estado"));
    }
  }

  // Crear usuario con rol (solo ADMIN).
  async function agregarUsuario() {
    const nombre = prompt("Nombre:");

    if (!nombre) return;

    const correo = prompt("Correo:");

    if (!correo) return;

    const contrasena = prompt("Contraseña (4 a 10 caracteres):");

    if (!contrasena) return;

    const rolNuevo = (
      prompt("Rol (ADMINISTRADOR, VENDEDOR o CLIENTE):") ?? ""
    ).toUpperCase();

    if (!["ADMINISTRADOR", "VENDEDOR", "CLIENTE"].includes(rolNuevo)) {
      alert("Rol inválido");
      return;
    }

    try {
      const nuevo = await crearUsuario({
        nombre: nombre.trim(),
        correo: correo.trim(),
        contrasena,
        telefono: "",
        rol: rolNuevo,
      });

      setUsuarios((prev) => [...prev, nuevo]);
    } catch (e) {
      alert(msg(e, "No se pudo crear el usuario"));
    }
  }

  // Desactivar usuario (el DELETE del backend solo lo marca inactivo).
  async function quitarUsuario(u) {
    if (!confirm(`¿Desactivar a ${u.nombre}?`)) return;

    try {
      await desactivarUsuario(u.id);

      setUsuarios((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, activo: false } : x)),
      );
    } catch (e) {
      alert(msg(e, "No se pudo desactivar"));
    }
  }

  // Agregar categoría.
  async function agregarCategoria() {
    const nombre = prompt("Nombre de la categoría:");

    if (!nombre || !nombre.trim()) return;

    try {
      const nueva = await crearCategoria({
        nombre: nombre.trim(),
      });

      setCategorias((prev) => [...prev, nueva]);
    } catch (e) {
      alert(msg(e, "No se pudo crear la categoría"));
    }
  }

  // Editar categoría.
  async function editarCategoria(c) {
    const nombre = prompt("Nuevo nombre:", c.nombre);

    if (nombre === null || !nombre.trim() || nombre.trim() === c.nombre) {
      return;
    }

    try {
      const act = await actualizarCategoria(c.id, {
        nombre: nombre.trim(),
      });

      setCategorias((prev) => prev.map((x) => (x.id === c.id ? act : x)));

      // Los productos muestran el nombre de su categoría: se vuelven a pedir.
      listarProductos()
        .then(setProductos)
        .catch(() => {});
    } catch (e) {
      alert(msg(e, "No se pudo actualizar la categoría"));
    }
  }

  // Eliminar categoría (el backend la rechaza si tiene productos).
  async function quitarCategoria(c) {
    if (!confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;

    try {
      await eliminarCategoria(c.id);

      setCategorias((prev) => prev.filter((x) => x.id !== c.id));
    } catch (e) {
      alert(msg(e, "No se pudo eliminar la categoría"));
    }
  }

  // Cerrar sesión.
  function cerrarSesion() {
    cerrarSesionAPI();
    navigate("/login");
  }

  // Sin rol válido: volver al login.
  if (!rol) return <Navigate to="/login" replace />;

  return (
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

          <button id="btn-cerrar-sesion" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="admin-layout">
        {/* Menú lateral */}
        <aside className="admin-sidebar">
          <h2>Administración</h2>

          <nav className="admin-menu">
            {SECCIONES.filter((s) => !(s.soloAdmin && esVendedor)).map((s) => (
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
          {error && <p className="mensaje-error">{error}</p>}

          {/* Inicio */}
          <section
            id="seccion-inicio"
            className="admin-seccion"
            style={estiloSeccion("inicio")}
          >
            <h1>Panel de administración</h1>
            <p>Bienvenido al sistema administrativo de Level-Up Gamer.</p>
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
                onClick={abrirCrear}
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
                    <th id="columna-acciones">Acciones</th>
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

                      <td>
                        <button
                          className="btn-ver"
                          onClick={() => setProductoVer(producto)}
                        >
                          Ver
                        </button>

                        {esAdmin && (
                          <>
                            <button
                              className="btn-editar"
                              onClick={() => abrirEditar(producto)}
                            >
                              Editar
                            </button>

                            <button
                              className="btn-eliminar"
                              onClick={() => eliminar(producto.id)}
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Categorías (solo administrador) */}
          {esAdmin && (
            <section
              id="seccion-categorias"
              className="admin-seccion"
              style={estiloSeccion("categorias")}
            >
              <h1>Categorías</h1>

              <button
                id="btn-agregar-categoria"
                className="btn-editar solo-admin"
                onClick={agregarCategoria}
              >
                Agregar categoría
              </button>

              <div className="tabla-contenedor">
                <table className="tabla-admin">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody id="tabla-categorias">
                    {categorias.length > 0 ? (
                      categorias.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td>{c.nombre}</td>

                          <td>
                            <button
                              className="btn-editar"
                              onClick={() => editarCategoria(c)}
                            >
                              Editar
                            </button>

                            <button
                              className="btn-eliminar"
                              onClick={() => quitarCategoria(c)}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3}>No hay categorías.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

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
                    <th>Detalle</th>
                  </tr>
                </thead>

                <tbody id="tabla-pedidos">
                  {pedidos.map((pedido) => (
                    <tr key={pedido.id}>
                      <td>{pedido.codigo ?? pedido.id}</td>

                      <td>{pedido.fecha}</td>

                      <td>{pedido.items}</td>

                      <td>${Number(pedido.total).toLocaleString("es-CL")}</td>

                      <td>
                        {esAdmin && pedido.estado !== "cancelado" ? (
                          <select
                            value={pedido.estado}
                            onChange={(e) =>
                              cambiarEstado(pedido.id, e.target.value)
                            }
                            aria-label={`Estado del pedido ${pedido.codigo}`}
                          >
                            {ESTADOS.map((s) => (
                              <option key={s} value={s}>
                                {s.replace("_", " ")}
                              </option>
                            ))}
                          </select>
                        ) : (
                          pedido.estado.replace("_", " ")
                        )}
                      </td>

                      <td>
                        <button
                          className="btn-ver"
                          onClick={() => setPedidoVer(pedido)}
                        >
                          Ver
                        </button>
                      </td>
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

              {esAdmin && (
                <button
                  className="btn-editar solo-admin"
                  onClick={agregarUsuario}
                >
                  Agregar usuario
                </button>
              )}

              <div className="tabla-contenedor">
                <table className="tabla-admin">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody id="tabla-usuarios">
                    {usuarios.length > 0 ? (
                      usuarios.map((usuario) => (
                        <tr key={usuario.id}>
                          <td>{usuario.nombre}</td>
                          <td>{usuario.correo}</td>
                          <td>{usuario.rol}</td>

                          <td>
                            {usuario.activo !== false ? "Activo" : "Inactivo"}
                          </td>

                          <td>
                            {usuario.activo !== false && (
                              <button
                                className="btn-eliminar"
                                onClick={() => quitarUsuario(usuario)}
                              >
                                Desactivar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5}>No hay usuarios registrados.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Detalle de producto (admin y vendedor) */}
      {productoVer && (
        <ModalAdmin
          titulo={`Producto #${productoVer.id}`}
          onCerrar={() => setProductoVer(null)}
        >
          {productoVer.imagen && (
            <img
              className="detalle-imagen"
              src={`/img/${productoVer.imagen}`}
              alt={productoVer.nombre}
            />
          )}

          <dl className="detalle-lista">
            <dt>Nombre</dt>
            <dd>{productoVer.nombre}</dd>

            <dt>Categoría</dt>
            <dd>
              {productoVer.categoria?.nombre ??
                productoVer.categoriaNombre ??
                productoVer.categoria ??
                "Sin categoría"}
            </dd>

            <dt>Precio</dt>
            <dd>${Number(productoVer.precio).toLocaleString("es-CL")}</dd>

            <dt>Stock</dt>
            <dd>{productoVer.stock} unidades</dd>

            <dt>Descripción</dt>
            <dd>{productoVer.descripcion || "Sin descripción"}</dd>
          </dl>
        </ModalAdmin>
      )}

      {/* Detalle de pedido (admin y vendedor) */}
      {pedidoVer && (
        <ModalAdmin
          titulo={`Pedido ${pedidoVer.codigo}`}
          onCerrar={() => setPedidoVer(null)}
          ancho={640}
        >
          <dl className="detalle-lista">
            <dt>Fecha</dt>
            <dd>{pedidoVer.fecha}</dd>

            <dt>Cliente</dt>
            <dd>{pedidoVer.clienteNombre}</dd>

            <dt>Estado</dt>
            <dd>{pedidoVer.estado.replace("_", " ")}</dd>

            <dt>Puntos ganados</dt>
            <dd>{pedidoVer.puntosGanados}</dd>
          </dl>

          <div className="tabla-contenedor">
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {pedidoVer.productos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.nombre}</td>
                    <td>{p.cantidad}</td>

                    <td>${Number(p.precio).toLocaleString("es-CL")}</td>

                    <td>
                      ${Number(p.precio * p.cantidad).toLocaleString("es-CL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="detalle-lista" style={{ marginTop: "1rem" }}>
            <dt>Subtotal</dt>
            <dd>${Number(pedidoVer.subtotal ?? 0).toLocaleString("es-CL")}</dd>

            <dt>Descuento</dt>
            <dd>
              -${Number(pedidoVer.descuento ?? 0).toLocaleString("es-CL")}
            </dd>

            <dt>Envío ({pedidoVer.metodoEnvio ?? "estandar"})</dt>
            <dd>${Number(pedidoVer.envio ?? 0).toLocaleString("es-CL")}</dd>
          </dl>

          <p style={{ textAlign: "right", marginTop: "1rem" }}>
            <strong>
              Total: ${Number(pedidoVer.total).toLocaleString("es-CL")}
            </strong>
          </p>
        </ModalAdmin>
      )}

      {/* Crear / editar producto (solo admin) */}
      {esAdmin && formProducto && (
        <ModalAdmin
          titulo={formProducto.id ? "Editar producto" : "Agregar producto"}
          onCerrar={cerrarForm}
          cerrarConFondo={false}
        >
          <form onSubmit={guardarProducto} noValidate>
            {campoProducto("nombre", "Nombre", {
              type: "text",
              maxLength: 120,
            })}

            <div className="campo-admin">
              <label htmlFor="prod-descripcion">Descripción</label>

              <textarea
                id="prod-descripcion"
                name="descripcion"
                rows={3}
                maxLength={500}
                value={formProducto.descripcion}
                onChange={cambiarCampo}
                className={erroresForm.descripcion ? "invalido" : ""}
              />

              {erroresForm.descripcion && (
                <small className="error-campo">{erroresForm.descripcion}</small>
              )}
            </div>

            <div className="campo-admin">
              <label htmlFor="prod-categoriaId">Categoría</label>

              <select
                id="prod-categoriaId"
                name="categoriaId"
                value={formProducto.categoriaId}
                onChange={cambiarCampo}
                className={erroresForm.categoriaId ? "invalido" : ""}
              >
                <option value="">Selecciona una categoría</option>

                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>

              {erroresForm.categoriaId && (
                <small className="error-campo">{erroresForm.categoriaId}</small>
              )}
            </div>

            {campoProducto("precio", "Precio (CLP)", {
              type: "number",
              min: 1,
            })}

            {campoProducto("stock", "Stock", {
              type: "number",
              min: 0,
            })}

            {campoProducto(
              "imagen",
              "Imagen (archivo en /img, ej: mouse.webp)",
              {
                type: "text",
              },
            )}

            {errorServidor && (
              <p className="mensaje-error" role="alert">
                {errorServidor}
              </p>
            )}

            <div className="modal-admin-acciones">
              <button
                type="button"
                className="btn-eliminar"
                onClick={cerrarForm}
              >
                Cancelar
              </button>

              <button type="submit" className="btn-editar" disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </ModalAdmin>
      )}
    </div>
  );
}
