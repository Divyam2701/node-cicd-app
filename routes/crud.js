const express = require("express");
const db = require("../db");

// Generic CRUD router for any collection: /api/:collection[/:id]
const router = express.Router();

function getCollection(req, res) {
  const name = req.params.collection;
  if (!/^[a-z][a-z0-9_]{0,31}$/.test(name)) {
    res.status(400).json({ error: "invalid collection name" });
    return null;
  }
  return db.collection(name);
}

function parseQuery(q) {
  const { sort, limit, offset, ...filters } = q;
  const query = {};
  for (const [key, value] of Object.entries(filters)) {
    // ?age[gt]=5 style filters come through as objects in express 5 extended parser
    if (typeof value === "object") {
      query[key] = {};
      for (const [op, v] of Object.entries(value)) {
        query[key][`$${op}`] = isNaN(Number(v)) ? v : Number(v);
      }
    } else {
      query[key] = value;
    }
  }
  return {
    query,
    options: {
      sort,
      limit: limit ? Math.min(parseInt(limit, 10), 500) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    },
  };
}

router.get("/", (req, res) => {
  res.json({ collections: db.listCollections() });
});

router.get("/:collection", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  const { query, options } = parseQuery(req.query);
  const { total, items } = coll.find(query, options);
  res.json({ total, limit: options.limit, offset: options.offset, items });
});

router.get("/:collection/:id", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  const doc = coll.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: "not found" });
  res.json(doc);
});

router.post("/:collection", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  if (Array.isArray(req.body)) {
    const created = req.body.map((d) => coll.insert(d));
    return res.status(201).json(created);
  }
  res.status(201).json(coll.insert(req.body || {}));
});

router.put("/:collection/:id", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  const doc = coll.replace(req.params.id, req.body || {});
  if (!doc) return res.status(404).json({ error: "not found" });
  res.json(doc);
});

router.patch("/:collection/:id", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  const ifMatch = req.get("If-Match");
  const doc = coll.update(req.params.id, req.body || {}, {
    expectedVersion: ifMatch ? parseInt(ifMatch, 10) : undefined,
  });
  if (!doc) return res.status(404).json({ error: "not found" });
  res.set("ETag", String(doc._version)).json(doc);
});

router.delete("/:collection/:id", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  const removed = coll.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

router.delete("/:collection", (req, res) => {
  const coll = getCollection(req, res);
  if (!coll) return;
  coll.clear();
  res.status(204).end();
});

module.exports = router;
