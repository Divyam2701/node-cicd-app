import { Router } from "express";

export const rootRouter = Router();

rootRouter.get("/", (_req, res) => {
  res.type("text/plain").send("node-cicd-app (TypeScript) is running");
});
