import { Router } from "express";
import {
  fetchScienceNews,
  NewsProviderError,
} from "../services/newsService.js";

export const newsRoutes = Router();

newsRoutes.get("/", async (_request, response, next) => {
  try {
    const news = await fetchScienceNews();
    response.status(200).json(news);
  } catch (error) {
    if (error instanceof NewsProviderError) {
      response.status(502).json({ error: "News provider unavailable" });
      return;
    }

    next(error);
  }
});