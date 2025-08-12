// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import FinancialReportsPage from "./Pages/FinancialReportsPage";
import CollectionDetailPage from "./Pages/CollectionDetailPage";
import ContributionListPage from "./Pages/ContributionListPage";
import { useState, useEffect } from "react";

// Fake auth hook for now (replace with your JWT auth logic)
function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // On mount, check if token exists
    const token = localStorage.getItem("token");
    if (token) {
      // You might decode the token to get role here
      setUser({ role: "admin", name: "Demo User" });
    }
  }, []);

  return { user, setUser };
}

function ProtectedRoute({ children, role, user }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  const { user, setUser } = useAuth();

  return (
    <Router>
      <Routes>
        <Route
          path="/financial-reports-page"
          element={<FinancialReportsPage user={user} />}
        />
        <Route
          path="/collection/:batchId"
          element={
            <ProtectedRoute user={user}>
              <CollectionDetailPage user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contributions"
          element={
            <ProtectedRoute user={user}>
              <ContributionListPage user={user} />
            </ProtectedRoute>
          }
        />
        {/* Placeholder login page for now */}
        <Route
          path="/"
          element={
            <div style={{ padding: 20 }}>
              <h2>Login</h2>
              <button
                onClick={() => {
                  localStorage.setItem("token", "fake-jwt");
                  setUser({ role: "admin", name: "Demo User" });
                }}
              >
                Login as Admin
              </button>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
