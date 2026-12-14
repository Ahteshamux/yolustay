/** "LUMS, about 6 min" → { place: "LUMS", time: "About 6 min" }, for a two-column nearby list. */
export function splitNearby(line: string) {
  const cut = line.lastIndexOf(", ");
  if (cut < 0) return { place: line, time: "" };
  const time = line.slice(cut + 2);
  return { place: line.slice(0, cut), time: time.charAt(0).toUpperCase() + time.slice(1) };
}
