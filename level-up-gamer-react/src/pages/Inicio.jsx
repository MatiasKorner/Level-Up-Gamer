import { useEffect, useState } from "react";
import TarjetaProducto from "../components/TarjetaProducto.jsx";
import { listarProductos, listarCategorias } from "../api/productosApi.js";

import "../css/base.css";
import "../css/componentes.css";
import "../css/inicio.css";
import "../css/pie.css";

// Mismo formato de slug que usa productosApi.js
// ("Computadores Gamers" -> "computadores-gamers")
const aSlug = (nombre) => nombre.toLowerCase().replace(/\s+/g, "-");

export default function Inicio() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaActual, setCategoriaActual] = useState("todos");
  const [error, setError] = useState("");

  // Productos y categorías vienen del backend (igual que el catálogo)
  useEffect(() => {
    listarProductos()
      .then(setProductos)
      .catch(() => setError("No se pudieron cargar los productos"));

    listarCategorias()
      .then(setCategorias)
      .catch(() => {});
  }, []);

  // "Destacados" = los primeros 8; al elegir una categoría se filtra por ella
  const productosFiltrados =
    categoriaActual === "todos"
      ? productos.slice(0, 8)
      : productos.filter((p) => p.categorias === categoriaActual);

  const botones = [
    { valor: "todos", texto: "Destacados" },
    ...categorias.map((c) => ({ valor: aSlug(c.nombre), texto: c.nombre })),
  ];

  return (
    <main className="contenedor-principal">
      <div className="banner-principal">
        {/* Imagen de fondo para el banner de oferta */}
        <img
          src="/img/hero-gamer.png"
          alt="Cyber Storm Banner"
          className="imagen-banner-fondo"
        />

        <div className="contenido-banner">
          <span className="etiqueta-banner">OFERTA ESPECIAL</span>
          <h1 className="titulo-banner">CYBER STORM RECARGADO</h1>
          <p className="precio-banner">$29.990 CLP</p>
        </div>
      </div>

      <div className="filtros-categoria">
        {botones.map((categoria) => (
          <button
            key={categoria.valor}
            type="button"
            className={`boton-azul ${
              categoriaActual === categoria.valor ? "" : "boton-borde"
            }`}
            onClick={() => setCategoriaActual(categoria.valor)}
            aria-pressed={categoriaActual === categoria.valor}
          >
            {categoria.texto}
          </button>
        ))}
      </div>

      <h2 className="titulo-seccion">Artículos Destacados</h2>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="rejilla-productos">
        {productosFiltrados.map((producto) => (
          <TarjetaProducto key={producto.id} producto={producto} />
        ))}
      </div>
    </main>
  );
}
