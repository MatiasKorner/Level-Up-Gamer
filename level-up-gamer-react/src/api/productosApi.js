import api from "./api.js";

// Backend -> formato del frontend
function adaptar(p) {
  return {
    id: p.id,
    nombre: p.nombre,
    precio: p.precio,
    imagen: p.imagen,
    alt: p.nombre,
    descripcion: p.descripcion,
    stock: p.stock,
    categoriaId: p.categoriaId,
    categoriaNombre: p.categoriaNombre,
    // "Computadores Gamers" -> "computadores-gamers" (lo que usa tu filtro del catálogo)
    categorias: p.categoriaNombre.toLowerCase().replace(/\s+/g, "-"),
  };
}

export const listarProductos = () => api.get("/productos").then((r) => r.data.map(adaptar));
export const obtenerProducto = (id) => api.get(`/productos/${id}`).then((r) => adaptar(r.data));
export const crearProducto = (datos) => api.post("/productos", datos).then((r) => adaptar(r.data));
export const actualizarProducto = (id, datos) => api.put(`/productos/${id}`, datos).then((r) => adaptar(r.data));
export const eliminarProducto = (id) => api.delete(`/productos/${id}`);
export const listarCategorias = () => api.get("/categorias").then((r) => r.data);
export const crearCategoria = (datos) => api.post("/categorias", datos).then((r) => r.data);
export const actualizarCategoria = (id, datos) => api.put(`/categorias/${id}`, datos).then((r) => r.data);
export const eliminarCategoria = (id) => api.delete(`/categorias/${id}`);