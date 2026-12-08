import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

interface TopbarProps {
	menuOpen: boolean;
	onMenuClick: () => void;
}

export function Topbar({ menuOpen, onMenuClick }: TopbarProps) {
	const [darkMode, setDarkMode] = useState(() =>
		document.documentElement.classList.contains("dark"),
	);
	const { user, logout } = useAuth();
	const location = useLocation();

	useEffect(() => {
		document.documentElement.classList.toggle("dark", darkMode);
		window.localStorage.setItem("pridesys-theme", darkMode ? "dark" : "light");
	}, [darkMode]);

	const toggleDarkMode = () => setDarkMode((prev) => !prev);

	const isAuthRoute = ["/login", "/change-password"].includes(location.pathname);

	if (isAuthRoute) {
		return null;
	}

	return (
		<header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4">
			<button
				type="button"
				onClick={onMenuClick}
				aria-expanded={menuOpen}
				aria-controls="sidebar"
				aria-label="Open menu"
				className="mr-3 flex items-center justify-center rounded-default border border-border bg-surface p-2 text-text-secondary hover:bg-surface/50 lg:hidden"
			>
				<Menu size={20} aria-hidden="true" />
			</button>
			<Link
				to="/dashboard"
				className="flex items-center gap-2 text-text-primary"
			>
				<div className="flex h-8 w-8 items-center justify-center rounded-default bg-primary p-1 text-text-inverse">
					<Sun size={18} aria-hidden="true" />
				</div>
				<span className="text-base font-bold tracking-tight">
					PrideSys internal announcement
				</span>
			</Link>

			<div className="ml-4 flex items-center gap-3">
				{user && (
					<>
						<p className="hidden sm:block text-sm text-text-muted">
							{user.email}
						</p>
						<Badge
							variant={user.role === "HR" ? "hr" : "employee"}
							className="hidden sm:inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold"
						>
							{user.role}
						</Badge>
					</>
				)}
				<button
					type="button"
					onClick={toggleDarkMode}
					aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
					className="rounded-default p-2 text-text-muted hover:bg-surface/50 transition-colors"
				>
					{darkMode ? (
						<Sun size={18} aria-hidden="true" />
					) : (
						<Moon size={18} aria-hidden="true" />
					)}
				</button>
				<Button
					type="button"
					onClick={logout}
					variant="ghost"
					size="sm"
					className="hidden md:block text-text-secondary hover:bg-danger/5 hover:text-danger"
				>
					Logout
				</Button>
			</div>
		</header>
	);
}