export type PhotoLoading = "priority" | "eager" | "lazy";

/**
 * How a listing card's first photo should load, from its place in a grid.
 * Listing pages render every card in the HTML (Show more only hides them),
 * and an eager photo downloads even when hidden, so 53 eager photos used to
 * compete with the one the visitor sees first. Only the opening row is
 * fetched up front, and only the very first card asks for high priority.
 */
export function photoLoadingFor(index: number): PhotoLoading {
  if (index === 0) return "priority";
  return index < 3 ? "eager" : "lazy";
}
