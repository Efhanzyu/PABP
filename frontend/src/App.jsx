import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MomentsPage from "./pages/MomentsPage";
import MomentFormPage from "./pages/MomentFormPage";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/moments" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/moments" element={<MomentsPage />} />
          <Route path="/moments/new" element={<MomentFormPage />} />
          <Route path="/moments/:id/edit" element={<MomentFormPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/moments" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
