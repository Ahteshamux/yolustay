/**
 * Wraps the build-time slug lookups.
 *
 * If the database can't be reached while building, the deploy is allowed to
 * continue with nothing pre-rendered rather than failing outright.
 *
 * The warning is deliberately blunt about what that means. An earlier version
 * said the pages "will render on first visit instead", which reads as a
 * shrug — but a database that cannot be reached during the build is usually
 * still unreachable a minute later when the first visitor arrives, and then
 * those pages do not render at all, they error. Treat this as a broken deploy
 * until proven otherwise.
 */
export async function slugsForPrerender<T>(
  label: string,
  load: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await load();
  } catch (error) {
    console.warn(
      `[build] WARNING: could not read ${label} from the database.\n` +
        `        No ${label} were pre-rendered. If the database is still\n` +
        `        unreachable at run time these pages will fail for visitors,\n` +
        `        so treat this as a broken deploy until you have checked.\n` +
        `        Check DATABASE_URL, and that its value starts with\n` +
        `        "postgresql://" and not with "DATABASE_URL=".\n` +
        `        ${error instanceof Error ? error.message : String(error)}`,
    );
    return [];
  }
}
