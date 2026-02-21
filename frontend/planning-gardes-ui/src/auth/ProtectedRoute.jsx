import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // ❌ Pas connecté
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Mauvais rôle
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Autorisé
  return children;
}

export default ProtectedRoute;
