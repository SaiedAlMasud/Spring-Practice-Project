import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export default function AppLayout() {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const closeSidebar = useCallback(() => setSidebarOpen(false), []);
	const openSidebar = useCallback(() => setSidebarOpen(true), []);

	return (
		<div className="flex min-h-screen bg-background">
			<Sidebar open={sidebarOpen} onClose={closeSidebar} />
			<div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
				<Topbar menuOpen={sidebarOpen} onMenuClick={openSidebar} />
				<main className="flex-1 p-4 sm:p-6 lg:p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}