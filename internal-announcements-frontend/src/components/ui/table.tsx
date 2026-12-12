import * as React from "react";
import { cn } from "../../lib/utils";

type TableProps = React.HTMLAttributes<HTMLTableElement>;

const Table = React.forwardRef<HTMLTableElement, TableProps>(
	({ className, ...props }, ref) => {
		return (
			<div className="w-full overflow-auto">
				<table
					ref={ref}
					className={cn("w-full border-collapse text-left", className)}
					{...props}
				/>
			</div>
		);
	},
);
Table.displayName = "Table";

type TheadProps = React.HTMLAttributes<HTMLTableSectionElement>;

const Thead = React.forwardRef<HTMLTableSectionElement, TheadProps>(
	({ className, ...props }, ref) => {
		return (
			<thead
				ref={ref}
				className={cn("bg-surface/50 text-text-muted text-xs uppercase tracking-wider", className)}
				{...props}
			/>
		);
	},
);
Thead.displayName = "Thead";

type TbodyProps = React.HTMLAttributes<HTMLTableSectionElement>;

const Tbody = React.forwardRef<HTMLTableSectionElement, TbodyProps>(
	({ className, ...props }, ref) => {
		return (
			<tbody
				ref={ref}
				className={cn("divide-y divide-border", className)}
				{...props}
			/>
		);
	},
);
Tbody.displayName = "Tbody";

type TrProps = React.HTMLAttributes<HTMLTableRowElement>;

const Tr = React.forwardRef<HTMLTableRowElement, TrProps>(({ className, ...props }, ref) => {
	return (
		<tr
			ref={ref}
			className={cn("border-b border-border hover:bg-surface/50 transition-colors", className)}
			{...props}
		/>
	);
});
Tr.displayName = "Tr";

type ThProps = React.ThHTMLAttributes<HTMLTableCellElement>;

const Th = React.forwardRef<HTMLTableCellElement, ThProps>(({ className, ...props }, ref) => {
	return (
		<th
			ref={ref}
			className={cn(
				"h-12 px-4 font-medium text-text-secondary text-sm",
				className,
			)}
			{...props}
		/>
	);
});
Th.displayName = "Th";

type TdProps = React.TdHTMLAttributes<HTMLTableCellElement>;

const Td = React.forwardRef<HTMLTableCellElement, TdProps>(({ className, ...props }, ref) => {
	return (
		<td
			ref={ref}
			className={cn("p-4 align-middle text-text-primary text-sm", className)}
			{...props}
		/>
	);
});
Td.displayName = "Td";

export { Table, Thead, Tbody, Tr, Th, Td };