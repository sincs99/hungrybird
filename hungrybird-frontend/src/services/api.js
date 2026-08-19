import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Authentifizierungs-Token setzen
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    console.log("Authorization Header gesetzt:", `Bearer ${token}`);
  } else {
    delete api.defaults.headers.common["Authorization"];
    console.log("Authorization Header entfernt");
  }
};

// Anfrage-Interceptor (Debugging und Token-Handling)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    console.log("JWT im Local Storage (nach Abfrage):", token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Authorization Header gesetzt (Debugging):", `Bearer ${token}`);
    } else {
      console.warn("Kein Auth-Token gefunden! Die Anfrage könnte fehlschlagen.");
    }
    console.log("Request Config (Debugging):", config);
    return config;
  },
  (error) => {
    console.error("Anfragefehler:", error);
    return Promise.reject(error);
  }
);

// Antwort-Interceptor (Fehlerbehandlung)
api.interceptors.response.use(
  (response) => {
    console.log("Antwort erfolgreich:", response);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error("Antwortfehler:", error.response.status, error.response.data);
      if (error.response.status === 401) {
        console.error("Unauthorized! Bitte überprüfen Sie die Anmeldedaten.");
        localStorage.removeItem("authToken");
        alert("Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.");
        window.location.href = "/login";
      }
    } else if (error.request) {
      console.error("Anfragefehler (keine Antwort erhalten):", error.request);
    } else {
      console.error("Allgemeiner Fehler:", error.message);
    }
    return Promise.reject(error);
  }
);

// Benutzerverwaltung
export const fetchUsers = () => api.get("/users");
export const createUser = (userData) => api.post("/users", userData);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const updateUserProfile = (profileData) => api.put("/profile", profileData);

// Weitere API-Aufrufe
export const fetchVouchers = (filter = "", page = 1, perPage = 10) => {
  const params = { filter, page, per_page: perPage };
  console.log("Fetch Vouchers Params (Debugging):", params);
  return api.get("/vouchers", { params });
};

export const login = (username, password) => {
  console.log("Login-Daten gesendet (Debugging):", { username });
  return api.post("/login", { username, password });
};

export const createVoucher = (voucherData) => {
  console.log("Voucher-Daten gesendet (Debugging):", voucherData);
  return api.post("/vouchers/", voucherData);
};

export const updateVoucher = (id, voucherData) => {
  console.log("Voucher-Update gesendet (Debugging):", { id, voucherData });
  return api.put(`/vouchers/${id}`, voucherData);
};

export const deleteVoucher = (id) => {
  console.log("Voucher-Löschanfrage gesendet (Debugging):", { id });
  return api.delete(`/vouchers/${id}`);
};

// Token-Verwaltung
export const getUserProfile = () => api.get("/profile");
export const checkToken = () => api.get("/check_token");

// Benutzerregistrierung und Logout
export const registerUser = (userData) => api.post("/register", userData);
export const logout = () => {
  localStorage.removeItem("authToken");
  delete api.defaults.headers.common["Authorization"];
  window.location.href = "/login";
};

export default api;
