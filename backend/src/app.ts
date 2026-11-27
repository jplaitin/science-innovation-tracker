import express from "express";
import { projectRoutes } from "./routes/projectRoutes.js";
import { newsRoutes } from "./routes/newsRoutes.js";

export const app = express();

app.use(express.json());
app.use("/api/projects", projectRoutes);
app.use("/api/news", newsRoutes);
