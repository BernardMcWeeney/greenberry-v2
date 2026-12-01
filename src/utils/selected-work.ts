import { getEmDashCollection } from "emdash";

/** Projects the editor has marked Feature on home page, newest first. */
export function getSelectedWork() {
	return getEmDashCollection("projects", {
		status: "published",
		// Booleans are stored as 0/1 and `where` values are strings
		where: { featured: "1" },
		orderBy: { published_at: "desc" },
		limit: 12,
	});
}
