// Utility function to calculate pending days
export const getPendingDays = (dateString) => {
    const createdDate = new Date(dateString);
    const today = new Date();
 
    const created = new Date(createdDate.getFullYear(), createdDate.getMonth(), createdDate.getDate());
    const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const diffTime = current - created;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 Day ago";
    return `${diffDays} Days ago`;
};
