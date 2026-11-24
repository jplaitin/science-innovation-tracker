import { Router } from "express";
import {
  getProjectById,
  listProjects,
} from "../repositories/projectRepository.js";

export const projectRoutes = Router();

projectRoutes.get("/", (_request, response) => {
  response.status(200).json(listProjects());
});

projectRoutes.get("/:id", (request, response) => {
  const projectId = request.params.id;
  const project = getProjectById(projectId);

  if (project) {
    response.status(200).json(project);
  } else {
    response.status(404).json({ error: "Project not found" });
  }
});
