import { useState } from "react";
import type { FormEvent } from "react";
import { loginUser } from "../services/authService";
import type { LoginRequest } from "../types/auth";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function LoginPage() {
	const [form, setForm] = useState<LoginRequest>({
		email: "",
		password: "",
	});

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const navigate = useNavigate();
	const { login } = useAuth();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setLoading(true);

		try {
			const result = await loginUser(form);

			login(result.token, result.email, result.role, result.mustChangePassword);

			if (result.mustChangePassword) {
				navigate("/change-password", { replace: true });
			} else {
				navigate("/dashboard", { replace: true });
			}
		} catch (err) {
			if (axios.isAxiosError(err)) {
				const status = err.response?.status;
				const message = err.response?.data?.message as string | undefined;

				if (status === 429 && message) {
					setError(message);
				} else if (status === 403 && message) {
					// account deactivated
					setError(message);
				} else if (status === 401) {
					setError("Invalid email or password.");
				} else if (!err.response) {
					setError("Cannot reach the server. Please try again.");
				} else {
					setError("Login failed. Please try again.");
				}
			} else {
				setError("Login failed. Please try again.");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-100 px-4 py-10">
			<section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl sm:p-10">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white">
						IA
					</div>

					<h1 className="text-2xl font-bold tracking-tight text-slate-900">
						Internal Announcements
					</h1>

					<p className="mt-2 text-sm text-slate-500">
						Sign in to your employee account
					</p>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div>
						<label
							htmlFor="email"
							className="mb-2 block text-sm font-medium text-slate-700"
						>
							Email address
						</label>

						<input
							id="email"
							type="email"
							autoComplete="username"
							placeholder="you@company.com"
							value={form.email}
							onChange={(event) =>
								setForm({ ...form, email: event.target.value })
							}
							required
							className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
						/>
					</div>

					<div>
						<label
							htmlFor="password"
							className="mb-2 block text-sm font-medium text-slate-700"
						>
							Password
						</label>

						<input
							id="password"
							type="password"
							autoComplete="current-password"
							placeholder="Enter your password"
							value={form.password}
							onChange={(event) =>
								setForm({ ...form, password: event.target.value })
							}
							required
							className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
						/>
					</div>

					{error && (
						<div
							role="alert"
							className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
						>
							{error}
						</div>
					)}

					<button
						type="submit"
						disabled={loading}
						className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{loading ? "Signing in..." : "Sign In"}
					</button>
				</form>

				<p className="mt-8 text-center text-xs text-slate-400">
					Internal Announcements & Policy Acknowledgement System
				</p>
			</section>
		</main>
	);
}
