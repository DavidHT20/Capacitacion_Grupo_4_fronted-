import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./Login.css";

export default function Login({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  try {
    setCargando(true);
    const res = await api.post("/usuarios/login", { correo, password });
    onLogin(res.data);
    navigate("/dashboard");
  } catch (err) {
    // Si el backend envía ResponseEntity.status(401).body(Map.of("message", "..."))
    // Axios lo recibe en err.response.data.message
    const mensaje = err.response?.data?.message || "Error inesperado";
    setError(mensaje);
  } finally {
    setCargando(false);
  }
}; 

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-brand">
          <div className="logo-dot" />
          <div>
            <h1>CRE</h1>
            <p>Inicia sesión para continuar</p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="correo">Correo</label>
            <input
              id="correo"
              type="email"
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="login-error-box">
              <span className="error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          <button 
            className={`login-btn ${cargando ? "loading" : ""}`} 
            type="submit" 
            disabled={cargando}
          >
            {cargando ? "Validando..." : "Ingresar"}
          </button>

          <div className="login-links">
            <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
          </div>
        </form>

        <div className="login-footer">
          <span>© {new Date().getFullYear()} CRE</span>
        </div>
      </div>
    </div>
  );
}