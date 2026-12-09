import express from "express";
import { projectRoutes } from "./routes/projectRoutes.js";
import { newsRoutes } from "./routes/newsRoutes.js";

export const app = express();

app.use(express.json());

app.get("/healthz", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found" });
});
