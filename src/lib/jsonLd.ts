/**
 * Serialises a value for a <script type="application/ld+json"> block.
 *
 * JSON.stringify on its own does not escape "<", ">" or "&", so a value that
 * contains the text "</script>" — an apartment name, a blog excerpt, an FAQ
 * answer, all of them admin-authored — would close the script element early
 * and let whatever followed run as markup. Structured-data payloads are built
 * from stored content, so that break-out is the one way these blocks could
 * carry script. Escaping those three characters (plus U+2028 and U+2029, the
 * two line separators that are legal in JSON but break an inline script) to
 * \uXXXX keeps the JSON identical to any consumer while making the
 * "</script>" sequence impossible to write.
 */

// Built from a string rather than a regex literal so the two line-separator
// code points never appear verbatim in this source file.
const UNSAFE = new RegExp("[<>&\\u2028\\u2029]", "g");

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    UNSAFE,
    (ch) => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"),
  );
}
