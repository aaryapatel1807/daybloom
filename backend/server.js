"use strict";
/* Local dev server: serves the frontend + /api/* on one port.
   Production on Vercel: static frontend + api/index.js serverless (see vercel.json). */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { handler } = require("./handler");

const ROOT = path.join(__dirname, "..");
const PORT = process.env.PORT || 4173;
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".mp4": "video/mp4", ".webm": "video/webm" };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) return handler(req, res);
  let file = url.pathname === "/" ? "/index.html" : url.pathname;
  file = path.normalize(path.join(ROOT, file));
  if (!file.startsWith(ROOT) || file.includes(`${path.sep}backend${path.sep}`)) {
    res.writeHead(403); return res.end("forbidden");
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { // SPA fallback
      return fs.readFile(path.join(ROOT, "index.html"), (e2, html) => {
        res.writeHead(e2 ? 404 : 200, { "Content-Type": "text/html" }); res.end(html || "not found");
      });
    }
    const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
    const isMedia = file.includes(`${path.sep}public${path.sep}`);
    const headers = { "Content-Type": type, "Accept-Ranges": "bytes",
      "Cache-Control": isMedia ? "public, max-age=31536000, immutable" : "no-cache" };
    // Range support so browsers can stream/seek the opening video.
    const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (range && (range[1] || range[2])) {
      let start = range[1] ? parseInt(range[1], 10) : 0;
      let end = range[2] ? parseInt(range[2], 10) : stat.size - 1;
      if (!range[1]) { start = Math.max(stat.size - parseInt(range[2], 10), 0); end = stat.size - 1; }
      if (start > end || start >= stat.size) {
        res.writeHead(416, { "Content-Range": `bytes */${stat.size}` }); return res.end();
      }
      end = Math.min(end, stat.size - 1);
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Content-Length": end - start + 1 });
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, "Content-Length": stat.size });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
});
if (require.main === module)
  server.listen(PORT, () => console.log(`DayBloom running at http://localhost:${PORT}`));
module.exports = server;
