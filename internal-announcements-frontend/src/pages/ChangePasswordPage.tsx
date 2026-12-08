import { useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { Button } from "../components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { PageHeader } from "../components/ui/page-header";
import { toast } from "../lib/toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface PasswordFieldProps {
	id: string;
	label: string;
	value: string;
	autoComplete: string;
	onChange: (value: string) => void;
}

function PasswordField({
	id,
	label,
	value,
	autoComplete,
	onChange,
}: PasswordFieldProps) {
	const [visible, setVisible] = useState(false);

	return (
		<div className="space-y-2">
			<label
				htmlFor={id}
				className="block text-sm font-medium text-text-primary"
			>
				{label}
			</label>
			<div className="relative">
				<Input
					id={id}
					type={visible ? "text" : "password"}
					autoComplete={autoComplete}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					required
					className="pr-12"
				/>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => setVisible((previous) => !previous)}
					aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
					aria-pressed={visible}
					aria-controls={id}
					className="absolute inset-y-0 right-1 h-auto px-2 py-0 text-text-muted hover:text-text-primary"
				>
					{visible ? (
						<EyeOff size={18} aria-hidden="true" />
					) : (
						<Eye size={18} aria-hidden="true" />
					)}
				</Button>
			</div>
		</div>
	);
}

interface ApiErrorResponse {
	message?: unknown;
}

export default function ChangePasswordPage() {
	const navigate = useNavigate();
	const { logout, user } = useAuth();

	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");

		if (newPassword.length < 8) {
			setError("New password must be at least 8 characters");
			return;
		}
		if (newPassword !== confirmPassword) {
			setError("Passwords do not match");
			return;
		}

		try {
			setLoading(true);
			await api.post("/account/change-password", {
				currentPassword,
				newPassword,
			});
			toast.success("Password changed. Please log in again with your new password.");
			logout();
			navigate("/login");
		} catch (err: unknown) {
			if (axios.isAxiosError<ApiErrorResponse>(err)) {
				const message = err.response?.data?.message;
				setError(
					typeof message === "string"
						? message
						: "Could not change password",
				);
			} else {
				setError("Could not change password");
			}
		} finally {
			setLoading(false);
		}
	};

	const strength =
		newPassword.length < 8
			? { label: "Weak", className: "text-danger" }
			: newPassword.length > 72
				? { label: "Too long", className: "text-danger" }
				: newPassword.length < 12
					? { label: "Fair", className: "text-warning" }
					: { label: "Strong", className: "text-success" };

	const passwordForm = (
		<form onSubmit={handleSubmit}>
			<CardContent className="space-y-5">
				{error && (
					<div
						role="alert"
						aria-live="assertive"
						className="rounded-default border border-danger-light bg-danger-light p-3 text-sm text-danger-text"
					>
						{error}
					</div>
				)}

				<PasswordField
					id="current-password"
					label="Current password"
					autoComplete="current-password"
					value={currentPassword}
					onChange={setCurrentPassword}
				/>

				<div className="space-y-2">
					<PasswordField
						id="new-password"
						label="New password"
						autoComplete="new-password"
						value={newPassword}
						onChange={setNewPassword}
					/>
					<p className="text-xs text-text-secondary">
						Use 8–72 characters. Strength:{" "}
						<span className={`font-medium ${strength.className}`}>
							{newPassword ? strength.label : "Not entered"}
						</span>
					</p>
				</div>

				<PasswordField
					id="confirm-password"
					label="Confirm new password"
					autoComplete="new-password"
					value={confirmPassword}
					onChange={setConfirmPassword}
				/>
			</CardContent>

			<CardFooter>
				<Button
					type="submit"
					loading={loading}
					disabled={loading}
					className="w-full"
				>
					{loading ? "Saving..." : "Change password"}
				</Button>
			</CardFooter>
		</form>
	);

	if (user?.mustChangePassword) {
		return (
			<main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
				<Card className="w-full max-w-md">
					<CardHeader className="items-center text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
							<KeyRound size={22} aria-hidden="true" />
						</div>
						<CardTitle className="text-xl font-semibold">
							Change your password
						</CardTitle>
						<p className="text-sm text-text-secondary">
							For your security, choose a new password before continuing.
						</p>
					</CardHeader>
					{passwordForm}
				</Card>
			</main>
		);
	}

	return (
		<AppLayout>
			<section className="mx-auto w-full max-w-3xl">
				<PageHeader
					title="Change password"
					description="Update your password to keep your account secure."
				/>
				<Card>{passwordForm}</Card>
			</section>
		</AppLayout>
	);
}
