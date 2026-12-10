/**
 * Chart styling for the dashboard.
 *
 * Every color is a CSS custom property from `src/index.css` so the charts follow
 * the light/dark theme without duplicating the palette in JavaScript.
 */
export const CHART_COLORS = {
	primary: "var(--color-primary)",
	success: "var(--color-success)",
	grid: "var(--color-border)",
	axis: "var(--color-text-muted)",
	cursor: "var(--color-border-subtle)",
};

export const axisTick = {
	fontSize: 12,
	fill: "var(--color-text-muted)",
};

export const tooltipStyle = {
	backgroundColor: "var(--color-surface)",
	border: "1px solid var(--color-border)",
	borderRadius: 8,
	boxShadow: "var(--shadow-md)",
	fontSize: 12,
	color: "var(--color-text-primary)",
};

export const tooltipLabelStyle = {
	color: "var(--color-text-primary)",
	fontWeight: 600,
};

export const tooltipItemStyle = {
	color: "var(--color-text-secondary)",
};
