import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export default function AppLayout() {
	return (
		<div className="min-h-screen bg-background">
			<Sidebar />
			<div className="md:ml-64">
				<Topbar />
				<main className="overflow-auto p-4 sm:p-6 lg:p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}