import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import type { UserRole } from "../types/auth";
import { logoutUser } from "../services/authService";
import { refreshSession } from "../services/api";
import {
	setAccessToken,
	setSessionExpiredHandler,
} from "../services/tokenStore";

interface AuthUser {
	email: string;
	role: UserRole;
	mustChangePassword: boolean;
}

interface AuthContextType {
	user: AuthUser | null;
	token: string | null;
	loading: boolean;
	login: (
		token: string,
		email: string,
		role: UserRole,
		mustChangePassword: boolean,
	) => void;
	updatePasswordChanged: () => void;
	logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(null);
	const [user, setUser] = useState<AuthUser | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		["token", "email", "role", "mustChangePassword"].forEach((key) =>
			localStorage.removeItem(key),
		);
	}, []);

	useEffect(() => {
		let active = true;

		refreshSession()
			.then((session) => {
				if (!active) return;
				setToken(session.token);
				setUser({
					email: session.email,
					role: session.role,
					mustChangePassword: session.mustChangePassword,
				});
			})
			.catch(() => {
				if (!active) return;
				setAccessToken(null);
				setToken(null);
				setUser(null);
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, []);

	useEffect(() => {
		setSessionExpiredHandler(() => {
			setAccessToken(null);
			setToken(null);
			setUser(null);
		});

		return () => setSessionExpiredHandler(null);
	}, []);

	const login = (
		newToken: string,
		email: string,
		role: UserRole,
		mustChangePassword: boolean,
	) => {
		setAccessToken(newToken);
		setToken(newToken);
		setUser({ email, role, mustChangePassword });
	};

	const updatePasswordChanged = () => {
		setUser((currentUser) =>
			currentUser ? { ...currentUser, mustChangePassword: false } : null,
		);
	};

	const logout = () => {
		logoutUser().catch(() => {});

		setAccessToken(null);
		setToken(null);
		setUser(null);
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				loading,
				login,
				updatePasswordChanged,
				logout,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth must be used inside AuthProvider");
	}

	return context;
}
