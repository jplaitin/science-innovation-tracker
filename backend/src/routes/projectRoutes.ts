import { Router } from "express";
import { listProjects } from "../repositories/projectRepository.js";

export const projectRoutes = Router();

projectRoutes.get("/", (_request, response) => {
  response.status(200).json(listProjects());
});
