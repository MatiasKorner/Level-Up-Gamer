import api from "./api.js";

export const listarBeneficios = () => api.get("/beneficios").then((r) => r.data);
export const canjearBeneficio = (id) => api.post(`/beneficios/${id}/canjear`).then((r) => r.data);
export const misCanjes = () => api.get("/beneficios/mis-canjes").then((r) => r.data);