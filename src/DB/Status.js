export const Status = {
    "1": "Pending",
    "2": "In Progress",
    "3": "On Hold",
    "4": "Forwarded",
    "5": "Resolved",
    "6": "Rejected",
}

export const STATUS_COLORS = {
    "1": { bg: "#6b7280", text: "#ffffff" }, // Pending    – gray
    "2": { bg: "#2563eb", text: "#ffffff" }, // In Progress – blue
    "3": { bg: "#facc15", text: "#1a1a1a" }, // On Hold    – yellow (dark text for contrast)
    "4": { bg: "#0ea5e9", text: "#ffffff" }, // Forwarded  – sky
    "5": { bg: "#16a34a", text: "#ffffff" }, // Resolved   – green
    "6": { bg: "#dc2626", text: "#ffffff" }, // Rejected   – red
};
