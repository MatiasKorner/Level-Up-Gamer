
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LevelUp } from "../services/tienda.js";
import { obtenerProducto } from "../api/productosApi.js";

import "../css/base.css";
import "../css/componentes.css";
import "../css/inicio.css";
import "../css/detalle.css";

export default function DetallesProducto() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const productoId = searchParams.get("id");

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);

  // Pide el producto al backend: GET /api/v1/productos/{id}
  useEffect(() => {
    setCargando(true);

    obtenerProducto(productoId)
      .then(setProducto)
      .catch(() => setProducto(null)) // 404 u otro error: se muestra "no encontrado"
      .finally(() => setCargando(false));
  }, [productoId]);

  // Agregar producto al carrito
  function agregarAlCarrito() {
    if (!producto) return;

    LevelUp.Carrito.agregar({
      id: producto.id, // ahora es el id numérico del backend
      nombre: producto.nombre,
      variante: "Unidad",
      precio: producto.precio,
      cantidad,
      img: `/img/${producto.imagen}`,
    });

    window.dispatchEvent(new Event("lug-cart-updated"));

    LevelUp.toast(`${producto.nombre} agregado al carrito`);
  }

  if (cargando) {
    return (
      <main className="contenedor-principal">
        <p>Cargando producto...</p>
      </main>
    );
  }

  if (!producto) {
    return (
      <main className="contenedor-principal">
        <Link to="/catalogo" className="boton-volver">
          ← Volver al catálogo
        </Link>

        <div className="detalle-producto">
          <div className="info-detalle">
            <h1 id="detalle-titulo">Producto no encontrado</h1>
            <p id="detalle-descripcion">
              El ID especificado en la URL ({productoId || "ninguno"}) no está
              registrado en el sistema.
            </p>
            <Link to="/catalogo" className="boton-azul">
              Ir al catálogo
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="contenedor-principal">
      {/* Botón de retorno */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="boton-volver"
      >
        ← Volver
      </button>

      <div className="detalle-producto">
        <img
          id="detalle-imagen"
          src={`/img/${producto.imagen}`}
          alt={producto.nombre}
          className="imagen-detalle"
        />

        <div className="info-detalle">
          <h1 id="detalle-titulo">{producto.nombre}</h1>

          <p id="detalle-precio" className="precio-detalle">
            {LevelUp.formatCLP(producto.precio)}
          </p>

          <p id="detalle-descripcion">{producto.descripcion}</p>

          {/* Selector de cantidad */}
          <div className="contenedor-cantidad">
            <label htmlFor="cantidad">Cantidad:</label>
            <input
              type="number"
              id="cantidad"
              value={cantidad}
              min="1"
              max="10"
              step="1"
              onChange={(evento) => {
                const valor = Number(evento.target.value);

                if (Number.isInteger(valor) && valor >= 1 && valor <= 10) {
                  setCantidad(valor);
                }
              }}
            />
          </div>

          <button
            id="btn-agregar-carrito"
            type="button"
            className="boton-azul"
            onClick={agregarAlCarrito}
          >
            Añadir al Carrito
          </button>
        </div>
      </div>
    </main>
  );
}
