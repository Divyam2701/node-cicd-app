import { Request, Response, NextFunction } from "express";

export function errorHandler(err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) {
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status >= 500) console.error(err.stack);
  res.status(status).json({ error: status >= 500 ? "Internal Server Error" : err.message });
}
