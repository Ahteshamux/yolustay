import { site } from "@/data/site";

/**
 * A service the business no longer offers.
 *
 * 410 rather than a redirect to /apartments: someone looking for that service
 * should not be dropped on an unrelated page, and search engines treat 410 as a
 * clear signal to drop the address. The short page is for anyone following an
 * old link.
 */
export function goneResponse(service: string) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>No longer offered · ${site.name}</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #fff; color: #111; font-family: system-ui, -apple-system, sans-serif; text-align: center; }
  main { max-width: 480px; }
  h1 { font-size: 28px; line-height: 1.2; margin: 0 0 12px; }
  p { margin: 0 0 24px; line-height: 1.6; color: #555; }
  a { display: inline-block; padding: 14px 24px; border-radius: 999px; background: #111; color: #fff; font-weight: 600; text-decoration: none; }
</style>
</head>
<body>
<main>
  <h1>We no longer offer ${service}</h1>
  <p>${site.name} now focuses only on private serviced apartments in Lahore, by the night or the month.</p>
  <a href="/apartments">See our apartments</a>
</main>
</body>
</html>`;

  return new Response(html, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
