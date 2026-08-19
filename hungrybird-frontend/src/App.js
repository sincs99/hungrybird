import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import VouchersList from './components/VouchersList';
import AdminUserManagement from './components/AdminUserManagement';
import RestaurantProfile from './components/RestaurantProfile';


function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("authToken"));

  // Überprüfen des Tokens beim ersten Laden der App
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    console.log("Initialer Authentifizierungsstatus:", !!token);
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (userData) => {
    console.log("Login erfolgreich:", userData);
    localStorage.setItem("authToken", userData.access_token); // Speichern des Tokens
    setIsAuthenticated(true); // Benutzer als authentifiziert markieren
  };

  const handleLogout = () => {
    console.log("Logout ausgeführt");
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <Routes>
        {/* Login Route */}
        <Route
          path="/login"
          element={
            !isAuthenticated ? (
              <Login onLogin={handleLogin} />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        {/* Dashboard Route */}
        <Route
          path="/dashboard/*"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Vouchers Management Route */}
        <Route
          path="/dashboard/vouchers"
          element={
            isAuthenticated ? (
              <VouchersList />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Catch-all Route */}
        <Route path="*" element={<Navigate to="/login" />} />
        <Route path="/dashboard/admin/users" element={<AdminUserManagement />} />
        <Route path="/dashboard/restaurant/profile" element={<RestaurantProfile />} />

      </Routes>
    </Router>
  );
}

export default App;
