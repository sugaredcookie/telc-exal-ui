import { Navigate } from "react-router-dom";
import { isAuthenticatedByType } from "../services/auth/tokenService";

const AdminProtected = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticatedByType('admin')) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

export default AdminProtected;
