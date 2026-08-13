import { z } from "zod";

const colors = z.enum(["W", "U", "B", "R", "G", "C"]);

export const cardSearchSchema = z.object({
  q: z.string().trim().max(180).catch(""),
  page: z.coerce.number().int().min(1).max(500).catch(1),
  colors: z
    .string()
    .catch("")
    .transform((value) => value.split(",").filter(Boolean))
    .pipe(z.array(colors).max(6)),
  type: z.string().trim().max(60).catch(""),
  format: z.string().trim().max(30).catch(""),
  order: z.enum(["name", "released", "rarity", "color", "usd", "cmc"]).catch("name"),
  direction: z.enum(["auto", "asc", "desc"]).catch("auto"),
});

export const cardIdSchema = z.string().uuid();
