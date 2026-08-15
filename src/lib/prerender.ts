/**
 * Wraps the build-time slug lookups.
 *
 * If the database can't be reached while building, we log loudly and
 * pre-render nothing rather than failing the whole deploy. Those pages then
 * render on first visit and are cached from there, so the site still works —
 * it just loses the head start on the first request.
 */
export async function slugsForPrerender<T>(
  label: string,
  load: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await load();
  } catch (error) {
    console.warn(
      `[build] Could not read ${label} from the database, so none were ` +
        `pre-rendered. They will render on first visit instead.\n` +
        `        If this is unexpected, check DATABASE_URL.\n` +
        `        ${error instanceof Error ? error.message : String(error)}`,
    );
    return [];
  }
}
