import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { listarBeneficios, canjearBeneficio } from "../api/beneficiosApi.js";
import { verificarSesion } from "../api/authApi.js";
import LevelUp from "../services/tienda.js";
import "../css/estilos.css";
import "../css/cuenta.css";

const LOGROS = [
  { icono: "🎯", titulo: "Francotirador", bloqueado: false },
  { icono: "💎", titulo: "Comprador Diamante", bloqueado: false },
  { icono: "🔥", titulo: "En Llamas", bloqueado: false },
  { icono: "?", titulo: "Bloqueado", bloqueado: true },
  { icono: "?", titulo: "Bloqueado", bloqueado: true },
  { icono: "?", titulo: "Bloqueado", bloqueado: true },
];

const formatear = (n) => n.toLocaleString("es-CL");

export default function SistemaPuntos() {
  // Sin sesión no se llama a Usuario.obtener() (crea un usuario de ejemplo)
  const [usuario, setUsuario] = useState(() =>
    localStorage.getItem("lug_user") ? LevelUp.Usuario.obtener() : null,
  );

  const [beneficios, setBeneficios] = useState([]);
  const [canjeando, setCanjeando] = useState(false);

  // Título de la página
  useEffect(() => {
    const tituloAnterior = document.title;
    document.title = "Level-Up Gamer - Puntos LevelUp";

    return () => {
      document.title = tituloAnterior;
    };
  }, []);

  // Cargar beneficios y actualizar los datos del usuario
  useEffect(() => {
    if (!localStorage.getItem("lug_user")) return;

    listarBeneficios()
      .then(setBeneficios)
      .catch(() => LevelUp.toast("No se pudieron cargar los beneficios"));

    verificarSesion()
      .then(() => setUsuario(LevelUp.Usuario.obtener()))
      .catch(() => {});
  }, []);

  // Sin sesión iniciada: redirigir al login
  if (!usuario) return <Navigate to="/login" replace />;

  const base = (usuario.nivel - 1) * 1000;

  const porcentaje = Math.min(
    100,
    Math.round(
      ((usuario.puntosAcumulados - base) /
        (usuario.puntosSiguienteNivel - base)) *
        100,
    ),
  );

  // Canjear beneficio mediante el backend
  async function canjear(beneficio) {
    if (canjeando) return;

    setCanjeando(true);

    try {
      await canjearBeneficio(beneficio.id);
      await verificarSesion();

      setUsuario(LevelUp.Usuario.obtener());

      LevelUp.toast(`Canjeaste: ${beneficio.nombre}`);
    } catch (e) {
      LevelUp.toast(
        e.response?.data?.mensaje ?? "No se pudo realizar el canje",
      );
    } finally {
      setCanjeando(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/perfil" className="back-arrow" aria-label="Volver">
          ←
        </Link>

        <h1 className="page-title">Puntos LevelUp</h1>

        <span style={{ width: "1.3rem" }}></span>
      </header>

      <main className="container px-3 pb-5">
        <div className="puntos-card">
          <p className="etiqueta">Tu saldo</p>

          <p className="valor" id="puntos-valor">
            {formatear(usuario.puntos)}
          </p>

          <p className="sub">Puntos LevelUp</p>

          <p className="nivel-progreso" id="nivel-progreso-texto">
            Nivel {usuario.nivel} → Nivel {usuario.nivel + 1}
          </p>

          <div className="barra-progreso">
            <div
              className="barra-progreso-fill"
              id="barra-progreso-fill"
              style={{ width: `${porcentaje}%` }}
            ></div>
          </div>

          <div className="rango">
            <span id="rango-actual">{formatear(usuario.puntos)} pts</span>

            <span id="rango-siguiente">
              {formatear(usuario.puntosSiguienteNivel)} pts
            </span>
          </div>
        </div>

        <p className="logros-titulo">Logros</p>

        <div className="logros-grid">
          {LOGROS.map((logro, indice) => (
            <div
              className={`logro ${logro.bloqueado ? "bloqueado" : ""}`}
              title={logro.titulo}
              key={indice}
            >
              {logro.icono}
            </div>
          ))}
        </div>

        <p className="logros-titulo">Canjear recompensas</p>

        {beneficios.map((beneficio) => (
          <div className="reward-card" key={beneficio.id}>
            <div>
              <p className="titulo">{beneficio.nombre}</p>

              <p className="costo">{formatear(beneficio.costo)} pts</p>
            </div>

            <button
              type="button"
              className="reward-btn"
              disabled={canjeando || usuario.puntos < beneficio.costo}
              onClick={() => canjear(beneficio)}
            >
              {canjeando ? "Canjeando..." : "Canjear"}
            </button>
          </div>
        ))}
      </main>
    </div>
  );
}
