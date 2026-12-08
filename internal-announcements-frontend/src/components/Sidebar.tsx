import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
	CalendarDays,
	KeyRound,
	LayoutDashboard,
	Megaphone,
	Menu,
	Plus,
	Users,
	X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

interface NavItem {
	to: string;
	label: string;
	icon: React.ComponentType<{ size?: number; className?: string }>;
	end?: boolean;
}

interface NavSection {
	title: string;
	items: NavItem[];
}

const dashboard: NavItem = {
	to: "/dashboard",
	label: "Dashboard",
	icon: LayoutDashboard,
};
const announcements: NavItem = {
	to: "/announcements",
	label: "Announcements",
	icon: Megaphone,
	end: true,
};
const changePassword: NavItem = {
	to: "/change-password",
	label: "Change Password",
	icon: KeyRound,
};

const hrSections: NavSection[] = [
	{ title: "Overview", items: [dashboard, announcements] },
	{
		title: "Manage",
		items: [
			{ to: "/announcements/create", label: "Create Announcement", icon: Plus },
			{ to: "/employees", label: "Employees", icon: Users },
		],
	},
	{ title: "Account", items: [changePassword] },
];

const employeeSections: NavSection[] = [
	{ title: "Overview", items: [dashboard, announcements] },
	{ title: "Account", items: [changePassword] },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
	`flex items-center gap-3 rounded-default px-3 py-2.5 text-sm font-medium transition ${
		isActive
			? "bg-primary/10 text-primary"
			: "text-text-secondary hover:bg-surface/50 hover:text-text-primary"
	}`;

export function Sidebar() {
	const { user, logout } = useAuth();
	const [open, setOpen] = useState(false);

	const isHR = user?.role === "HR";
	const sections = isHR ? hrSections : employeeSections;
	const initial = (user?.email?.[0] ?? "U").toUpperCase();

	const close = () => setOpen(false);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open]);

	const brand = (
		<Link
			to="/dashboard"
			onClick={close}
			className="flex items-center gap-2 text-text-primary"
		>
			<div className="flex h-8 w-8 items-center justify-center rounded-default bg-primary p-1 text-text-inverse">
				<CalendarDays size={18} aria-hidden="true" />
			</div>
			<span className="text-base font-bold tracking-tight">
				PrideSys internal announcement
			</span>
		</Link>
	);

	return (
		<>
			{/* Mobile drawer overlay */}
			{open && (
				<div
					className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
					onClick={close}
					aria-hidden="true"
				/>
			)}

			<aside
				id="sidebar"
				aria-label="Main navigation"
				className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 ${
					open ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				{/* Brand */}
				<div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
					{brand}
					<button
						type="button"
						onClick={close}
						aria-label="Close menu"
						className="rounded-default p-2 text-text-muted hover:bg-surface/50 md:hidden"
					>
						<X size={20} aria-hidden="true" />
					</button>
				</div>

				{/* Links */}
				<nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
					{sections.map((section) => (
						<div key={section.title}>
							<p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
								{section.title}
							</p>
							<ul className="space-y-1">
								{section.items.map(({ to, label, icon: Icon, end }) => (
									<li key={to}>
										<NavLink
											to={to}
											end={end}
											onClick={close}
											className={linkClass}
										>
											{({ isActive }) => (
												<>
													<Icon
														size={18}
														aria-hidden="true"
														className={isActive ? "text-primary" : "text-text-muted"}
													/>
													{label}
												</>
											)}
										</NavLink>
									</li>
								))}
							</ul>
						</div>
					))}
				</nav>

				{/* User + Logout */}
				<div className="shrink-0 border-t border-border p-4">
					<div className="flex items-center gap-3">
						<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-text-inverse">
							{initial}
						</div>
						<div className="min-w-0">
							<p className="truncate text-sm font-medium text-text-primary">
								{user?.email ?? "User"}
							</p>
							<Badge
								variant={isHR ? "hr" : "employee"}
								className="mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold"
							>
								{user?.role ?? "Unknown"}
							</Badge>
						</div>
					</div>

					<Button
						type="button"
						onClick={logout}
						variant="ghost"
						size="sm"
						className="mt-4 w-full text-text-secondary hover:bg-danger/5 hover:text-danger"
					>
						Logout
					</Button>
				</div>
			</aside>

			{/* Mobile hamburger button */}
			<button
				type="button"
				onClick={() => setOpen(true)}
				aria-expanded={open}
				aria-controls="sidebar"
				aria-label="Open menu"
				className="md:hidden flex items-center justify-center rounded-default border border-border bg-surface p-2 text-text-secondary hover:bg-surface/50"
			>
				<Menu size={20} aria-hidden="true" />
			</button>
		</>
	);
}