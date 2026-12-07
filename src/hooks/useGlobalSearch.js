import { useCallback, useEffect, useRef, useState } from "react";
import { searchApi } from "@/api/searchApi";

export const SEARCH_MIN_CHARS = 2;
const DEFAULT_DEBOUNCE_MS = 300;

// Debounced global search. Only the latest query's response is applied:
// older in-flight requests are aborted, so a slow response can't overwrite newer results.
export function useGlobalSearch({ limit = 5, debounceMs = DEFAULT_DEBOUNCE_MS } = {}) {
	const [results, setResults] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const timerRef = useRef(null);
	const controllerRef = useRef(null);

	const cancelPending = useCallback(() => {
		clearTimeout(timerRef.current);
		controllerRef.current?.abort();
		controllerRef.current = null;
	}, []);

	const clear = useCallback(() => {
		cancelPending();
		setResults(null);
		setLoading(false);
		setError(null);
	}, [cancelPending]);

	const search = useCallback(
		(rawQuery) => {
			cancelPending();
			const q = (rawQuery || "").trim();

			if (q.length < SEARCH_MIN_CHARS) {
				setResults(null);
				setLoading(false);
				setError(null);
				return;
			}

			timerRef.current = setTimeout(async () => {
				const controller = new AbortController();
				controllerRef.current = controller;
				setLoading(true);
				setError(null);

				try {
					const res = await searchApi.globalSearch(q, limit, {
						signal: controller.signal,
					});
					if (controller.signal.aborted) return;
					setResults(res.data?.data ?? { query: q, total: 0, categories: {} });
				} catch (err) {
					if (controller.signal.aborted) return;
					console.error("Global search failed:", err);
					setResults(null);
					setError(err?.response?.data?.message || "Search failed. Please try again.");
				} finally {
					if (controllerRef.current === controller) {
						controllerRef.current = null;
						setLoading(false);
					}
				}
			}, debounceMs);
		},
		[cancelPending, limit, debounceMs],
	);

	// Stop timers and requests when the search bar unmounts
	useEffect(() => cancelPending, [cancelPending]);

	return { results, loading, error, search, clear };
}
