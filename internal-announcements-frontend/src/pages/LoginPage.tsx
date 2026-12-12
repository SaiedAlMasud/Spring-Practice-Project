import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";

import { loginUser } from "../services/authService";
import type { LoginRequest } from "../types/auth";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/pridesys-logo.svg";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../components/ui/card";

export default function LoginPage() {
	const [form, setForm] = useState<LoginRequest>({
		email: "",
		password: "",
	});

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [lockedOut, setLockedOut] = useState(false);
	const [showPassword, setShowPassword] = useState(false);

	const navigate = useNavigate();
	const { login } = useAuth();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		setLockedOut(false);
		setLoading(true);

		try {
			const result = await loginUser(form);

			login(result.token, result.email, result.role, result.mustChangePassword);

			if (result.mustChangePassword) {
				navigate("/change-password", { replace: true });
			} else {
				navigate("/dashboard", { replace: true });
			}
		} catch (err: unknown) {
			if (axios.isAxiosError<{ message?: unknown }>(err)) {
				const status = err.response?.status;
				const message =
					typeof err.response?.data?.message === "string"
						? err.response.data.message
						: undefined;

				if (status === 429) {
					setError(message ?? "Too many failed login attempts.");
					setLockedOut(true);
				} else if (status === 403 && message) {
					setError(message);
				} else if (status === 401) {
					setError("Invalid email or password.");
				} else if (!err.response) {
					setError("Cannot reach the server. Please try again.");
				} else {
					setError(message ?? "Login failed. Please try again.");
				}
			} else {
				setError("Login failed. Please try again.");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
			<form
				onSubmit={handleSubmit}
				aria-label="Sign in"
				className="w-full max-w-md"
			>
				<Card>
					<CardHeader className="items-center px-6 pb-4 pt-8 text-center sm:px-8">
						<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-default bg-primary p-1 text-text-inverse">
							<img
								src={logo}
								alt="PrideSys"
								className="h-full w-full max-h-[48px] max-w-[48px] object-contain"
							/>
						</div>
						<CardTitle className="text-xl font-semibold tracking-tight sm:text-2xl">
							PrideSys internal announcement
						</CardTitle>
						<p className="mt-1 text-sm text-text-secondary">
							Sign in to view company announcements and policies.
						</p>
					</CardHeader>

					<CardContent className="space-y-5 px-6 pb-6 sm:px-8">
						{error && (
							<div
								role="alert"
								aria-live="assertive"
								className="rounded-default border border-danger-light bg-danger-light p-3 text-sm text-danger-text"
							>
								<p>{error}</p>
								{lockedOut && (
									<p className="mt-1 font-medium">
										Please wait 5 minutes before trying again.
									</p>
								)}
							</div>
						)}

						<div className="space-y-2">
							<label
								htmlFor="email"
								className="block text-sm font-medium text-text-primary"
							>
								Email address
							</label>
							<Input
								id="email"
								type="email"
								autoComplete="username"
								autoFocus
								placeholder="you@company.com"
								value={form.email}
								onChange={(event) =>
									setForm({ ...form, email: event.target.value })
								}
								required
							/>
						</div>

						<div className="space-y-2">
							<label
								htmlFor="password"
								className="block text-sm font-medium text-text-primary"
							>
								Password
							</label>
							<div className="relative">
								<Input
									id="password"
									type={showPassword ? "text" : "password"}
									autoComplete="current-password"
									placeholder="Enter your password"
									value={form.password}
									onChange={(event) =>
										setForm({ ...form, password: event.target.value })
									}
									required
									className="pr-12"
								/>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() =>
										setShowPassword((previous) => !previous)
									}
									aria-label={
										showPassword
											? "Hide password"
											: "Show password"
									}
									aria-pressed={showPassword}
									aria-controls="password"
									className="absolute inset-y-0 right-1 h-auto px-2 py-0 text-text-muted hover:text-text-primary"
								>
									{showPassword ? (
										<EyeOff size={18} aria-hidden="true" />
									) : (
										<Eye size={18} aria-hidden="true" />
									)}
								</Button>
							</div>
						</div>
					</CardContent>

					<CardFooter className="px-6 pb-8 pt-0 sm:px-8">
						<Button
							type="submit"
							loading={loading}
							disabled={loading}
							className="w-full"
						>
							{loading ? "Signing in..." : "Sign in"}
						</Button>
					</CardFooter>
				</Card>
			</form>
		</main>
	);
}
