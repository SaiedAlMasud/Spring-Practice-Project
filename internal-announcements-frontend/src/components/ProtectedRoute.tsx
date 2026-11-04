import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types/auth";

interface ProtectedRouteProps {
	children: ReactNode;
	allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
	children,
	allowedRoles,
}: ProtectedRouteProps) {
	const { user, token, loading } = useAuth();
	const location = useLocation();

	if (loading) {
		return (
			<div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
				Loading...
			</div>
		);
	}

	if (!user || !token) {
		return <Navigate to="/" replace />;
	}

	if (user.mustChangePassword && location.pathname !== "/change-password") {
		return <Navigate to="/change-password" replace />;
	}

	if (allowedRoles && !allowedRoles.includes(user.role)) {
		return <Navigate to="/dashboard" replace />;
	}

	return children;
}
