import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

import type { AnnouncementType } from "../types/announcement";
import type { Department } from "../services/departmentService";
import { cn } from "../lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Textarea } from "./ui/textarea";

export interface AnnouncementFormValues {
	title: string;
	body: string;
	type: AnnouncementType;
	targetDepartmentId: string;
	expiresAt: string;
}

const EMPTY_ANNOUNCEMENT_FORM: AnnouncementFormValues = {
	title: "",
	body: "",
	type: "GENERAL",
	targetDepartmentId: "",
	expiresAt: "",
};

const TITLE_MAX_LENGTH = 200;

type FieldName = "title" | "body" | "expiresAt";
type FieldErrors = Partial<Record<FieldName, string>>;

interface FieldShellProps {
	id: string;
	label: string;
	required?: boolean;
	error?: string;
	hint?: string;
	children: ReactNode;
}

function FieldShell({
	id,
	label,
	required,
	error,
	hint,
	children,
}: FieldShellProps) {
	return (
		<div className="min-w-0">
			<label
				htmlFor={id}
				className="mb-1.5 flex items-center gap-1 text-sm font-medium text-text-primary"
			>
				{label}
				{required && (
					<span className="text-danger" aria-hidden="true">
						*
					</span>
				)}
				{required && <span className="sr-only">(required)</span>}
			</label>

			{children}

			{error ? (
				<p
					id={`${id}-error`}
					className="mt-1.5 text-xs font-medium text-danger-text"
				>
					{error}
				</p>
			) : (
				hint && (
					<p id={`${id}-hint`} className="mt-1.5 text-xs text-text-muted">
						{hint}
					</p>
				)
			)}
		</div>
	);
}

interface AnnouncementFormProps {
	initialValues?: AnnouncementFormValues;
	departments: Department[];
	departmentsLoading: boolean;
	departmentError?: string;
	onRetryDepartments?: () => void;
	onSubmit: (values: AnnouncementFormValues) => void;
	onCancel: () => void;
	submitting: boolean;
	submitLabel: string;
	error?: string;
}

export default function AnnouncementForm({
	initialValues = EMPTY_ANNOUNCEMENT_FORM,
	departments,
	departmentsLoading,
	departmentError = "",
	onRetryDepartments,
	onSubmit,
	onCancel,
	submitting,
	submitLabel,
	error = "",
}: AnnouncementFormProps) {
	const [values, setValues] = useState<AnnouncementFormValues>(initialValues);
	const [errors, setErrors] = useState<FieldErrors>({});
	const [formError, setFormError] = useState("");

	const departmentsUnavailable = departmentsLoading || Boolean(departmentError);
	const bannerError = error || formError;

	function updateField<K extends keyof AnnouncementFormValues>(
		field: K,
		value: AnnouncementFormValues[K],
	) {
		setValues((previous) => ({ ...previous, [field]: value }));
		setFormError("");

		if (field === "title" || field === "body" || field === "expiresAt") {
			setErrors((previous) => ({ ...previous, [field]: undefined }));
		}
	}

	function validate(): FieldErrors {
		const next: FieldErrors = {};

		if (!values.title.trim()) {
			next.title = "Title is required.";
		} else if (values.title.length > TITLE_MAX_LENGTH) {
			next.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
		}

		if (!values.body.trim()) {
			next.body = "Body is required.";
		}

		if (!values.expiresAt) {
			next.expiresAt = "Expiry date and time is required.";
		} else {
			const expiryDate = new Date(values.expiresAt);

			if (
				Number.isNaN(expiryDate.getTime()) ||
				expiryDate <= new Date()
			) {
				next.expiresAt = "Expiry date and time must be in the future.";
			}
		}

		return next;
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setFormError("");

		if (departmentsUnavailable) {
			setFormError("Please wait until departments are loaded successfully.");
			return;
		}

		const nextErrors = validate();
		setErrors(nextErrors);

		const firstInvalid = (
			["title", "expiresAt", "body"] as FieldName[]
		).find((field) => nextErrors[field]);

		if (firstInvalid) {
			document.getElementById(`announcement-${firstInvalid}`)?.focus();
			return;
		}

		onSubmit(values);
	}

	const titleLength = values.title.length;
	const isPolicy = values.type === "POLICY";

	return (
		<Card>
			<form onSubmit={handleSubmit} noValidate>
				<CardContent className="p-6 sm:p-8">
					{bannerError && (
						<div
							role="alert"
							className="mb-6 rounded-default border border-danger/30 bg-danger-light p-3 text-sm text-danger-text"
						>
							{bannerError}
						</div>
					)}

					<div className="grid gap-5 sm:grid-cols-2">
						<div className="sm:col-span-2">
							<FieldShell
								id="announcement-title"
								label="Title"
								required
								error={errors.title}
							>
								<Input
									id="announcement-title"
									name="title"
									type="text"
									required
									maxLength={TITLE_MAX_LENGTH}
									value={values.title}
									onChange={(event) =>
										updateField("title", event.target.value)
									}
									placeholder="Enter announcement title"
									aria-invalid={Boolean(errors.title)}
									aria-describedby={
										errors.title ? "announcement-title-error" : undefined
									}
								/>

								<div className="mt-1.5 flex justify-end">
									<span
										className={cn(
											"text-xs tabular-nums",
											titleLength >= TITLE_MAX_LENGTH
												? "text-danger-text"
												: "text-text-muted",
										)}
									>
										{titleLength}/{TITLE_MAX_LENGTH}
									</span>
								</div>
							</FieldShell>
						</div>

						<div>
							<FieldShell
								id="announcement-type"
								label="Type"
								required
								hint="Policy announcements require employees to acknowledge them."
							>
								<Select
									id="announcement-type"
									name="type"
									value={values.type}
									onChange={(event) =>
										updateField(
											"type",
											event.target.value as AnnouncementType,
										)
									}
								>
									<option value="GENERAL">General</option>
									<option value="POLICY">Policy</option>
								</Select>

								<div className="mt-2">
									<Badge variant={isPolicy ? "policy" : "general"}>
										{isPolicy ? "Requires acknowledgement" : "Informational"}
									</Badge>
								</div>
							</FieldShell>
						</div>

						<div>
							<FieldShell
								id="announcement-department"
								label="Target department"
								hint="Leave as All departments to reach everyone."
							>
								<Select
									id="announcement-department"
									name="targetDepartmentId"
									value={values.targetDepartmentId}
									onChange={(event) =>
										updateField("targetDepartmentId", event.target.value)
									}
									disabled={departmentsUnavailable}
									aria-invalid={Boolean(departmentError)}
									aria-describedby={
										departmentError
											? "announcement-department-error"
											: "announcement-department-hint"
									}
								>
									<option value="">
										{departmentsLoading
											? "Loading departments..."
											: departmentError
												? "Departments unavailable"
												: "All departments"}
									</option>

									{departments.map((department) => (
										<option key={department.id} value={department.id}>
											{department.name}
										</option>
									))}
								</Select>
							</FieldShell>

							{departmentError && (
								<div
									id="announcement-department-error"
									role="alert"
									className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-danger-text"
								>
									<span>{departmentError}</span>

									{onRetryDepartments && (
										<button
											type="button"
											onClick={onRetryDepartments}
											className="font-semibold underline underline-offset-2 hover:text-text-primary"
										>
											Try again
										</button>
									)}
								</div>
							)}
						</div>

						<div className="sm:col-span-2">
							<FieldShell
								id="announcement-expires-at"
								label="Expiry date and time"
								required
								error={errors.expiresAt}
								hint="The announcement stops being visible to employees after this moment."
							>
								<Input
									id="announcement-expires-at"
									name="expiresAt"
									type="datetime-local"
									required
									value={values.expiresAt}
									onChange={(event) =>
										updateField("expiresAt", event.target.value)
									}
									aria-invalid={Boolean(errors.expiresAt)}
									aria-describedby={
										errors.expiresAt
											? "announcement-expires-at-error"
											: "announcement-expires-at-hint"
									}
									className="sm:max-w-xs"
								/>
							</FieldShell>
						</div>

						<div className="sm:col-span-2">
							<FieldShell
								id="announcement-body"
								label="Body"
								required
								error={errors.body}
							>
								<Textarea
									id="announcement-body"
									name="body"
									required
									rows={8}
									value={values.body}
									onChange={(event) =>
										updateField("body", event.target.value)
									}
									placeholder="Write the announcement details..."
									aria-invalid={Boolean(errors.body)}
									aria-describedby={
										errors.body ? "announcement-body-error" : undefined
									}
									className="min-h-48 resize-y leading-6"
								/>
							</FieldShell>
						</div>
					</div>

					<div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
						<Button
							type="button"
							variant="secondary"
							onClick={onCancel}
							disabled={submitting}
						>
							Cancel
						</Button>

						<Button
							type="submit"
							loading={submitting}
							disabled={submitting || departmentsUnavailable}
						>
							{submitLabel}
						</Button>
					</div>
				</CardContent>
			</form>
		</Card>
	);
}
