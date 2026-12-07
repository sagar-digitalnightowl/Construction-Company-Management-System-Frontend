import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useGlobalSearch, SEARCH_MIN_CHARS } from "@/hooks/useGlobalSearch";
import { cn } from "@/lib/helpers";

// Labels for the category keys returned by GET /search
export const SEARCH_CATEGORY_LABELS = {
	employees: "Employees",
	projects: "Projects",
	bookings: "Bookings",
	leads: "Leads",
	vendors: "Vendors",
	banks: "Banks",
	flats: "Flats",
	stock: "Stock",
	materialRequests: "Material Requests",
};

// The API returns "/site-stock" for stock items, which is an API path, not a page.
// Stock reports are listed on the site manager "reports" tab.
const STOCK_REPORTS_URL = "/site-manager/manage/reports";

export function resolveResultUrl(item) {
	if (item?.type === "stock") return STOCK_REPORTS_URL;
	return item?.url;
}

export function GlobalSearchBar({ className }) {
	const navigate = useNavigate();
	const { results, loading, error, search, clear } = useGlobalSearch({ limit: 5 });

	const [query, setQuery] = useState("");
	const [open, setOpen] = useState(false);
	const [activeIndex, setActiveIndex] = useState(-1);

	const containerRef = useRef(null);
	const inputRef = useRef(null);
	const listId = useId();

	// Non-empty categories, in the order the API returned them, with a running offset
	// so keyboard navigation can index across all groups.
	const groups = useMemo(() => {
		if (!results?.categories) return [];
		let start = 0;
		return Object.entries(results.categories)
			.filter(([, items]) => Array.isArray(items) && items.length > 0)
			.map(([key, items]) => {
				const group = {
					key,
					label: SEARCH_CATEGORY_LABELS[key] || key,
					items,
					start,
				};
				start += items.length;
				return group;
			});
	}, [results]);

	const flatItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);

	// Close the dropdown when clicking or tapping anywhere outside the search bar
	useEffect(() => {
		const handlePointerDown = (e) => {
			if (containerRef.current && !containerRef.current.contains(e.target)) {
				setOpen(false);
			}
		};
		document.addEventListener("mousedown", handlePointerDown);
		document.addEventListener("touchstart", handlePointerDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
			document.removeEventListener("touchstart", handlePointerDown);
		};
	}, []);

	// Keep the keyboard-highlighted row visible while arrowing through results
	useEffect(() => {
		if (activeIndex < 0) return;
		document
			.getElementById(`${listId}-${activeIndex}`)
			?.scrollIntoView({ block: "nearest" });
	}, [activeIndex, listId]);

	const handleChange = (e) => {
		const value = e.target.value;
		setQuery(value);
		setActiveIndex(-1);
		setOpen(true);
		search(value);
	};

	const handleClear = () => {
		setQuery("");
		setActiveIndex(-1);
		setOpen(false);
		clear();
		inputRef.current?.focus();
	};

	const handleSelect = (item) => {
		setOpen(false);
		setQuery("");
		setActiveIndex(-1);
		clear();
		const url = resolveResultUrl(item);
		if (url) navigate(url);
	};

	const handleKeyDown = (e) => {
		if (e.key === "Escape") {
			// Close the dropdown only; stop the native type="search" clear-on-Escape
			e.preventDefault();
			setOpen(false);
			setActiveIndex(-1);
			return;
		}

		if (e.key === "ArrowDown") {
			e.preventDefault();
			setOpen(true);
			setActiveIndex((i) =>
				flatItems.length === 0 ? -1 : (i + 1) % flatItems.length,
			);
			return;
		}

		if (e.key === "ArrowUp") {
			e.preventDefault();
			setOpen(true);
			setActiveIndex((i) =>
				flatItems.length === 0
					? -1
					: i <= 0
						? flatItems.length - 1
						: i - 1,
			);
			return;
		}

		if (e.key === "Enter" && activeIndex >= 0 && flatItems[activeIndex]) {
			e.preventDefault();
			handleSelect(flatItems[activeIndex]);
		}
	};

	const trimmed = query.trim();
	const showDropdown = open && query.length > 0;
	const tooShort = trimmed.length < SEARCH_MIN_CHARS;
	const hasResults = groups.length > 0;

	return (
		<div ref={containerRef} className={cn("relative w-full max-w-xl flex-1", className)}>
			<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
			<Input
				ref={inputRef}
				data-testid="topbar-search"
				type="search"
				autoComplete="off"
				value={query}
				onChange={handleChange}
				onFocus={() => setOpen(true)}
				onClick={() => setOpen(true)}
				onKeyDown={handleKeyDown}
				placeholder="Search employees, projects, bookings, leads…"
				aria-label="Global search"
				aria-autocomplete="list"
				aria-expanded={showDropdown}
				aria-controls={listId}
				aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
				role="combobox"
				className="rounded-md border-border/50 bg-muted/30 pl-9 pr-9 transition-colors focus-visible:bg-card focus-visible:border-primary [&::-webkit-search-cancel-button]:hidden"
			/>
			{loading && (
				<Loader2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
			)}
			{!loading && query && (
				<button
					type="button"
					onClick={handleClear}
					aria-label="Clear search"
					className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
				>
					<X className="h-4 w-4" />
				</button>
			)}

			{showDropdown && (
				<div
					id={listId}
					role="listbox"
					className="absolute left-0 right-0 top-full z-50 mt-1 max-h-96 overflow-y-auto rounded-md border border-border bg-card shadow-lg"
				>
					{tooShort && (
						<div className="px-3 py-3 text-xs text-muted-foreground">
							Type at least {SEARCH_MIN_CHARS} characters to search
						</div>
					)}

					{!tooShort && error && (
						<div className="px-3 py-3 text-sm text-destructive">{error}</div>
					)}

					{!tooShort && !error && loading && !hasResults && (
						<div className="px-3 py-3 text-sm text-muted-foreground">Searching…</div>
					)}

					{!tooShort && !error && !loading && results && results.total === 0 && (
						<div className="px-3 py-3 text-sm text-muted-foreground">
							No results found for "{trimmed}"
						</div>
					)}

					{!tooShort && !error && hasResults && groups.map((group) => (
						<div key={group.key}>
							<div className="bg-muted/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								{group.label} ({group.items.length})
							</div>
							{group.items.map((item, i) => {
								const index = group.start + i;
								const isActive = index === activeIndex;
								return (
									<button
										key={`${group.key}-${item.id}`}
										id={`${listId}-${index}`}
										type="button"
										role="option"
										aria-selected={isActive}
										onMouseEnter={() => setActiveIndex(index)}
										onClick={() => handleSelect(item)}
										className={cn(
											"flex w-full flex-col items-start border-b border-border/40 px-3 py-2 text-left transition-colors last:border-b-0",
											isActive ? "bg-accent/15" : "hover:bg-accent/10",
										)}
									>
										<span className="text-sm font-medium text-foreground">{item.title}</span>
										{item.subtitle && (
											<span className="text-xs text-muted-foreground">{item.subtitle}</span>
										)}
									</button>
								);
							})}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
