import { useEffect, useId } from "react";

// Modal reutilizable del panel admin: se cierra con Escape, con la X
// y haciendo clic en el fondo oscuro.
export default function ModalAdmin({
  titulo,
  onCerrar,
  children,
  ancho = 520,
  cerrarConFondo = true,
}) {
  const idTitulo = useId();

  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [onCerrar]);

  return (
    <div
      className="modal-admin-fondo"
      onClick={cerrarConFondo ? onCerrar : undefined}
    >
      <div
        className="modal-admin"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        style={{ maxWidth: ancho }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-admin-cabecera">
          <h2 id={idTitulo}>{titulo}</h2>
          <button
            type="button"
            className="modal-admin-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        <div className="modal-admin-cuerpo">{children}</div>
      </div>
    </div>
  );
}