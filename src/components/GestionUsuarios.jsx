import { useEffect, useState } from "react";
import api from "../api/api";
import { FaUserCheck, FaUserLock, FaUnlock } from "react-icons/fa";
import "./GestionUsuarios.css";

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [mensaje, setMensaje] = useState("");

  // 1. Cargar la lista de usuarios
  const cargarUsuarios = async () => {
    try {
      const res = await api.get("/usuarios/listar");
      setUsuarios(res.data);
    } catch (err) {
      console.error("Error al cargar usuarios", err);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  // 2. Función para Desbloquear (Punto 5 - HU04)
  const manejarDesbloqueo = async (id) => {
    try {
      // Obtenemos los datos del admin logueado para la auditoría
      const adminData = JSON.parse(localStorage.getItem("usuario"));
      
      await api.put(`/usuarios/desbloquear/${id}`, {
        adminId: adminData.id,
        ip: "127.0.0.1" // Idealmente capturada del cliente
      });

      setMensaje("Usuario desbloqueado exitosamente");
      cargarUsuarios(); // Recargar tabla
      setTimeout(() => setMensaje(""), 3000);
    } catch (err) {
      setMensaje("Error al desbloquear");
    }
  };

  return (
    <div className="gestion-container">
      <h2>Gestión de Accesos y Seguridad</h2>
      {mensaje && <div className="alerta-success">{mensaje}</div>}

      <table className="tabla-usuarios">
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Correo</th>
            <th>Estado Acceso</th>
            <th>Intentos</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((user) => (
            <tr key={user.id} className={user.cuenta_bloqueada ? "fila-bloqueada" : ""}>
              <td>{user.username}</td>
              <td>{user.correo}</td>
              <td>
                {user.cuenta_bloqueada ? (
                  <span className="badge badge-error">
                    <FaUserLock /> BLOQUEADO
                  </span>
                ) : (
                  <span className="badge badge-success">
                    <FaUserCheck /> ACTIVO
                  </span>
                )}
              </td>
              <td>{user.intentosFallidos || 0} / 3</td>
              <td>
                {user.cuenta_bloqueada && (
                  <button 
                    className="btn-desbloquear"
                    onClick={() => manejarDesbloqueo(user.id)}
                    title="Desbloquear Cuenta"
                  >
                    <FaUnlock /> Desbloquear
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}