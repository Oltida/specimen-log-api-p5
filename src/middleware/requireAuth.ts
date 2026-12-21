// the bouncer: checks the login token before a protected route runs
import type { Request, Response, NextFunction } from "express";
import supabase from "../supabase.js";
import { HttpError } from "../errors.js";

export default async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // the site sends "Authorization: Bearer <token>"
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new HttpError(401, "Missing token");
  }

  const token = header.slice("Bearer ".length);

  // ask supabase whose token this is
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    throw new HttpError(401, "Invalid token");
  }

  // remember who this is for the routes that run after me
  res.locals.user = data.user;
  next();
}