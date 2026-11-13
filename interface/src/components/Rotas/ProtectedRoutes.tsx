import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import AuthRequests from '../../fetch/AuthRequests';

type Role = 'admin' | 'user';

interface ProtectedRouteProps {
    children: ReactNode;
    roles: Role[];
}

/** Bloqueia a navegação visual; a API faz a autorização definitiva. */
export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
    if (!AuthRequests.checkTokenExpiry()) {
        AuthRequests.removeToken();
        return <Navigate to="/login" replace />;
    }
    const usuario = AuthRequests.getUsuario();
    if (!usuario || !roles.includes(usuario.role)) {
        return <Navigate to="/" replace />;
    }
    return <>{children}</>;
}