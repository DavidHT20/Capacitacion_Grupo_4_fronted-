import axios from "axios";

// La URL base apunta al puerto 8080 de tu Backend en Spring Boot
const API_URL = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, 
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Interceptor de respuesta:
 * Mantenemos la estructura de Axios para que el Frontend pueda leer los datos.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 1. Registro para ti como desarrollador en la consola
    console.error("Detalle técnico del error:", error);

    // 2. Si el servidor no responde (Backend apagado)
    if (!error.response) {
      return Promise.reject({
        message: "El servidor no responde. Verifica que Spring Boot esté corriendo."
      });
    }

    // 3. Devolvemos el error original pero asegurándonos de que tenga el mensaje
    // Esto permite que err.response.data.message siga existiendo en Login.jsx
    return Promise.reject(error);
  }
);

export default api;