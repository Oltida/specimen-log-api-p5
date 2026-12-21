import type { Request, Response, NextFunction } from "express";
import supabase, { supabaseForUser } from "../supabase.js";
import { HttpError } from "../errors.js";

export default async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new HttpError(401, "Missing token");
  }

  const token = header.slice("Bearer ".length);

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    throw new HttpError(401, "Invalid token");
  }

  res.locals.user = data.user;
  res.locals.db = supabaseForUser(token);
  next();
}