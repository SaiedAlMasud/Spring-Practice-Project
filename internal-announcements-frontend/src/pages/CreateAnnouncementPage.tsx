import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import api from "../services/api";
import {
	getDepartments,
	type Department,
} from "../services/departmentService";
import type { AnnouncementFormValues } from "../components/AnnouncementForm";
import AnnouncementForm from "../components/AnnouncementForm";
import { PageHeader } from "../components/ui/page-header";

export default function CreateAnnouncementPage() {
	const navigate = useNavigate();

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const [departments, setDepartments] = useState<Department[]>([]);
	const [departmentLoading, setDepartmentLoading] = useState(true);
	const [departmentError, setDepartmentError] = useState("");
	const [departmentsReloadKey, setDepartmentsReloadKey] = useState(0);

	useEffect(() => {
		let cancelled = false;

		async function loadDepartments() {
			try {
				const data = await getDepartments();

				if (!cancelled) {
					setDepartments(data);
				}
			} catch (err: unknown) {
				if (cancelled) {
					return;
				}

				if (axios.isAxiosError(err)) {
					if (!err.response) {
						setDepartmentError(
							"Unable to connect to the server. Check that the backend is running.",
						);
					} else {
						setDepartmentError(
							err.response.data?.message ?? "Failed to load departments.",
						);
					}
				} else {
					setDepartmentError("Failed to load departments.");
				}
			} finally {
				if (!cancelled) {
					setDepartmentLoading(false);
				}
			}
		}

		void loadDepartments();

		return () => {
			cancelled = true;
		};
	}, [departmentsReloadKey]);

	const retryDepartments = () => {
		setDepartmentError("");
		setDepartmentLoading(true);
		setDepartmentsReloadKey((current) => current + 1);
	};

	const handleSubmit = async (values: AnnouncementFormValues) => {
		setError("");

		if (departmentLoading || departmentError) {
			setError("Please wait until departments are loaded successfully.");
			return;
		}

		if (!values.expiresAt) {
			setError("Please select an expiry date and time.");
			return;
		}

		const expiryDate = new Date(values.expiresAt);

		if (Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
			setError("Expiry date and time must be in the future.");
			return;
		}

		setLoading(true);

		try {
			await api.post("/announcements", {
				title: values.title.trim(),
				body: values.body.trim(),
				type: values.type,
				targetDepartmentId: values.targetDepartmentId
					? Number(values.targetDepartmentId)
					: null,
				expiresAt: expiryDate.toISOString(),
			});

			toast.success("Announcement created successfully.");
			navigate("/announcements");
		} catch (err: unknown) {
			let message = "An unexpected error occurred.";

			if (axios.isAxiosError(err)) {
				const status = err.response?.status;

				if (!err.response) {
					message = "Unable to connect to the server.";
				} else if (status === 400) {
					message =
						err.response.data?.message ??
						"Invalid input. Please check your form.";
				} else if (status === 401) {
					message = "Session expired. Please log in again.";
				} else if (status === 403) {
					message = "Only HR users can create announcements.";
				} else if (status === 404) {
					message = "The selected department or resource was not found.";
				} else {
					message =
						err.response.data?.message ??
						"Failed to create announcement. Please try again.";
				}
			}

			setError(message);
			toast.error(message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="mx-auto w-full max-w-3xl">
			<Link
				to="/announcements"
				className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
			>
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Back to announcements
			</Link>

			<PageHeader
				title="New announcement"
				description="Publish a general announcement or a policy for employees."
			/>

			<AnnouncementForm
				departments={departments}
				departmentsLoading={departmentLoading}
				departmentError={departmentError}
				onRetryDepartments={retryDepartments}
				onSubmit={(values) => void handleSubmit(values)}
				onCancel={() => navigate("/announcements")}
				submitting={loading}
				submitLabel="Publish announcement"
				error={error}
			/>
		</div>
	);
}
