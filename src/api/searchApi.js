import api from "./axios";

// Global search (Construction Management System v2.9.21)
// Searches employees, projects, bookings, leads, vendors, banks, flats, stock
// and material requests in one call.
export const searchApi = {
	// q: min 2 characters, limit: max results per category (default 5, max 20)
	globalSearch: (q, limit = 5, options = {}) =>
		api.get("/search", { params: { q, limit }, signal: options.signal }),
};
