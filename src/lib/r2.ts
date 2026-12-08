import { AwsClient } from "aws4fetch";

/**
 * Cloudflare R2, where the site's photos live.
 *
 * Photos used to be served from Supabase Storage, whose free plan meters
 * every download ("cached egress") at 5 GB a month. R2 never charges for
 * downloads, so a busy month costs nothing extra.
 *
 * Kept free of "server-only" so the migration script can share it. Every
 * value is read per call: a host that supplies environment variables late
 * would otherwise bake in an empty config (see next.config.ts).
 */
function config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

export function r2Configured() {
  return config() !== null;
}

function required() {
  const c = config();
  if (!c) {
    throw new Error(
      "R2 is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET and R2_PUBLIC_URL — see README.",
    );
  }
  return c;
}

function client() {
  const c = required();
  const aws = new AwsClient({
    accessKeyId: c.accessKeyId,
    secretAccessKey: c.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const objectUrl = (key: string) =>
    `https://${c.accountId}.r2.cloudflarestorage.com/${c.bucket}/${key
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`;
  return { aws, objectUrl, publicUrl: c.publicUrl };
}

/** The address visitors load a stored object from. */
export function r2PublicUrl(key: string) {
  return `${required().publicUrl}/${key}`;
}

/** Uploads one object. Photos are named randomly, so a year of caching is safe. */
export async function r2Put(key: string, body: ArrayBuffer, contentType: string) {
  const { aws, objectUrl } = client();
  const response = await aws.fetch(objectUrl(key), {
    method: "PUT",
    body,
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
  if (!response.ok) {
    throw new Error(`Upload to R2 failed (${response.status}): ${(await response.text()).slice(0, 200)}`);
  }
  return r2PublicUrl(key);
}

/** Whether an object already exists, so a re-run migration skips it. */
export async function r2Exists(key: string) {
  const { aws, objectUrl } = client();
  const response = await aws.fetch(objectUrl(key), { method: "HEAD" });
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`R2 check failed (${response.status}) for ${key}`);
  return true;
}
