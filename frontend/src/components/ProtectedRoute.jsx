import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { isAuthenticated, bootstrapped } = useAuth();

  if (!bootstrapped) {
    return (
      <div className="grid min-h-screen place-items-center font-display text-ink-deep">
        Loading your timeline...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
