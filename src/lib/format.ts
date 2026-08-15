/** "Studio" reads better than "0 bed" everywhere it appears. */
export function bedroomLabel(bedrooms: number) {
  return bedrooms === 0 ? "Studio" : `${bedrooms} Bed`;
}
