import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./Auditoria.css";

export default function Auditoria() {
  const [eventos, setEventos] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [filtroAccion, setFiltroAccion] = useState("");
  const [buscar, setBuscar] = useState("");

  const navigate = useNavigate();

  const cargarAuditoria = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const res = await api.get("/bitacora"); 
      // Si llega un 404 o error, el catch lo manejará
      setEventos(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error cargando auditoría:", err);
      // Si hay error (como el 404 que vimos en consola), limpiamos la tabla
      setEventos([]);
      setError("No se pudieron cargar los registros. Verifique la conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarAuditoria();
  }, [cargarAuditoria]);

  const handleDesbloquear = async (usuario) => {
    if (!usuario || !usuario.id) return;

    if (window.confirm(`¿Está seguro de desbloquear la cuenta de ${usuario.username}?`)) {
      try {
        const sesion = JSON.parse(localStorage.getItem("usuario") || "{}");
        
        await api.put(`/usuarios/${usuario.id}/desbloquear`, {
          adminId: sesion.id,
          adminUsername: sesion.username
        });

        alert("Usuario desbloqueado correctamente.");
        cargarAuditoria(); 
      } catch (err) {
        alert("Error al desbloquear: " + (err.response?.data?.message || err.message));
      }
    }
  };

  /**
   * CORRECCIÓN EN EL FILTRO:
   * Ahora comparamos sin importar mayúsculas/minúsculas correctamente.
   */
  const eventosFiltrados = eventos.filter((e) => {
    const accionOriginal = String(e.accion || "");
    const query = buscar.toLowerCase();
    
    // Comparamos el valor del select con la acción del evento
    const cumpleFiltroAccion = !filtroAccion || 
      accionOriginal.toUpperCase() === filtroAccion.toUpperCase();

    const cumpleBuscar = !buscar || 
      String(e.usuario?.username || "").toLowerCase().includes(query) || 
      accionOriginal.toLowerCase().includes(query) || 
      String(e.ip || e.ipOrigen || "").includes(query);

    return cumpleFiltroAccion && cumpleBuscar;
  });

  return (
    <div className="aud-bg">
      <div className="aud-shell">
        <header className="aud-header">
          <div className="aud-brand" onClick={() => navigate("/dashboard")} style={{cursor: 'pointer'}}>
            <div className="aud-logo" />
            <div>
              <h1>CRE</h1>
              <p>Auditoría del sistema</p>
            </div>
          </div>
          <div className="aud-actions">
            <button className="aud-btn ghost" onClick={cargarAuditoria} disabled={cargando}>
              {cargando ? "Cargando..." : "Recargar"}
            </button>
            <button className="aud-btn" onClick={() => navigate("/dashboard")}>Volver</button>
          </div>
        </header>

        <section className="aud-card">
          <div className="aud-card-title">
            <h2>Registros de Actividad</h2>
            <span className="aud-sub">{eventosFiltrados.length} registro(s)</span>
          </div>

          <div className="aud-filters">
            <div className="filter-group">
              <label>Búsqueda rápida</label>
              <input
                className="aud-input"
                placeholder="Usuario, IP o descripción..."
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label>Filtrar por tipo</label>
              <select className="aud-input" value={filtroAccion} onChange={(e) => setFiltroAccion(e.target.value)}>
                <option value="">Todos los eventos</option>
                <option value="LOGIN">INICIOS DE SESIÓN</option>
                <option value="FALLO_LOGIN">INTENTOS FALLIDOS</option>
                <option value="BLOQUEO_CUENTA">BLOQUEOS</option>
                <option value="CUENTA_DESBLOQUEADA">DESBLOQUEOS</option>
              </select>
            </div>
          </div>

          {error && <div className="aud-error-box"><strong>Nota:</strong> {error}</div>}

          <div className="aud-table-wrap">
            <table className="aud-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Descripción</th>
                  <th>IP</th>
                  <th>Acción Técnica</th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr><td colSpan="6" className="aud-empty">Obteniendo datos...</td></tr>
                ) : eventosFiltrados.length === 0 ? (
                  <tr><td colSpan="6" className="aud-empty">No hay datos para mostrar con este filtro.</td></tr>
                ) : (
                  eventosFiltrados.map((e) => (
                    <tr key={e.id || e.idEvento || Math.random()}> 
                      <td className="mono">{formatFecha(e.fecha || e.fechaEvento)}</td>
                      <td>
                        <div className="usercell">
                          <div className={`avatar ${!e.usuario ? 'system' : ''}`}>
                            {String(e.usuario?.username || "S")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="user-main">{e.usuario?.username || "SISTEMA"}</div>
                            <div className="user-sub">{e.usuario?.correo || "Evento de sistema"}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`pill action-${String(e.accion || "").toLowerCase()}`}>
                          {e.accion}
                        </span>
                      </td>
                      <td className="desc">{e.descripcion}</td>
                      <td className="mono">{e.ip || e.ipOrigen || "0.0.0.0"}</td>
                      <td>
                        {/* El botón aparecerá si la acción es exactamente BLOQUEO_CUENTA */}
                        {e.accion === "BLOQUEO_CUENTA" && e.usuario && (
                          <button 
                            className="aud-btn-sm" 
                            onClick={() => handleDesbloquear(e.usuario)}
                          >
                            🔓 Desbloquear
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function formatFecha(fecha) {
  if (!fecha) return "—";
  const d = new Date(fecha);
  return isNaN(d) ? String(fecha) : d.toLocaleString('es-PE');
}