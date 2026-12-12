#!/usr/bin/env node
/**
 * Dev-only data seeder.
 *
 * Talks to the running backend over HTTP (default http://localhost:8080).
 * Node 18+ only: uses the built-in global fetch, no dependencies.
 *
 * Run from the repository root:
 *   node scripts/seed/seed.mjs
 *
 * Re-runnable: employees whose email already exists are skipped.
 * Announcements are always created (the API has no natural key for them).
 */

const API_BASE = "http://localhost:8080/api";
const HR_EMAIL = "hr@example.com";
const HR_PASSWORD = "Hr@12345";
const EMPLOYEE_PASSWORD = "Welcome@123";

if (typeof fetch !== "function") {
	console.error("This script needs Node 18+ (global fetch is missing).");
	process.exit(1);
}

async function request(path, { method = "GET", token, body } = {}) {
	const headers = { Accept: "application/json" };

	if (body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	const response = await fetch(`${API_BASE}${path}`, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body),
	});

	const text = await response.text();
	let data = null;

	if (text) {
		try {
			data = JSON.parse(text);
		} catch {
			data = text;
		}
	}

	return { ok: response.ok, status: response.status, data };
}

function describeError(result) {
	const { data, status } = result;

	if (data && typeof data === "object" && typeof data.message === "string") {
		return `HTTP ${status} - ${data.message}`;
	}

	if (typeof data === "string" && data.trim() !== "") {
		return `HTTP ${status} - ${data.trim().slice(0, 200)}`;
	}

	return `HTTP ${status}`;
}

function isDuplicateEmail(result) {
	const message = describeError(result);

	return result.status === 409 || /already exists|duplicate|already registered/i.test(message);
}

const EMPLOYEES = [
	{ name: "Priya Sharma", email: "priya.sharma@example.com", department: "Human Resources" },
	{ name: "Daniel Okafor", email: "daniel.okafor@example.com", department: "Human Resources" },
	{ name: "Emily Chen", email: "emily.chen@example.com", department: "Human Resources" },
	{ name: "Marco Rossi", email: "marco.rossi@example.com", department: "Human Resources" },
	{ name: "Jonas Weber", email: "jonas.weber@example.com", department: "Engineering" },
	{ name: "Aisha Rahman", email: "aisha.rahman@example.com", department: "Engineering" },
	{ name: "Tomás Ferreira", email: "tomas.ferreira@example.com", department: "Engineering" },
	{ name: "Hannah Kim", email: "hannah.kim@example.com", department: "Engineering" },
	{ name: "Laura Bianchi", email: "laura.bianchi@example.com", department: "Finance" },
	{ name: "Ahmed El-Sayed", email: "ahmed.el-sayed@example.com", department: "Finance" },
	{ name: "Grace Mwangi", email: "grace.mwangi@example.com", department: "Finance" },
	{ name: "Sofia Alvarez", email: "sofia.alvarez@example.com", department: "Marketing" },
	{ name: "Liam O'Connor", email: "liam.oconnor@example.com", department: "Marketing" },
	{ name: "Nadia Haddad", email: "nadia.haddad@example.com", department: "Marketing" },
	{ name: "Victor Nguyen", email: "victor.nguyen@example.com", department: "Sales" },
	{ name: "Chloe Dubois", email: "chloe.dubois@example.com", department: "Sales" },
	{ name: "Samuel Adeyemi", email: "samuel.adeyemi@example.com", department: "Sales" },
	{ name: "Isabella Costa", email: "isabella.costa@example.com", department: "Operations" },
	{ name: "Yuki Tanaka", email: "yuki.tanaka@example.com", department: "Operations" },
	{ name: "Omar Farouk", email: "omar.farouk@example.com", department: "Operations" },
];

const ANNOUNCEMENTS = [
	{
		title: "Office closed on Friday",
		type: "GENERAL",
		department: null,
		days: 3,
		body: "The office will be closed this Friday for scheduled maintenance on the building's electrical system. Please take your laptops home on Thursday evening if you plan to work remotely. Building access cards will be disabled for the day and the lobby will remain locked.",
	},
	{
		title: "Security awareness training",
		type: "GENERAL",
		department: "Operations",
		days: 14,
		body: "A mandatory security awareness training session will take place in the main conference room. The session covers phishing, password hygiene, and how to report suspicious activity to the security desk. Calendar invites have been sent to everyone in Operations, and a recording will be shared afterwards.",
	},
	{
		title: "Quarterly town hall",
		type: "GENERAL",
		department: null,
		days: 14,
		body: "Join us for the quarterly town hall where leadership will share company results and priorities for the next quarter. There will be a live Q&A at the end, so bring your questions. The session will be recorded for anyone who cannot attend in person.",
	},
	{
		title: "New coffee machines in the break room",
		type: "GENERAL",
		department: null,
		days: 60,
		body: "Two new coffee machines have been installed in the second-floor break room. Please follow the cleaning instructions posted next to each machine and report any faults to the facilities desk. The old machines will be removed at the end of the month.",
	},
	{
		title: "Employee wellness week",
		type: "GENERAL",
		department: "Marketing",
		days: 60,
		body: "Marketing is organising a wellness week with morning yoga, healthy snacks, and a guided walking session at lunchtime. Participation is voluntary and no prior experience is needed. Sign up through the events page so we can plan numbers.",
	},
	{
		title: "Parking lot maintenance this weekend",
		type: "GENERAL",
		department: "Operations",
		days: 3,
		body: "The east parking lot will be resurfaced this weekend and will be unavailable from Saturday morning until Sunday evening. Please use the west lot or public transport during this period. Overnight parking in the east lot is not permitted.",
	},
	{
		title: "Welcome our new Finance analyst",
		type: "GENERAL",
		department: "Finance",
		days: 60,
		body: "Please join us in welcoming Laura Bianchi, who joins the Finance team as a financial analyst. Laura comes from a shared services background and will focus on monthly reporting. She sits on the third floor and would love to meet the wider team over coffee.",
	},
	{
		title: "Updated holiday calendar for 2027",
		type: "GENERAL",
		department: null,
		days: 60,
		body: "The 2027 holiday calendar has been published and includes two additional bridge days. The full list is available on the intranet under People and Culture. Please plan your leave around the published dates and raise any questions with your manager.",
	},
	{
		title: "Blood donation drive",
		type: "GENERAL",
		department: "Human Resources",
		days: 14,
		body: "A mobile blood donation unit will be parked outside the main entrance next Thursday from 9am to 3pm. Appointments take around twenty minutes and walk-ins are welcome while slots last. Please eat well and stay hydrated before donating.",
	},
	{
		title: "Fire drill scheduled for Wednesday",
		type: "GENERAL",
		department: null,
		days: 3,
		body: "A scheduled fire drill will take place on Wednesday at 11am. When the alarm sounds, leave by the nearest marked exit and assemble at the car park assembly point. Floor wardens will confirm that each area is clear before everyone returns to their desks.",
	},
	{
		title: "Customer Support shift rotation pilot",
		type: "GENERAL",
		department: "Customer Support",
		days: 14,
		body: "Customer Support will trial a new shift rotation starting next month. The pilot aims to cover the busiest hours more evenly and will run for one quarter before being reviewed. A detailed roster will be shared with the team this week.",
	},
	{
		title: "Annual company picnic",
		type: "GENERAL",
		department: null,
		days: 60,
		body: "Our annual company picnic will be held at Riverside Park with food, games, and activities for families. Attendance is free and partners and children are welcome. Please register your party size on the events page so we can cater accurately.",
	},
	{
		title: "Updated remote work policy",
		type: "POLICY",
		department: null,
		days: 14,
		body: "The remote work policy has been updated to allow up to three remote days per week for eligible roles. Requests must be agreed with your manager and recorded in the HR system at least two weeks in advance. Please read the full policy and acknowledge it before the effective date.",
	},
	{
		title: "Annual leave policy 2027",
		type: "POLICY",
		department: null,
		days: 60,
		body: "The annual leave policy for 2027 introduces a new carry-over limit of five days per calendar year. All leave should be requested through the HR system with reasonable notice to your team. The updated policy applies to every department and takes effect on 1 January.",
	},
	{
		title: "Code of conduct acknowledgement",
		type: "POLICY",
		department: null,
		days: 60,
		body: "Our code of conduct has been refreshed to clarify expectations around respectful communication and conflicts of interest. Every employee must read the document and record their acknowledgement in the system. Failure to acknowledge by the deadline will be escalated to department managers.",
	},
	{
		title: "Expense reimbursement policy",
		type: "POLICY",
		department: "Finance",
		days: 14,
		body: "The expense reimbursement policy now requires original receipts for all claims above the small-value threshold. Claims must be submitted within thirty days of the expense date using the standard form. Late submissions will require written approval from the department head.",
	},
	{
		title: "Data protection and privacy policy",
		type: "POLICY",
		department: "Engineering",
		days: 60,
		body: "An updated data protection and privacy policy is now available for review. It explains how personal data must be stored, shared, and deleted across our systems. Engineers working with production data must read the new guidance and confirm that they understand it.",
	},
	{
		title: "Workplace health and safety policy",
		type: "POLICY",
		department: "Operations",
		days: 14,
		body: "The workplace health and safety policy has been revised following the latest risk assessment. It defines incident reporting steps, evacuation responsibilities, and the correct use of protective equipment. All Operations staff are required to acknowledge the policy before their next shift.",
	},
	{
		title: "Travel policy update",
		type: "POLICY",
		department: "Sales",
		days: 60,
		body: "The travel policy now sets clearer limits for flights, accommodation, and ground transport. Bookings must be made through the approved travel portal unless an exception is documented. Please read the updated policy and acknowledge it in the HR system.",
	},
	{
		title: "Information security policy update",
		type: "POLICY",
		department: "Legal",
		days: 3,
		body: "The information security policy has been updated with new rules on storing client documents and using personal devices for work. All employees must complete the acknowledgement within three days. Legal will follow up with teams that have outstanding acknowledgements.",
	},
];

function daysFromNow(days) {
	const date = new Date();

	date.setDate(date.getDate() + days);

	return date.toISOString();
}

function departmentIdByName(departments, name) {
	const match = departments.find(
		(department) => department.name.toLowerCase() === name.toLowerCase(),
	);

	return match ? match.id : null;
}

async function main() {
	console.log(`Seeding via ${API_BASE}`);

	const login = await request("/auth/login", {
		method: "POST",
		body: { email: HR_EMAIL, password: HR_PASSWORD },
	});

	if (!login.ok || !login.data || typeof login.data.token !== "string") {
		console.error(`Login failed: ${describeError(login)}`);
		process.exit(1);
	}

	const token = login.data.token;
	console.log("Logged in as HR.");

	const departmentsResult = await request("/departments", { token });

	if (!departmentsResult.ok || !Array.isArray(departmentsResult.data)) {
		console.error(`Could not load departments: ${describeError(departmentsResult)}`);
		process.exit(1);
	}

	const departments = departmentsResult.data;
	console.log(
		`Loaded ${departments.length} departments: ${departments.map((department) => department.name).join(", ")}`,
	);

	const summary = {
		employeesCreated: 0,
		employeesSkipped: 0,
		employeesFailed: 0,
		announcementsCreated: 0,
		announcementsFailed: 0,
		archived: 0,
		archiveFailed: 0,
	};

	for (const employee of EMPLOYEES) {
		const departmentId = departmentIdByName(departments, employee.department);

		if (departmentId === null) {
			summary.employeesFailed += 1;
			console.error(`- ${employee.email}: department "${employee.department}" not found`);
			continue;
		}

		const created = await request("/employees", {
			method: "POST",
			token,
			body: {
				name: employee.name,
				email: employee.email,
				password: EMPLOYEE_PASSWORD,
				departmentId,
			},
		});

		if (created.ok) {
			summary.employeesCreated += 1;
			continue;
		}

		if (isDuplicateEmail(created)) {
			summary.employeesSkipped += 1;
			continue;
		}

		summary.employeesFailed += 1;
		console.error(`- ${employee.email}: ${describeError(created)}`);
	}

	const createdAnnouncements = [];

	for (const announcement of ANNOUNCEMENTS) {
		const targetDepartmentId = announcement.department
			? departmentIdByName(departments, announcement.department)
			: null;

		if (announcement.department && targetDepartmentId === null) {
			summary.announcementsFailed += 1;
			console.error(
				`- "${announcement.title}": department "${announcement.department}" not found`,
			);
			continue;
		}

		const created = await request("/announcements", {
			method: "POST",
			token,
			body: {
				title: announcement.title,
				body: announcement.body,
				type: announcement.type,
				targetDepartmentId,
				expiresAt: daysFromNow(announcement.days),
			},
		});

		if (created.ok && created.data && typeof created.data.id === "number") {
			summary.announcementsCreated += 1;
			createdAnnouncements.push(created.data.id);
			continue;
		}

		summary.announcementsFailed += 1;
		console.error(`- "${announcement.title}": ${describeError(created)}`);
	}

	const toArchive = createdAnnouncements.slice(-3);

	for (const id of toArchive) {
		const archived = await request(`/announcements/${id}/archive`, {
			method: "PATCH",
			token,
		});

		if (archived.ok) {
			summary.archived += 1;
			continue;
		}

		summary.archiveFailed += 1;
		console.error(`- archive announcement ${id}: ${describeError(archived)}`);
	}

	console.log("");
	console.log("Summary");
	console.log(`  Employees created:     ${summary.employeesCreated}`);
	console.log(`  Employees skipped:     ${summary.employeesSkipped} (email already exists)`);
	console.log(`  Employees failed:      ${summary.employeesFailed}`);
	console.log(`  Announcements created: ${summary.announcementsCreated}`);
	console.log(`  Announcements failed:  ${summary.announcementsFailed}`);
	console.log(`  Announcements archived:${String(summary.archived).padStart(2, " ")}`);
	console.log(`  Archive failures:      ${summary.archiveFailed}`);
}

main().catch((error) => {
	console.error("Seeding aborted:", error instanceof Error ? error.message : error);
	process.exit(1);
});
