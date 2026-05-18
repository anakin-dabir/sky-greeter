export function capitalizeFirst(str) {
  if (!str) return "";
  const stop = new Set(["a", "an", "the", "and", "or", "but", "of", "for", "in", "on", "at", "to"]);
  return str
    ?.toLowerCase()
    .split(/\s+/)
    .map((w, i, a) => (i === 0 || i === a.length - 1 || !stop.has(w) ? w[0]?.toUpperCase() + w.slice(1) : w))
    .join(" ");
}
