import { Router } from "express";
import { randomUUID } from "crypto";
import { Item, ItemPatch, NewItem } from "../types/item";

export const itemsRouter = Router();
const items = new Map<string, Item>();

function isNewItem(body: unknown): body is NewItem {
  return typeof body === "object" && body !== null && typeof (body as NewItem).name === "string"
    && (body as NewItem).name.trim().length > 0;
}

itemsRouter.get("/", (_req, res) => res.json([...items.values()]));

itemsRouter.get("/:id", (req, res) => {
  const item = items.get(req.params.id);
  if (!item) return res.status(404).json({ error: "item not found" });
  res.json(item);
});

itemsRouter.post("/", (req, res) => {
  if (!isNewItem(req.body)) return res.status(400).json({ error: "name is required" });
  const item: Item = { id: randomUUID(), name: req.body.name.trim(), done: false, createdAt: new Date().toISOString() };
  items.set(item.id, item);
  res.status(201).json(item);
});

itemsRouter.patch("/:id", (req, res) => {
  const item = items.get(req.params.id);
  if (!item) return res.status(404).json({ error: "item not found" });
  const patch = req.body as ItemPatch;
  if (patch.name !== undefined) item.name = String(patch.name);
  if (patch.done !== undefined) item.done = Boolean(patch.done);
  res.json(item);
});

itemsRouter.delete("/:id", (req, res) => {
  if (!items.delete(req.params.id)) return res.status(404).json({ error: "item not found" });
  res.status(204).end();
});
