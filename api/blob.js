import { get } from "@vercel/blob";
import { Readable } from "node:stream";

function isAuthorized(req) {
  const secret = process.env.EXPORT_SECRET;
  if (!secret) return true; // Set EXPORT_SECRET in Vercel to lock down reads
  const provided = req.query?.key || req.headers["x-export-key"];
  return provided === secret;
}

function isValidPathname(pathname) {
  if (!pathname || /%|^https?:/.test(pathname)) return false;
  try {
    return decodeURIComponent(new URL("https://blob.invalid/" + pathname).pathname) === "/" + pathname;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const pathname = Array.isArray(req.query?.pathname)
    ? req.query.pathname[0]
    : req.query?.pathname;

  if (!isValidPathname(pathname)) {
    return res.status(400).json({ error: "Invalid pathname" });
  }

  const storeId = process.env.DISCUSSION_STORE_ID;
  const token = process.env.DISCUSSION_READ_WRITE_TOKEN;
  if (!storeId || !token) {
    return res.status(500).json({ error: "Missing DISCUSSION_STORE_ID or DISCUSSION_READ_WRITE_TOKEN" });
  }

  try {
    const result = await get(pathname, {
      access: "private",
      storeId,
      token,
    });

    if (!result || result.statusCode !== 200) {
      return res.status(404).send("Not found");
    }

    const inlineTypes =
      /^((image|audio|video)\/[a-z0-9.-]+|text\/plain|application\/(json|pdf))$/i;
    const contentType = result.blob?.contentType || "application/octet-stream";
    let contentDisposition = result.blob?.contentDisposition || "attachment";
    if (!inlineTypes.test(contentType)) {
      contentDisposition = contentDisposition.replace(/^inline/i, "attachment");
    }

    res.setHeader("Cache-Control", "private, no-cache");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", contentDisposition);
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (result.stream) {
      Readable.fromWeb(result.stream).pipe(res);
      return;
    }

    return res.status(200).send(result.body ?? "");
  } catch (err) {
    console.error("GET /api/blob error:", err);
    return res.status(500).json({ error: "Failed to read private blob", details: err.message });
  }
}