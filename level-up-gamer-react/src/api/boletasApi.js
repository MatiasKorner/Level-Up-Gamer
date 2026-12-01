import api from "./api.js";

const ESTADO_UI = { entregada: "entregado", cancelada: "cancelado" };
const ESTADO_API = { entregado: "entregada", cancelado: "cancelada" };

export function adaptarBoleta(b) {
  return {
    id: b.id,
    codigo: `LUG-${String(b.id).padStart(5, "0")}`,
    fecha: b.fecha.slice(0, 10),                 // "2026-11-29"
    estado: ESTADO_UI[b.estado] ?? b.estado,     // pendiente | en_camino | entregado | cancelado
    total: b.total,
    subtotal: b.subtotal,
    descuento: b.descuento,
    envio: b.envio,
    metodoEnvio: b.metodoEnvio,
    items: b.detalles.reduce((s, d) => s + d.cantidad, 0),
    clienteNombre: b.usuarioNombre,
    puntosGanados: b.puntosGanados,
    productos: b.detalles.map((d) => ({
      id: d.productoId, nombre: d.productoNombre,
      precio: d.precioUnitario, cantidad: d.cantidad,
    })),
  };
}

export const crearBoleta = (items, metodoEnvio) =>
  api.post("/boletas", { items, metodoEnvio }).then((r) => adaptarBoleta(r.data));
export const misBoletas = () =>
  api.get("/boletas/mis-boletas").then((r) => r.data.map(adaptarBoleta));
export const listarBoletas = () =>
  api.get("/boletas").then((r) => r.data.map(adaptarBoleta));
export const cambiarEstadoBoleta = (id, estado) =>
  api.patch(`/boletas/${id}/estado`, { estado: ESTADO_API[estado] ?? estado })
    .then((r) => adaptarBoleta(r.data));