import express from "express";
import { mkdirSync } from "node:fs";
import { api } from "./api.mjs";
const app = express();
mkdirSync(".local", { recursive: true });
const built = process.argv.includes("--production");
app.use(
  "/api/v1",
  api(
    ".local/puluwan.sqlite",
    process.env.SAMPLES === "true" ||
      (!built && process.env.SAMPLES !== "false"),
  ),
);
if (built) {
  app.use(express.static("dist"));
  app.get("/{*path}", (req, res) =>
    res.sendFile("dist/index.html", { root: process.cwd() }),
  );
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: {
      middlewareMode: true,
      fs: {
        deny: ["**/.local/**", "**/.git/**", "**/.env*", "**/*.{crt,pem}"],
      },
    },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 5173);
app.listen(port, "127.0.0.1", () =>
  console.log("Puluwan.lk running at http://127.0.0.1:" + port),
);
