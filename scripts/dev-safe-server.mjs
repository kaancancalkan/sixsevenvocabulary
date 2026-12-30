import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2] || 8167);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  // Rule 0.6: Never let local dev/screenshot browser runs connect to production Firestore (sixseven-vocab-5685)
  if (urlPath === "/js/firebase-config.js") {
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    res.end("/* Local dev-safe stub: leaves js/firebase-config.js untouched on disk while isolating production Firestore */\nwindow.FIREBASE_CONFIG = null;\n");
    return;
  }
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const fp = path.join(ROOT, rel);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  res.writeHead(200, {
    "Content-Type": MIME[path.extname(fp)] || "application/octet-stream",
    "Cache-Control": "no-store"
  });
  fs.createReadStream(fp).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`DEV_SAFE_SERVER_READY http://127.0.0.1:${port}`);
});
