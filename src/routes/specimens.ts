// all the /specimens routes live in this file
import { Router } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Constants } from "../types/database.types.js";
import type { Database } from "../types/database.types.js";
import { HttpError } from "../errors.js";
import parseId from "../parseId.js";
import validateSpecimen from "../validateSpecimen.js";

type Rarity = Database["public"]["Enums"]["specimen_rarity"];
type Category = Database["public"]["Enums"]["specimen_category"];

const rarities = Constants.public.Enums.specimen_rarity;
const categories = Constants.public.Enums.specimen_category;

const router = Router();

router.get("/", async (req, res) => {
  // the bouncer already ran, this client acts as the logged in user
  const db: SupabaseClient<Database> = res.locals.db;
  const { rarity, category, sort } = req.query;

  let query = db.from("specimens").select("*");

  if (rarity !== undefined) {
    if (typeof rarity !== "string" || !rarities.includes(rarity as Rarity)) {
      throw new HttpError(400, `rarity must be one of: ${rarities.join(", ")}`);
    }
    query = query.eq("rarity", rarity as Rarity);
  }

  if (category !== undefined) {
    if (typeof category !== "string" || !categories.includes(category as Category)) {
      throw new HttpError(400, `category must be one of: ${categories.join(", ")}`);
    }
    query = query.eq("category", category as Category);
  }

  if (sort === "date_found") {
    query = query.order("date_found", { ascending: false });
  } else {
    query = query.order("id", { ascending: true });
  }

  const { data, error } = await query;

  if (error) throw error;

  res.status(200).json(data);
});

router.get("/:id", async (req, res) => {
  const db: SupabaseClient<Database> = res.locals.db;
  const id = parseId(req.params.id);

  // someone else's row comes back empty because RLS hides it
  const { data, error } = await db
    .from("specimens")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new HttpError(404, `No specimen with id ${id}`);
  }

  res.status(200).json(data);
});

// POST /specimens
router.post("/", async (req, res) => {
  const db: SupabaseClient<Database> = res.locals.db;
  const user = res.locals.user;
  const specimen = validateSpecimen(req.body);

  // the owner comes from the verified token, never from the request body
  const { data, error } = await db
    .from("specimens")
    .insert({ ...specimen, user_id: user.id })
    .select()
    .single();

  if (error) throw error;

  res.status(201).json(data);
});

router.put("/:id", async (req, res) => {
  const db: SupabaseClient<Database> = res.locals.db;
  const id = parseId(req.params.id);
  const specimen = validateSpecimen(req.body);

  // if the row isn't mine RLS updates nothing, so it ends up as a 404 below
  const { data, error } = await db
    .from("specimens")
    .update(specimen)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new HttpError(404, `No specimen with id ${id}`);
  }

  res.status(200).json(data);
});

// DELETE /specimens/:id
router.delete("/:id", async (req, res) => {
  const db: SupabaseClient<Database> = res.locals.db;
  const id = parseId(req.params.id);

  const { data, error } = await db
    .from("specimens")
    .delete()
    .eq("id", id)
    .select();

  if (error) throw error;

  if (data.length === 0) {
    throw new HttpError(404, `No specimen with id ${id}`);
  }

  res.status(204).send();
});

export default router;