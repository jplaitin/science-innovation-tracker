import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { projectRoutes } from "./routes/projectRoutes.js";
import { newsRoutes } from "./routes/newsRoutes.js";

export const app = express();

const frontendDistDir =
  process.env.FRONTEND_DIST_DIR ?? fileURLToPath(new URL("../../frontend/dist", import.meta.url));

app.use(express.json());

app.get("/healthz", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found" });
});

app.use(express.static(frontendDistDir));

app.use((request, response, next) => {
  if (request.method !== "GET" || !request.accepts("html") || request.path.startsWith("/api/")) {
    next();
    return;
  }

  response.sendFile(path.join(frontendDistDir, "index.html"), (error) => {
    if (error) {
      next(error);
    }
  });
});
